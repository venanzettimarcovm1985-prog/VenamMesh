# Componenti di terze parti

## Three.js r170

`vendor/three.module.js`, OrbitControls e i loader/exporter provengono da Three.js, distribuito con licenza MIT. Il testo originale è conservato in [vendor/LICENSE-three.txt](vendor/LICENSE-three.txt). I file `*.worker.js` adattano il percorso di import di Three.js per i worker locali.

Progetto originale: https://github.com/mrdoob/three.js

## Electron e Chromium

La build Windows usa Electron 45.3.3 win32-x64, scaricato dal repository ufficiale Electron. Il runtime non è conservato nel repository dei sorgenti. La build verifica l'hash fissato e include senza modifiche `LICENSE` e `LICENSES.chromium.html` del runtime nell'installazione, oltre alla licenza Venam Mesh.

Runtime originale: https://github.com/electron/electron/releases/tag/v45.3.3

Le licenze originali delle dipendenze non sono sostituite dalla licenza MIT del codice Venam Mesh.
