# Interfaccia per assistenti IA

Il programma elabora le mesh localmente. La casella **Consenti comandi IA** governa i comandi di modifica; la lettura dello stato rimane disponibile. Non vengono usati account o modelli cloud dall'app.

Nel browser: `window.venamAgent.state()`, `sample()` ed `execute({op, args})`. Dove supportato, gli strumenti WebMCP espongono lettura dello stato, campionamento e comandi.

Il launcher Python e il desktop espongono una coda HTTP su **127.0.0.1**, con controlli Host/Origin e senza CORS. È un'interfaccia per il PC locale, non un servizio autenticato per una rete pubblica: non cambiare il bind in `0.0.0.0`, non pubblicare la porta e non caricare `connection.json` o i salvataggi nel repository.

```sh
python venam_ai.py --url http://127.0.0.1:PORTA status
```

Il launcher scrive `.venam-connection.json`; il desktop scrive `%APPDATA%\VenamMesh\connection.json`. I percorsi sono locali al singolo utilizzatore.

Comandi principali: `load_mesh`, `new_project`, `switch_project`, `recognize_face`, `select_points`, `confirm_ground`, `assign_face`, `center`, `set_manual`, `set_move`, `recognize_contours`, `measure_contour`, `measure`, `undo`, `redo`, `export_stl`, `export_3mf` e `save_project`. Per selezionare punti usare un indice di triangolo e pesi baricentrici, ottenuti dal campionamento: il punto resta sulla superficie.

Leggere lo stato prima di operare, controllare gli esiti e i residui e usare le conferme esplicite dei riferimenti. L'import tramite API è limitato a circa 48 MiB; l'interfaccia grafica può aprire file più grandi nei limiti della memoria disponibile. `save_project` richiede il desktop.
