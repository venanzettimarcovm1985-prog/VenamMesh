# Verifiche della versione sperimentale 0.20

Sono disponibili nove suite numeriche eseguibili con `node tools/run-tests.mjs`. Coprono piani inclinati, cerchi a tre/più punti, archi maggiori/minori, coppie di assi e versi, rigidità e intersezioni, casi degeneri, centro dell'ingombro, quattro angoli, differenza fra faccia scelta e minimo globale, vincoli combinati, cronologia, parti scollegate, import STL/OBJ/PLY ed export STL/3MF.

Il puntamento con indice spaziale è confrontato con quello standard Three.js su 100 raggi. Le geometrie sono sintetiche: nessuna scansione del laboratorio è necessaria per eseguire i test.

In sviluppo sono stati esercitati anche installazione e aggiornamento Windows x64, salvataggio e riapertura delle schede con matrice identica, esportazioni native realmente scritte e rilette, riconoscimento di bordi circolari e renderer AMD RX 7700 XT/Direct3D11 con WebGL e composizione GPU abilitati.

Queste prove non costituiscono una certificazione metrologica né una garanzia su ogni PC. Restano da qualificare GPU e sistemi diversi, scansioni molto dense, selezioni manuali su superfici rumorose, import finale nei diversi CAD e corrispondenza con dimensioni fisiche note. Il fit dell'intera parete cilindrica non è implementato.
