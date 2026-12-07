# PLAN-012 — Anagrafica unica del vino

> **Stato:** Bozza, da approvare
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

```sql
-- Chi produce
CREATE TABLE producers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL DEFAULT 'IT',
  region TEXT,
  website TEXT,
  history TEXT,
  philosophy TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- L'etichetta, indipendente dall'annata
CREATE TABLE wine_labels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  producer_id UUID NOT NULL REFERENCES producers(id),
  name TEXT NOT NULL,
  canonical_key TEXT NOT NULL UNIQUE,      -- produttore+nome normalizzati, per il riconoscimento
  wine_type TEXT NOT NULL,                 -- red | white | rose | sparkling | dessert
  denomination TEXT,
  region TEXT,
  grape_varieties JSONB,                   -- [{ "name": "Nebbiolo", "percent": 100 }]
  vinification TEXT,
  aging TEXT,
  status TEXT NOT NULL DEFAULT 'draft',    -- draft | enriched | verified
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- L'annata (year NULL = non millesimato)
CREATE TABLE wine_vintages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label_id UUID NOT NULL REFERENCES wine_labels(id) ON DELETE CASCADE,
  year INTEGER,
  abv NUMERIC(3,1),
  vintage_notes TEXT,
  UNIQUE NULLS NOT DISTINCT (label_id, year)
);

-- Profilo sensoriale e servizio: la base del motore di abbinamento
CREATE TABLE wine_profiles (
  label_id UUID PRIMARY KEY REFERENCES wine_labels(id) ON DELETE CASCADE,
  -- scale 1-5, definizioni in §4
  body SMALLINT, acidity SMALLINT, tannin SMALLINT, sweetness SMALLINT,
  softness SMALLINT, sapidity SMALLINT, alcohol SMALLINT,
  aromatic_intensity SMALLINT, persistence SMALLINT, effervescence SMALLINT,
  aroma_families TEXT[],                   -- vocabolario chiuso, §4
  tasting_notes TEXT,
  serving_temp_min SMALLINT, serving_temp_max SMALLINT,
  glass_type TEXT, decanting_minutes SMALLINT,
  profile_version INTEGER NOT NULL DEFAULT 1,
  generated_by TEXT,                       -- id del modello
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ
);

-- Da dove viene ogni dato
CREATE TABLE field_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,               -- producer | label | vintage | profile
  entity_id UUID NOT NULL,
  field TEXT NOT NULL,
  source_type TEXT NOT NULL,               -- producer_sheet | disciplinare | consortium | model_inference | human
  source_url TEXT,
  retrieved_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (entity_type, entity_id, field)
);

-- La carta del locale punta all'anagrafica
ALTER TABLE wines ADD COLUMN label_id UUID REFERENCES wine_labels(id);
ALTER TABLE wines ADD COLUMN vintage_id UUID REFERENCES wine_vintages(id);
```

`wines` resta la riga di carta del locale (prezzo, calice, disponibile, consigliato). Le colonne descrittive attuali (`region`, `denomination`, `grape_varieties`, `description`) restano finché la lettura non passa all'anagrafica, poi si tolgono in una migrazione separata. RLS: lettura pubblica, scrittura solo `service_role`, come `wine_knowledge`.

## 4. Da definire con il sommelier (bloccante per il campione)

- **Le scale del profilo:** quali voci, quanti livelli, e una frase di definizione per ogni livello. Quelle in §3 sono una proposta di partenza.
- **Il vocabolario degli aromi:** un elenco chiuso di famiglie (per esempio 15-20), non testo libero.
- **Il metodo di abbinamento:** quali caratteristiche del piatto si confrontano con quali del vino, per contrasto o per concordanza. Serve per il profilo del piatto (fase successiva), ma decide quali voci servono nel profilo del vino.

## 5. Pipeline di arricchimento

1. **Riconoscimento.** Riga di carta → chiave normalizzata → ricerca esatta, poi approssimata. Se ambiguo, decide il modello tra i candidati; se resta ambiguo, coda di revisione manuale. Mai fusione automatica incerta.
2. **Raccolta fonti.** Sito del produttore e disciplinare della denominazione, salvati con link.
3. **Estrazione.** Il modello compila i campi fattuali solo da ciò che trova nelle fonti; il resto resta vuoto.
4. **Profilo.** Il modello compila le scale usando le definizioni di §4, con `source_type = model_inference`.
5. **Controlli automatici.** Coerenza tra campi (un bianco secco senza tannino alto, gradazione in intervallo plausibile, vitigni ammessi dal disciplinare).
6. **Revisione a campione.** Il sommelier verifica una quota di schede; quelle corrette diventano `verified`.

Esecuzione in batch, uscita in formato strutturato validato contro lo schema.

## 6. Campione di prova

- 500 etichette scelte dal sommelier: 1/3 famose, 1/3 medie, 1/3 piccoli produttori.
- Misura: quota di schede senza errori fattuali, e scostamento medio del profilo rispetto al giudizio del sommelier su 50 schede.
- Soglia per scalare: decisa dal sommelier prima di guardare i risultati.

## 7. Cosa cambia nel codice

| File | Cambio |
|---|---|
| `supabase/migrations/010_wine_registry.sql` | Nuovo, schema §3 |
| `lib/enrichment.ts`, `lib/wine-knowledge.ts` | Sostituiti dalla pipeline §5 |
| `lib/llm.ts` | SDK ufficiale, uscita strutturata, modello forte per l'arricchimento |
| `lib/wine-chunks.ts`, `lib/rag.ts` | Leggono dall'anagrafica |
| `lib/prompts.ts` | Riscritti dopo il motore di abbinamento |
| `lib/wine-image-search.ts` | Rimosso (interroga un'API di terzi) |
| `types/index.ts` | Tipi di anagrafica e profilo |

## 8. Fuori da questo piano

Profilo dei piatti e motore di abbinamento, nuovo flusso di sala, certificazione delle carte, punteggi delle guide.
