# WYN Wine List Certification
## Strategia di Business: La Prima Guida alle Carte dei Vini

> **Tipo:** Piano strategico di marketing e business model
> **Stato:** Concept / Da validare
> **Data:** 2026-03-04
> **Priorita:** Post-MVP — da attivare quando la base utenti locali e' sufficiente

---

## 1. VISION

**WYN non e' una guida ai vini. E' la prima guida alle carte dei vini dei locali.**

Le guide tradizionali (Gambero Rosso, Wine Spectator, Bibenda, Parker) valutano il singolo vino. Nessuno valuta sistematicamente la **selezione enologica di un locale** come prodotto a se' stante. WYN colma questo gap usando le guide stesse come parametro di input.

```
Guide tradizionali:  valutano IL VINO     -> "Questo Barolo vale 95 punti"
WYN:                 valuta LA SELEZIONE   -> "Questo locale ha una carta vini eccezionale"
```

---

## 2. ANALISI COMPETITIVA

### 2.1 Player Esistenti

| Player | Cosa fa | Limite |
|--------|---------|--------|
| **Wine Spectator Awards** | Best of Award of Excellence (3 livelli) | Solo USA-centrico, costo iscrizione ~$500+, processo manuale, autocandidatura |
| **Gambero Rosso** | Valuta ristoranti con punteggio vini | Focus sulla cucina, vini sono un sotto-aspetto |
| **Michelin** | Stelle per la cucina | Vini irrilevanti nel rating |
| **Bibenda/AIS** | Guide ai vini, non ai locali | Valutano il vino, non la carta del locale |
| **Vivino/Wine-Searcher** | Rating singoli vini | Zero info sulla selezione del locale |

### 2.2 Il Gap di Mercato

Nessuno risponde alla domanda: **"Dove trovo un locale con una carta vini seria?"**

- Un bevitore legge che il Barolo di Giacomo Conterno ha preso 98 punti su Wine Spectator — ma dove va a berlo? Non lo sa.
- Un locale ha 12 vini premiati da Gambero Rosso — ma nessun cliente lo sa.
- Non esiste un "Michelin delle carte vini" — solo valutazioni frammentate e manuali.

### 2.3 Posizionamento WYN

```
NON concorrente delle guide -> AGGREGATORE delle guide
NON opinione soggettiva    -> ALGORITMO trasparente e data-driven
NON processo manuale       -> AUTOMATIZZATO all'80% dai dati gia' posseduti
```

Le guide tradizionali diventano **partner e input**, non concorrenti.

---

## 3. VANTAGGIO COMPETITIVO STRUTTURALE

WYN, per funzionare come sommelier AI, possiede gia':

