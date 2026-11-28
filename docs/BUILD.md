# Compilare dai sorgenti

## Browser

Python 3.10+ e browser con WebGL 2. `python avvia.py` dalla radice del repository; le librerie Three.js sono già in `vendor/`. Nessun pacchetto Python esterno. Per evitare l'apertura automatica: `python avvia.py --no-browser`.

## Test numerici

Node.js 20+: `node tools/run-tests.mjs`. Non serve `npm install`. I test non aprono la GUI e non scrivono/esaminano scansioni personali.

## Installer desktop Windows x64

Richiede Windows x64, Python 3.11+, il compilatore C# .NET Framework x64 e una connessione Internet per il primo download. Non richiede Node.js per la compilazione del wrapper.

```sh
python tools/build_windows.py
```

Il builder scarica Electron 45.3.3 win32-x64 dal repository ufficiale, controlla il suo SHA256 fissato, copia i sorgenti e le librerie, compila installer/disinstallatore e genera `dist/Installa-VenamMesh-0.20-x64.exe` e `dist/SHA256.txt`.

Per lavorare senza download, procurarsi l'archivio ufficiale e passarlo con `--runtime-zip PERCORSO.zip`. Viene comunque verificato SHA256. L'estrazione e la compilazione avvengono in una cartella temporanea sotto `build/`; il profilo dell'app installata non viene toccato.

L'EXE non è firmato digitalmente. I driver GPU non vengono inclusi o aggiornati. L'installazione normale crea collegamenti e una voce di disinstallazione per l'utente corrente; conserva i progetti in `%APPDATA%\VenamMesh`.

Per verificare la sola estrazione in una **cartella di prova nuova**, senza collegamenti o registro:

```text
Installa-VenamMesh-0.20-x64.exe --silent --dir PERCORSO_ASSOLUTO_DI_PROVA --no-integrations
```

Una cartella preesistente priva del marcatore Venam Mesh viene rifiutata. L'installatore include le licenze del runtime e della UI.

## Pubblicare una release

Eseguire i test, compilare l'EXE, provarlo su Windows, poi allegare l'installer e `SHA256.txt` a una release associata al commit dei sorgenti. Non aggiungere i runtime, `build/`, `dist/`, salvataggi o mesh alla cronologia Git. Il sorgente distribuito deve corrispondere al pacchetto costruito.
