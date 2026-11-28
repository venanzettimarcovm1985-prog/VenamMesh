# Venam Mesh

**Allineamento e misura di mesh per il reverse engineering — locale, gratuito e con codice aperto.**

<img src="venam-mesh.svg" alt="Venam Mesh" width="320">

Venam Mesh nasce nel laboratorio Venam3D per orientare una scansione prima di importarla in un CAD, ad esempio Fusion. Importa una mesh, scegli la faccia di appoggio, conferma, centra il pezzo e assegna le altre direzioni. Nessun account richiesto per utilizzare il programma.

**Versione 0.20 sperimentale.** I controlli numerici verificano i calcoli sul file, non certificano l'accuratezza della scansione o del pezzo reale.

## Scaricare e avviare

La versione desktop è destinata a **Windows 10/11 x64**, con GPU e driver compatibili con WebGL 2. L'installatore include il motore Electron/Chromium: non serve installare Python o un browser a parte. Gli installer pubblicati si trovano nella sezione [Releases](https://github.com/venanzettimarcovm1985-prog/VenamMesh/releases).

Per provare subito i sorgenti, installare Python 3.10 o successivo, scaricare il repository ed eseguire:

```sh
python avvia.py
```

Su Windows è disponibile anche `Avvia-Venam.cmd`. Il programma apre il browser su un indirizzo locale `127.0.0.1`; chiudere il server con Ctrl+C. Le librerie della vista sono già incluse. Non aprire `index.html` direttamente con `file://`.

**La variante browser non ripristina il lavoro dopo una ricarica:** esportare i risultati prima di chiuderla. La versione desktop salva invece le schede in `%APPDATA%\VenamMesh`.

## Cosa permette di fare

- Importare STL, OBJ e PLY triangolato, convertendo le unità in millimetri.
- Scegliere piani con tre punti, quattro angoli, pennello o riconoscimento della faccia connessa.
- Appoggiare il piano medio della faccia scelta a Z=0, oppure scegliere esplicitamente il punto più basso dell'intera mesh.
- Centrare sull'ingombro, su quattro angoli o sul centro di un cerchio riconosciuto.
- Assegnare le altre facce agli assi, con verso e quota.
- Applicare rotazioni in gradi e traslazioni in millimetri; spostare con vincoli X/Y/Z, XY/XZ/YZ e pavimento opzionale.
- Ricavare centro e asse da un bordo circolare; evidenziare contorni chiusi e misurarli.
- Misurare distanze, triangoli, aree dipinte, cerchi e archi.
- Creare un piano di riferimento da una linea, ruotandolo dell'angolo desiderato.
- Gestire più schede e componenti scollegati; annullare e ripetere le operazioni.
- Esportare la posizione attuale in STL, 3MF geometrico e rapporto JSON.

Rotazione della vista con il tasto centrale del mouse, zoom con rotella. **M** attiva/disattiva lo spostamento, **Esc** termina l'operazione, **Invio** conferma il comando pronto, **Ctrl+Z / Ctrl+Y** annullano/ripetono.

## Precisione e limiti

La mesh non viene deformata. Il piano di base ha priorità; i riferimenti successivi vengono ortogonalizzati: un pezzo fuori squadra non diventa geometricamente in squadra. L'appoggio della faccia media può lasciare sporgenze sotto Z=0; il controllo numerico le segnala. Verificare unità, verso, residui e dimensioni note sul pezzo.

Il centro di un foro deriva dal bordo circolare selezionato, **non da un fit dell'intera parete cilindrica**. Bordi incompleti o rumorosi possono non essere riconosciuti. Tre punti su una faccia misurano il triangolo; il pennello misura i triangoli dipinti. Parti saldate non sono automaticamente separabili.

Il 3MF contiene geometria in millimetri, senza supporti o profili stampante. Le mesh grandi richiedono RAM e tempo; 16 GB di RAM sono consigliati per scansioni dense. Dopo la riapertura desktop la cronologia Annulla/Ripeti riparte; i riferimenti e le trasformazioni vengono conservati. Selezioni oltre 100.000 indici non vengono ripristinate.

## Grafica e controllo IA

La vista usa WebGL; importazione e analisi usano CPU e worker. Il pannello **Grafica** mostra il renderer effettivo e distingue il rendering software. La GPU AMD RX 7700 XT è stata verificata in sviluppo; la compatibilità di altri PC richiede una prova. I driver dipendono dalla scheda del PC e non sono installati automaticamente.

`window.venamAgent`, WebMCP dove disponibile e l'API HTTP locale permettono di gestire l'app tramite un assistente. La casella **Consenti comandi IA** abilita/disabilita le modifiche. Vedere [l'interfaccia IA](docs/AI.md). Non esporre il servizio su Internet. Nessun servizio cloud è necessario per il programma.

## Sviluppo e test

Node.js 20 o successivo serve per i test; non occorrono pacchetti npm:

```sh
node tools/run-tests.mjs
```

Le nove suite usano solo geometrie sintetiche: piani, cerchi, archi, centraggio, appoggi, cronologia, componenti, import/export e puntamento. Vedere [verifiche e limiti](docs/VALIDATION.md).

Per compilare l'installatore Windows da questi sorgenti:

```sh
python tools/build_windows.py
```

Il comando richiede Windows x64, Python 3.11+ e il compilatore C# di .NET Framework. Scarica il runtime Electron fissato, ne verifica SHA256 e genera l'EXE in `dist/`. Per usare un archivio già scaricato: `python tools/build_windows.py --runtime-zip PERCORSO.zip`. Vedere [BUILD.md](docs/BUILD.md).

## Contribuire

Segnalazioni e miglioramenti sono benvenuti. Descrivere il comportamento atteso, quello osservato, versione e passi per riprodurlo. Usare mesh dimostrative: **non caricare scansioni riservate o dati dei clienti**. Vedere [CONTRIBUTING.md](CONTRIBUTING.md).

## Licenza

Codice distribuito con licenza [MIT](LICENSE), copyright Venam3D. Le dipendenze mantengono le proprie licenze: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

**English:** Local mesh alignment and measurement for reverse engineering. Import STL/OBJ/PLY, confirm a support plane, center and orient the part, measure features and export STL/3MF. Experimental software, not certified metrology. Source and documentation are available under the MIT license. Run `python avvia.py` for the browser version or build the Windows x64 installer with `python tools/build_windows.py`.
