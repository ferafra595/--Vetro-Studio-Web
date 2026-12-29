# Vetro Studio Web · 0.4.0

Sito commerciale indipendente del gestionale Vetro-Studio-3D. Non contiene chiavi Stripe, database, codice di autenticazione o dati dei clienti. Nessun checkout reale.

## Aggiornamento 0.4.0

Sei pagine funzionalità, esempi delle applicazioni e accesso diretto alle richieste dalla navigazione commerciale. FAQ con rinnovo mensile/annuale previsto dopo sottoscrizione, prova senza rinnovo e pagamenti ancora in collaudo. Le immagini sono illustrative; le schermate reali e il video devono essere acquisiti in un ambiente demo.

## Aggiornamento 0.3.0

Nuova scala architettonica illustrativa con tre vetri e rampa in cemento. Modello WebGL tridimensionale indipendente (fallback Canvas 3D) con 12 gradini, tre lastre, standoff, viste, rotazione e zoom; non esecutivo. Confronto annuale mostra prezzo originale su 12 mesi, risparmio in euro e sconto percentuale calcolato. Prezzi/API invariati.

## Aggiornamento 0.2.0

Homepage con immagine architettonica generata e modello illustrativo, percorso di lavoro, demo interattiva (rotazione e finiture), stile premium, CTA mobile e periodicità modificabile nel modulo. API, prezzi, ID piani e collegamento al gestionale invariati.

## GitHub e Cloudflare Pages

1. Crea un repository GitHub denominato `Vetro-Studio-Web`.
2. Estrai lo ZIP e carica **il contenuto**, non un'ulteriore cartella.
3. In Cloudflare, crea un nuovo progetto **Pages** collegato al nuovo repository. Non collegare né modificare la Pages del gestionale.
4. Branch di produzione: `main`. Framework: None. Comando build: lascia vuoto (oppure `npm run build`). Directory di output: `public`. Root directory: lascia vuota.
5. La cartella `functions` è nella root del repository e contiene la Pages Function `/api/request`.
6. Pubblica inizialmente sul dominio Pages di collaudo; il sito è predisposto per il futuro dominio vetrostudio.it, mentre l'app resterà separata.

## Integrazione

L'accesso punta all'indirizzo Pages del gestionale documentato nel repository Vetro-Studio-3D: https://app.vetrostudio3d.com/.
Le richieste dal sito sono inoltrate, via server, alla API esistente /api/signup-request. La prova usa mode=trial; gli abbonamenti mode=paid. La demo viene inoltrata come richiesta di contatto, con una nota esplicita “solo contatto, non attivare”, nello stesso registro richieste: il gestionale non dispone ancora di una modalità demo autonoma.
L'amministratore riceve la richiesta e decide se attivare l'account. Non viene creato automaticamente nessun abbonamento.
Il dominio ufficiale è configurato in public/assets/config.js e come fallback nella funzione /api/request. Se APP_ORIGIN è già impostata nel progetto Pages del sito, aggiornarla a https://app.vetrostudio3d.com. Non copiare segreti, D1 o R2.

Prezzi e permessi ripresi da entitlements.js del gestionale: 49/99/149 EUR mensili e 490/990/1490 EUR annuali, IVA esclusa.
Prova Enterprise: 14 giorni dall'attivazione, nessuna carta, nessun rinnovo automatico.

## Prima della pubblicazione commerciale

- Le schermate sono illustrazioni originali con dati fittizi, non screenshot del gestionale reale. Sostituirle con acquisizioni verificate.
- Completare logo definitivo, informativa privacy dettagliata, titolare/contatti e termini contrattuali. Il robots.txt blocca l'indicizzazione in questa prima fase, ma non è un controllo di accesso; usare Cloudflare Access o una preview protetta durante il collaudo.
- Configurare protezione anti-abuso (rate limit/WAF sulla funzione; honeypot già incluso). Verificare che il backend del gestionale protegga anche il suo endpoint pubblico.
- Testare solo con dati fittizi. Verificare l'arrivo nel Super Admin e la classificazione demo. Non inviare dati reali finché privacy e accesso pubblico non sono pronti.
- Collegare dominio definitivo; aggiornare appOrigin in configurazione e in APP_ORIGIN.
- Stripe rimane Sandbox nel gestionale; nessuna integrazione di pagamento nel sito.

## Test locali
`npm test` verifica il proxy con risposte simulate, senza scrivere richieste reali.
`python3 -m http.server 8080 --directory public` per vedere il frontend statico (il modulo necessita di Pages Functions).

### v0.5 — Schermate reali
Catture dell’interfaccia del software dal codice originale, con dataset dimostrativo isolato. Nessun video e nessun dato di clienti effettivi.

### v0.6 — Presentazione dinamica
Tour interattivo delle schermate originali, nastro scorrevole, timeline di lavoro animata e contatori basati su informazioni effettive del software. Supporto alla preferenza di movimento ridotto.


### v0.6.4 — Collegamento del percorso di prova
Il proxy invia esplicitamente tipo trial/demo/paid, sorgente web e periodicità
al gestionale; limita il JSON a 6000 byte durante la lettura. Il tipo demo
rimane esclusivamente contatto commerciale, il pagamento resta una richiesta.
Il nuovo percorso di attivazione per email è in collaudo nel gestionale,
abilitato solo per l'indirizzo pilota configurato lì. Nessun segreto o
pagamento viene aggiunto al sito commerciale. Per gli altri indirizzi
resta l'approvazione manuale del Super Admin.
