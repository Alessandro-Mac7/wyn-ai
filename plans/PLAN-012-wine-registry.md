# PLAN-012 — Anagrafica unica del vino

> **Stato:** Schema applicato al database il 2026-12-07 (migrazione 010); tabelle ancora vuote
> **Data:** 2026-12-07
> **Sostituisce:** l'arricchimento per-locale di PLAN-006 e la tabella `wine_knowledge` (migrazione 008)

## 1. Obiettivo

Oggi ogni vino appartiene a un locale: lo stesso Barolo in due carte viene arricchito due volte e resta in due schede separate. L'anagrafica unica separa **cosa è il vino** (uguale per tutti) da **come lo vende il locale** (prezzo, disponibilità, consigliato).

Risultato atteso: una scheda per bottiglia, compilata una volta, con profilo sensoriale misurabile e fonte dichiarata per ogni dato. Ogni nuovo locale arricchisce il database comune.

## 2. Principi

1. **Nessun dato senza fonte.** Ogni campo ha un'origine: scheda del produttore, disciplinare, consorzio, deduzione del modello, revisione umana.
2. **"Non noto" è una risposta valida.** Un campo vuoto vale più di un campo inventato.
3. **Niente copiato da banche dati altrui.** Fatti dai produttori e dai documenti ufficiali; profili e abbinamenti sono elaborazione nostra.
4. **I punteggi delle guide non vengono dalla memoria del modello.** Solo inserimento manuale o fonte verificabile con link.
5. **Il modello forte lavora offline.** L'arricchimento usa `claude-opus-5-5` in batch; la sala usa un modello veloce.

## 3. Schema (migrazione 010, additiva)

Il file è `supabase/migrations/010_wine_registry.sql`; i tipi sono in `types/registry.ts`. Le definizioni di scale e vocabolari stanno in `docs/WINE-METHOD.md`.

| Tabella | Cosa contiene | Sezione del metodo |
|---|---|---|
| `denominations` | Denominazioni dai disciplinari: livello, regioni, vitigni ammessi, link al disciplinare | §2 |
| `producers` | Produttore, tipo di azienda, dimensione, segnali del piccolo produttore | §2, §9 |
| `wine_labels` | L'etichetta: identità, vigna, cantina, spumanti, vini dolci, contrassegno "scoperta" | §2, §3, §4, §9 |
| `wine_profiles` | Profilo tipico dell'etichetta: vista, tre scale del naso, dieci scale della bocca, equilibrio, armonia, tipicità, potenziale, servizio | §5–§8, §10 |
| `wine_aromas` | Da tre a otto profumi per etichetta: famiglia (23, elenco chiuso), origine primaria, secondaria o terziaria, descrittore | §6 |
| `wine_vintages` | Una riga per anno, con solo ciò che cambia | §8 |
| `vintage_reports` | Carattere dell'annata per zona e anno, sempre con fonte | §8 |
| `wine_awards` | Riconoscimenti delle guide: link alla fonte oppure persona che li ha inseriti, obbligatorio | §9 |
| `sommelier_reviews` | Assaggio del sommelier: punteggio in centesimi, nota, firma e data | §9 |
| `field_sources` | Da dove viene ogni dato | — |

`wines` riceve `label_id` e `vintage_id` e resta la riga di carta del locale (prezzo, calice, disponibile, consigliato). Le colonne descrittive attuali (`region`, `denomination`, `grape_varieties`, `description`) restano finché la lettura non passa all'anagrafica, poi si tolgono in una migrazione separata.

RLS: lettura pubblica, scrittura solo `service_role`.

Profilo dei piatti e regole di abbinamento (§11 e §12 del metodo) non sono in questa migrazione: arrivano con il motore di abbinamento.

## 4. Etichetta e annata

L'etichetta tiene ciò che non cambia; l'annata tiene solo ciò che cambia.

- **Sull'etichetta:** identità, vigna, cantina, profilo tipico, profumi, servizio.
- **Sull'annata:** gradazione, residuo zuccherino, eventuale cambio di uvaggio o di affinamento, sboccatura, finestra di beva, e `profile_overrides` con le sole voci del profilo che si scostano da quello tipico.
- **Il profilo di un'annata** si ottiene dal profilo tipico più gli scostamenti. Gli scostamenti vengono, in ordine di affidabilità: dalla scheda del produttore per quell'anno; dal carattere dell'annata nella zona (`vintage_reports`); dall'assaggio del sommelier, che sostituisce tutto.
- **Lo stato evolutivo non si salva:** si calcola dalla finestra di beva e dalla data di oggi, così si aggiorna da solo.
- **I non millesimati** hanno una sola riga con anno vuoto.

## 5. Pipeline di arricchimento

1. **Riconoscimento.** Riga di carta → chiave normalizzata → ricerca esatta, poi approssimata. Se ambiguo, decide il modello tra i candidati; se resta ambiguo, coda di revisione manuale. Mai fusione automatica incerta.
2. **Raccolta fonti.** Sito del produttore e disciplinare della denominazione, salvati con link.
3. **Estrazione.** Il modello compila i campi fattuali solo da ciò che trova nelle fonti; il resto resta vuoto.
4. **Profilo.** Il modello compila le scale usando le definizioni di `docs/WINE-METHOD.md`, con `source_type = model_inference`.
5. **Controlli automatici.** Coerenza tra campi (un bianco secco senza tannino alto, gradazione in intervallo plausibile, vitigni ammessi dal disciplinare).
6. **Revisione a campione.** Il sommelier verifica una quota di schede; quelle corrette diventano `verified`.

Esecuzione in batch, uscita in formato strutturato validato contro lo schema.

## 6. Ordine di caricamento

1. **Denominazioni** dai disciplinari ufficiali.
2. **Campione di 500 etichette**, metà calabresi: 1/3 famose, 1/3 medie, 1/3 piccoli produttori. Misura: quota di schede senza errori fattuali, e scostamento medio del profilo rispetto al giudizio del sommelier su 50 schede. La soglia per andare avanti la decide il sommelier prima di guardare i risultati.
3. **Calabria in profondità**, la regione di lancio: quasi tutte le etichette, partendo dagli elenchi di consorzi e denominazioni. Dove il produttore non pubblica la scheda tecnica, la si chiede a lui (`source_type = producer_direct`).
4. **Nucleo nazionale** di circa 2.500 etichette.
5. Tutto il resto entra quando compare nella carta di un locale.

## 7. Cosa cambia nel codice

| File | Cambio |
|---|---|
| `supabase/migrations/010_wine_registry.sql` | Scritto, da applicare |
| `lib/enrichment.ts`, `lib/wine-knowledge.ts` | Sostituiti dalla pipeline §5 |
| `lib/llm.ts` | SDK ufficiale, uscita strutturata, modello forte per l'arricchimento |
| `lib/wine-chunks.ts`, `lib/rag.ts` | Leggono dall'anagrafica |
| `lib/prompts.ts` | Riscritti dopo il motore di abbinamento |
| `lib/wine-image-search.ts` | Rimosso (interroga un'API di terzi) |
| `types/registry.ts` | Scritto: tipi di anagrafica e profilo |

## 8. Fuori da questo piano

Profilo dei piatti e motore di abbinamento, nuovo flusso di sala, certificazione delle carte, punteggi delle guide.