1. **Carta dei vini completa** di ogni locale onboardato
2. **Rating delle guide** per ogni vino (wine_ratings con guide_name, score, confidence)
3. **Dati di enrichment AI** (vitigni, denominazioni, produttori, territori)
4. **Storico delle modifiche** alla carta (rotazione, aggiornamenti)
5. **Dati di interazione** (quali vini vengono chiesti/consigliati piu' spesso)

Questo significa: **possiamo calcolare uno score automaticamente per ogni locale**, senza ispezioni manuali, senza autocandidatura, senza costi operativi elevati.

---

## 4. SISTEMA DI SCORING

### 4.1 Le 6 Dimensioni

```
PUNTEGGIO WYN (0-100) = media pesata di 6 dimensioni

1. PROFONDITA' (peso 15%)
   - Numero etichette totali
   - Verticalita' (annate diverse stesso vino)
   - Range temporale (vini giovani + invecchiati)

2. DIVERSITA' (peso 15%)
   - Regioni coperte / regioni totali esistenti
   - Tipologie (rosso, bianco, bollicine, rose', naturale, dessert, orange)
   - Range prezzo (spread min-max, distribuzione)

3. CURATELA (peso 20%)
   - % produttori artigianali vs industriali
   - Denominazioni DOCG/DOC vs generico
   - Coerenza stilistica della selezione
   - Presenza vini di territorio/ricerca
   - Presenza vini naturali/biodinamici/biologici

4. RICONOSCIMENTI (peso 25%) <- le guide entrano qui
   - Numero vini con punteggio >=90 (Wine Spectator, Parker, Decanter, Falstaff)
   - Numero Tre Bicchieri (Gambero Rosso)
   - Numero Cinque Grappoli (Bibenda)
   - Numero "Vini Slow" (Slow Wine)
   - Score medio ponderato dei vini premiati
   - Diversita' di guide rappresentate (quante guide diverse coprono la carta)

5. ACCESSIBILITA' (peso 15%)
   - Vini al calice (numero e qualita')
   - Rapporto prezzo locale / prezzo retail (markup ragionevole)
   - Distribuzione prezzo (ha opzioni per ogni budget?)

6. DINAMISMO (peso 10%)
   - Frequenza aggiornamento carta
   - Nuovi ingressi negli ultimi 6 mesi
   - Stagionalita' della selezione
```

### 4.2 Perche' "Riconoscimenti" Ha il Peso Maggiore (25%)

- E' il parametro piu' oggettivo (numeri di terze parti indipendenti)
- E' quello che da' piu' credibilita' al sistema WYN
- E' quello che i bevitori capiscono immediatamente
- NON crea conflitto: WYN non inventa punteggi sui vini, li aggrega

### 4.3 Automatizzabilita'

| Dimensione | % Automatizzabile | Fonte Dati |
|-----------|-------------------|------------|
| Profondita' | 100% | DB wines (count, years, grouping) |
| Diversita' | 100% | DB wines (wine_type, region, price) |
| Curatela | ~70% | DB wines + enrichment (denomination, producer analysis) |
| Riconoscimenti | 100% | DB wine_ratings (gia' presente) |
| Accessibilita' | ~60% | DB wines (price, price_glass) + input manuale (markup) |
| Dinamismo | 100% | DB wines (created_at, updated_at, storico modifiche) |

**Media: ~85% automatizzabile.** Il restante 15% (qualita' servizio sommelier, markup reale, analisi curatela avanzata) puo' venire da:
- Self-assessment del locale (con verifica)
- Community feedback
- Mystery visit (fase avanzata)

### 4.4 Mapping Score -> Calici

```
 0-40   ->  Nessun riconoscimento (carta vini base/standard)
41-60   ->  1 Calice   - Selezione Curata
61-80   ->  2 Calici   - Selezione Notevole
81-100  ->  3 Calici   - Selezione Eccezionale
```

### 4.5 Esempi Concreti

**Esempio A: Enoteca premium (Firenze)**

```
Profondita':      92/100  (700+ etichette, verticali Sassicaia, 50 annate)
Diversita':       88/100  (Francia, Italia, Spagna, Nuovo Mondo, tutte le tipologie)
Curatela:         95/100  (95% produttori premium, selezione coerente)
Riconoscimenti:   97/100  (48 vini >90pts WS, 15 Tre Bicchieri, 8 Cinque Grappoli)
Accessibilita':   65/100  (pochi calici, ricarico alto, ma ampio range)
Dinamismo:        70/100  (carta stabile, pochi cambi ma ragionati)

SCORE = 0.15*92 + 0.15*88 + 0.20*95 + 0.25*97 + 0.15*65 + 0.10*70
      = 13.8 + 13.2 + 19.0 + 24.25 + 9.75 + 7.0 = 87.0

-> 3 Calici - Selezione Eccezionale
```

**Esempio B: Trattoria di quartiere**

```
Profondita':      35/100  (25 etichette, nessuna verticale)
Diversita':       45/100  (solo Italia, rossi e bianchi)
Curatela:         55/100  (mix artigianale/industriale, qualche chicca locale)
Riconoscimenti:   20/100  (2 vini con 88pts WS, nessun premio maggiore)
Accessibilita':   80/100  (8 calici, prezzi onesti, buon range budget)
Dinamismo:        40/100  (carta fissa da 2 anni)

SCORE = 0.15*35 + 0.15*45 + 0.20*55 + 0.25*20 + 0.15*80 + 0.10*40
      = 5.25 + 6.75 + 11.0 + 5.0 + 12.0 + 4.0 = 44.0

-> 1 Calice - Selezione Curata
```

**Esempio C: Ristorante medio senza premi**

```
Profondita':      40/100
Diversita':       50/100
Curatela:         35/100
Riconoscimenti:   10/100
Accessibilita':   60/100
Dinamismo:        30/100

SCORE = 6.0 + 7.5 + 7.0 + 2.5 + 9.0 + 3.0 = 35.0

-> Nessun riconoscimento (sotto soglia)
```

---

## 5. BUSINESS MODEL

### 5.1 Catena del Valore

```
GRATIS (acquisizione + credibilita')
├── Sommelier AI per i clienti del locale
├── Ranking pubblico visibile a tutti
├── Score base calcolato automaticamente
└── Profilo locale base nella guida WYN

PREMIUM (revenue B2B — il locale paga)
├── Certificazione ufficiale WYN + vetrofania fisica
├── Profilo locale arricchito (foto, storia, sommelier)
├── Analytics avanzate (quali vini piacciono ai clienti, trend)
├── Suggerimenti AI per migliorare lo score
│   ("Aggiungi 2 bollicine artigianali per salire a 2 Calici")
├── Badge digitale per sito web e social
└── Priorita' nella guida e nella ricerca

PUBBLICAZIONI (revenue B2C + brand)
├── Guida annuale "WYN Best Wine Lists [Citta'] 2027"
├── Evento annuale "WYN Wine List Awards"
└── Content marketing (classifiche, trend, insights)

PARTNERSHIP (revenue lungo termine)
├── Guide tradizionali (data sharing, co-branding)
├── Produttori (placement analytics: "Il tuo vino e' in 47 locali WYN")
├── Distributori (insight su quali vini sono piu' richiesti dove)
└── Eventi wine (sponsorship, curatela)
```

### 5.2 Pricing Ipotesi (da validare)

| Tier | Prezzo/anno | Include |
|------|------------|---------|
| **Base** | Gratis | Score pubblico, sommelier AI base, profilo minimo |
| **Certificato** | €299/anno | Vetrofania, badge digitale, profilo arricchito, analytics base |
| **Premium** | €599/anno | Tutto Certificato + suggerimenti AI, analytics avanzate, priorita' guida |
| **Elite** | €999/anno | Tutto Premium + consulenza carta vini, evento annuale, PR dedicata |

### 5.3 Il Loop Virtuoso

```
Locale migliora carta    Piu' clienti wine lover
vini per alzare score    scoprono il locale
        ^                       |
        |                       v
  Suggerimenti AI         Score WYN visibile
  WYN al locale           ai bevitori
        ^                       |
        |                       v
  Locale paga premium     Bevitore cerca su WYN
  per analytics+consigli  "locali 2+ Calici vicino a me"
```

---

## 6. STRATEGIA GO-TO-MARKET

### 6.1 Roadmap

```
FASE 1: FONDAMENTA (ora - 6 mesi)
├── WYN sommelier AI gratuito per acquisire locali
├── Obiettivo: 50-100 locali con carta vini completa
├── Costruire dataset di rating/enrichment solido
├── Sviluppare algoritmo di scoring (v1, interno, non pubblico)
└── Testare score su locali esistenti, calibrare pesi

FASE 2: CREDIBILITA' (6-12 mesi)
├── Pubblicare ranking gratuito: "Le 20 migliori carte vini di [citta']"
├── PR: articoli, social, passaparola nel mondo wine
├── Advisory board: 3-5 sommelier riconosciuti che validano i criteri
├── Feedback loop: locali vedono il loro score e vogliono migliorarlo
└── Obiettivo: copertura media, 500+ locali

FASE 3: MONETIZZAZIONE (12-18 mesi)
├── Lancio certificazione ufficiale con vetrofania
├── Profili premium nella guida
├── Analytics dashboard per locali
├── Suggerimenti AI per migliorare lo score
└── Obiettivo: 10% conversione a tier pagante

FASE 4: BRAND (18-24 mesi)
├── Prima guida annuale "WYN Best Wine Lists 2028"
├── Evento "WYN Wine List Awards" (citta' pilota)
├── Partnership con guide tradizionali
├── Espansione geografica (citta' -> nazionale -> Europa)
└── Obiettivo: WYN = sinonimo di "carte vini eccellenti"
```

### 6.2 Citta' Pilota

Criteri di scelta:
- Alta densita' di locali con carte vini serie
- Cultura enologica forte
- Dimensione gestibile per il lancio

**Candidati:** Roma, Milano, Firenze, Torino, Bologna

Strategia: partire da **una sola citta'**, dominare, poi espandersi.

### 6.3 Costruzione Credibilita'

| Azione | Perche' |
|--------|---------|
| **"Data-driven, non opinioni"** | Algoritmo trasparente basato su parametri misurabili. Differenzia da guide soggettive. |
| **Advisory board sommelier AIS** | 3-5 nomi riconosciuti che validano i criteri. Credibilita' immediata nel settore. |
| **Ranking gratuito iniziale** | Non vendere prima di dimostrare valore. La classifica gratuita genera PR e fiducia. |
| **Creare scarsita'** | Se il 60-70% dei locali non qualifica per nemmeno 1 Calice, il badge ha valore reale. |
| **Trasparenza totale** | Pubblicare la metodologia. Chi vuole puo' verificare. L'opposto delle guide "a porte chiuse". |

---

## 7. RISCHI E MITIGAZIONI

| Rischio | Gravita' | Mitigazione |
|---------|----------|-------------|
| **Credibilita' zero all'inizio** | Alta | Partire con ranking gratuito, advisory board, PR mirato |
| **Locali non vogliono essere valutati** | Media | Opt-in per il tier pagante; score base e' pubblico e gratuito |
| **Massa critica insufficiente** | Alta | Fase 1 (sommelier AI gratis) risolve l'acquisizione locali |
| **Conflitto di interessi percepito** | Alta | Score calcolato da algoritmo, NON influenzabile dal pagamento. Tier pagante da' visibilita', NON score piu' alto. Separazione netta e dichiarata. |
| **Guide tradizionali si oppongono** | Bassa | Posizionamento complementare, non concorrente. Le usiamo come input. |
| **Locali gaming del sistema** | Media | Verifica dati, penalita' per incongruenze, community reporting |
| **Costi operativi alti** | Bassa | 85% automatizzato; costi principali sono marketing e PR |

### 7.1 Il Rischio Critico: Conflitto di Interessi

Michelin funziona perche' i ristoranti non pagano per il rating (pagano per essere nella guida, ma le stelle sono indipendenti). WYN deve mantenere la stessa separazione:

```
COSA IL PAGAMENTO COMPRA:            COSA IL PAGAMENTO NON COMPRA:
- Vetrofania e badge                  - Score piu' alto
- Analytics avanzate                  - Migliore posizionamento nel ranking
- Suggerimenti per migliorare         - Rimozione di score negativi
- Profilo arricchito                  - Influenza sull'algoritmo
- Priorita' nella ricerca
```

Questo deve essere comunicato in modo cristallino e verificabile.

---

## 8. METRICHE DI SUCCESSO

### 8.1 Per Fase

| Fase | KPI | Target |
|------|-----|--------|
| Fase 1 | Locali onboardati | 100 |
| Fase 1 | Vini con rating guide | 2.000+ |
| Fase 2 | Copertura media (articoli/menzioni) | 10+ |
| Fase 2 | Locali che verificano il proprio score | 200+ |
| Fase 3 | Conversion rate a tier pagante | 10% |
| Fase 3 | Revenue ricorrente annuo | €15.000+ |
| Fase 4 | Locali certificati | 500+ |
| Fase 4 | Brand recognition ("WYN" = carte vini) | Qualitativo |

### 8.2 North Star Metric

**Numero di bevitori che scelgono un locale PERCHE' ha il badge WYN.**

Se questo numero cresce, tutto il resto segue: locali vogliono il badge, pagano per analytics, migliorano la carta, i bevitori tornano.

---

## 9. IMPLICAZIONI TECNICHE PER WYN

### 9.1 Cosa Serve (futuro, NON implementare ora)

| Componente | Descrizione | Priorita' |
|-----------|-------------|-----------|
| **Venue Score Engine** | Algoritmo che calcola score 0-100 per ogni locale | Fase 1 |
| **Score Dashboard (admin)** | Il locale vede il proprio score e il breakdown | Fase 2 |
| **Score pubblico** | Pagina pubblica con ranking e dettagli | Fase 2 |
| **Suggerimenti AI** | "Aggiungi X per migliorare in Y" | Fase 3 |
| **Badge/certificazione** | Generazione vetrofania, badge digitale | Fase 3 |
| **Guida digitale** | Browsable guide con filtri per citta'/score | Fase 4 |

### 9.2 Dati Gia' Disponibili in WYN

| Dato | Tabella | Usato per |
|------|---------|-----------|
| Lista vini completa | `wines` | Profondita', Diversita' |
| Tipo vino, regione, denominazione | `wines` | Diversita', Curatela |
| Prezzi bottiglia e calice | `wines` | Accessibilita' |
| Rating guide | `wine_ratings` | Riconoscimenti |
| Enrichment AI (vitigni, produttore) | `wines` JSONB | Curatela |
| Storico modifiche | `wines.created_at/updated_at` | Dinamismo |
| Knowledge (terroir, produttore) | `wine_knowledge` | Curatela avanzata |

### 9.3 Dati Mancanti (da acquisire)

| Dato | Come ottenerlo |
|------|---------------|
| Markup prezzo (locale vs retail) | Input locale o stima da Wine-Searcher API |
| Qualita' servizio sommelier | Self-assessment + review utenti |
| Classificazione produttore (artigianale vs industriale) | AI enrichment + database produttori |
| Vini naturali/bio/biodinamici | Tag manuale o AI enrichment |

---

## 10. RIFERIMENTI (come fanno gli altri)

### 10.1 Wine Spectator Award of Excellence

- **3 livelli:** Award of Excellence, Best of Award, Grand Award
- **Criteri:** profondita', ampiezza, presentazione, pricing, matchmaking con menu
- **Processo:** autocandidatura + fee ($500), revisione da panel di esperti
- **Limite:** USA-centrico, costoso, manuale, lento

### 10.2 Michelin (analogia)

- **5 criteri:** qualita' ingredienti, padronanza tecniche, personalita' chef, rapporto qualita'/prezzo, costanza
- **Processo:** ispettori anonimi, visite multiple, delibera collegiale
- **Forza:** 100+ anni di credibilita', indipendenza percepita
- **Lezione per WYN:** la credibilita' si costruisce con trasparenza, costanza e indipendenza

### 10.3 Differenziatore WYN

```
Wine Spectator:  manuale + costoso + USA    -> WYN: automatico + gratis base + Italia/EU
Michelin:        ispettori + anni + cucina   -> WYN: dati + algoritmo + carta vini
Gambero Rosso:   vini come sotto-aspetto     -> WYN: carta vini come focus unico
```

---

## APPENDICE: NAMING E BRANDING

### Opzioni per il sistema di rating

| Opzione | Pro | Contro |
|---------|-----|--------|
| **Calici** (1-3) | Intuitivo, legato al vino, scalabile | Simile a forchette Michelin |
| **Grappoli** (1-3) | Originale, legato alla vigna | Bibenda usa gia' "Grappoli" |
| **Gocce** (1-3) | Unico, elegante | Meno immediato |
| **WYN Stars** (1-3) | Chiaro, universale | Generico, poco differenziante |

**Raccomandazione:** Calici — immediatamente comprensibile, elegante, e il simbolo e' gia' nel DNA di WYN.

### Naming certificazione

```
"WYN Certified Wine List"
"WYN 2 Calici - Selezione Notevole"
"Certificato WYN 2027"
```

---

*Questo documento e' un piano strategico. Non richiede implementazione tecnica immediata. Le fasi tecniche verranno pianificate separatamente quando il business model sara' validato.*
