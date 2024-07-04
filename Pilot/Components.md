FileUploader

-   öffnet Dateiexplorer
-   lädt Datei

Converter - Interface (Decorator, Factory oder Dependency Inversion Principle)

-   Konvertiert die eingelesene Datei in passendes Format
-   bekommt eine Datei übergeben
-   gibt die Konvertierte Datei aus
    TextConverter : Converter
-   für Textverarbeitung richtiges Format
    AudioConverter : Converter
-   für Vosk richtiges Format

Server

-   Startet den Server, Websocket und sowas, da kommt sicher noch ganz viel dazu,

VoskServer

-   das ganze Docker Zeug, da kommt sicher noch ganz viel dazu

Comparator

-   bekommt zwei Texte
-   vergleicht diese
-   sammelt Fehler mit Zeitstempel

ListCreator

-   erstellt eine Liste über alle Fehler

| ID  | Tag       | Beginn | Ende  |
| --- | --------- | ------ | ----- |
| #5  | wrongword | 1.007  | 1.900 |
| #7  | pause     | 3.987  | 5.689 |
| #8  | volume    | 8.567  | 9.374 |

ListEditor

-   Sortiert die Liste nach nach verschiedenen Kriterien

TagCreator

-   makiert die Fehlerhaften Stellen im Text

          "Das hier ist ein #5 !!Text!! bei dem die _#7 Fehler erkennbar sind. Da die Stellen mit einer ID <#8 erkenntlich gemacht#8> sind"

-   hier auf jeden Fall Tags wählen, die so nicht im Text vorkommen können
-   Bsp #5 hier ist das nachfolgede Wort falsch
    -   Überlegung ob man falsche Wortgruppen zusammenfügt, oder nur einzelnes Wort
-   Idee: verschiedene Tags für verschiedene Fehler #5 !!falsches Wort!!, \_#7 Pause <#8 dieser Text ist zu laut #8>

FileDownloader

-   bekommt eine Datei und eine Dateiendung und speichert diese im vorgegebenen Ordner

AudioAnalyzer

-   startet die Audio Api mit allem wichtigen schnickschnack

Detector - Interface (Decorator, Factory oder Dependency Inversion Principle)

-   findet Anomalien in er Audiodatei
-   sammel diese mit Zeitstempel
    PauseDetector : Detector
    VolumeDetector : Detector
    ArtefactDetector : Detector

TaggedTextDecoder

-   nimmt die Textdatei mit den Tags und bereitet die ausgabe vor
-   verschiedene Fehler kommen verschiedene Farben / Markierungen
-   gibt diese dann aus (im Prototyp an der Seite die Ausgabe der überarbeiten Texte)

TagListDecoder

-   bekommt die Liste mit den Tags und bereitet diese auf die ausgabe vor

AudioVisualizer

-   bereitet die visualisierung der Ausgabe vor
-   nimmt von den Tags die Zeitstempel und bestimmt farbliche Markierungen
