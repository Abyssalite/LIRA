## B - BUCHFUNK - Meeting Protokoll

-   ProtokollantIn: Lukas Gutjahr

### Art des Meetings (Sonstiges)

#### Datum:

-   30.05.2024

#### Abwesende Personen:

-   Heinrich Sobottka (Entschuldigt)

#### Inhalt

-   Vorstellung der Technologie
-   Allgemeines
-   Workshop Svelte und Tailwind
-   Vorstellung StyleGuide

-   ###### Vorstellung der Technologie durch Theresa

    -   Technologie wird unterteielt in Front und backend
    -   Schnittstellen sollen zusammenarbeiten besonders Vosk Server und Converter
    -   Front- und Backend Lead sollen in engen kommunikation Stehen um wichtige funktionen für effizente arbeit schnell zu ermöglichen
    -   Backend
        -   Converter:
            -   Entscheited selbst ob es sich um Audio- oder Textdatei handelt und konvertiert diese.
            -   Leitet diese an den File Manager weiter
        -   File Manager:
            -   Bekommt Datein von Converter, Vosk server und Leitet diese an Compareter und Audioclient weiter
        -   Compareter:
            -   Vergleicht die erkannten Fehler mit Buch.
            -   Vorschlag: Liste erstellen mit ID, Tag Beginn und Ende des Fehler
        -   Audioclient:
            -   bereitet audiofile vor und leiter an detector weiter
            -   Es wurden 2 API`S gefunden die eine Analyse ermöglichen
        -   Detector:
            -   Überprüfen audiodatei
            -   Geben Fehler an an Tagliste weiter
        -   Tagged Text Creator:
            -   wenn fehler erkannt, sollen gleiche fehler, gleich getaggt werden (Durch ID z.B.)
    -   Frontend
        -   Ist noch nicht wirklich ausgereift
        -   Project Loader:
            -   Lädt Text und Audiofile hoch
        -   Visual Editor
            -   Bereitet audiodatei vor, kann highlighten durch API

-   ###### Allgemeines

    -   Meetings werden kürzer gehalten zu werden
    -   Für Tester
        -   Es gibt keine test Tickets
        -   Issues werden im Issue Board "Sprint - Testing verschoben"
    -   Branches
        -   Jedes Issue soll einen eigenen Branch anlegen
        -   Konvention: issue-name_issue-reference
    -   Issues
        -   Einige Issues sind gesperrt, sofern diese noch eine vorarbeit benötigen
    -   Fragen
        -   Eigener Test branch?
            -   nein
        -   Wird es ein Dokument von den Klassen geben?
            -   ja kommt noch, Bitte dies als Hintergrund zu setzen um es immer Griffbereit zu haben

-   ###### Workshop Svelte & Tailwind

    -   Durchgeführt durch Kimon
    -   Einrichtung der VSCode Extension Gitlab Workflow
        -   Auwählen der Extension und hinzufügen neuer Account
        -   `https://gitlab.dit.htwk-leipzig.de`
        -   in GitLab: Account -> Edit Profile -> Access Tokens -> Add New Token -> Zeit verlängern
        -   Token in VSCode eingebe
    -   in VSCode: `[STRG] + [SHIFT] + P` -> Git Clone -> From GitLab -> https -> Pfad auswählen
    -   Im Terminal `npm i` zum Pakete installieren
    -   Vertiefende erklärung in Svelte und Tailwind sowie Routing

-   ###### Style Guide
    -   Vorgestellt durch Hans und Lukas
    -   Dokumentation aktiv führen, erspart vor der Abgabe viel arbeit
    -   Regeln sind noch anpassbar
    -   Sollten Regeln nicht eingehalten werden kann es sein, dass ein Commit nicht möglich ist.
