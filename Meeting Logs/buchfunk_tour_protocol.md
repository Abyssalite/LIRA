## B - BUCHFUNK - Meeting Protokoll vom ersten Meeting in kleiner Runde

-   ProtokollantIn: Kenn Kaubukowski

### Erstbesprechung des Projektes, Führung im Studio

#### Datum:

-   03.05.24

#### Inhalt

-   ###### Vorbereitete Fragen

    -   die Identiﬁzierung von falsch vorgelesenen Sätzen bzw. Wörtern:
    -   die Detektion von falschen Aussprachen anhand einer vorliegenden Aussprachedatenbank:
        -   Aussprachedatenbank bereit?
            -   Was umfasst die Datenbank?
            -   Wie können wir darauf zugreifen?
        -   Vorgestellte Technologien?
        -   Lösungsansatz über Spracherkennung mit Abgleich von gegebenen korrekten Texten?
    -   die Erkennung und Beseitigung von zu langen Pausen:
        -   Wie lang ist eine zu lange Pause üblicherweise?
        -   Individuell case by case je nachdem wie "natürlich" es im Sprachfluss klingt?
        -   Pause als Stille im Audio oder auch Geraschel etc.
    -   die Erkennung und Beseitigung von Schnittfehlern, Hintergrund- und Störgeräuschen (z. B. Mundgeräusche) und digitalen Artefakten:
        -   In welcher Form können wir mit Schnittfehlern rechnen?
    -   die automatische Anpassung von Pegeln, Frequenzen, Sounds etc.:

        -   Hierfür wären weitere Erklärungen wie diese Werte korrekt eingestellt wären hilfreich bzw. sogar nötig

    -   Generelle Fragen:
        -   Aufnahmen mit denen wir arbeiten sollen größtenteils Rohaufnahmen?
        -   Gibt es eine grobe Vorstellung von dem Tool, was entstehen soll?
        -   Web-App:
            -   Frontend Technologie Vorstellungen?
            -   Vorhandene Firmen-Style-Guides?
            -   Backend Technologie Vorstellungen?
            -   Einbindung von Aussprache-Datenbank in das Tool?
            -   Was wird aktuell genutzt?
                -   Erweiterbar über Plugins?
            -   Inspirationen?
            -   Desktop-Only?
                -   Wieso eine Web-App?
                -   Browser, der wahrscheinlich genutzt wird und im Fokus stehen soll, falls es Browser-spezifische issues gibt?
            -   Bearbeitung von Audio auf Client-Seite?
            -   Bearbeitung von Audio auf dem Server über spezfiische API-Schnittstellen?
            -   Datengrößen mit denen zu rechnen ist?
            -   Wichtige Funktionalitäten, die für PDF zu allgemein waren, aber für die Grundfunktionalität sehr wichtig sind?
        -   Welche allgemeineren Funktionalitäten sind erwünscht?
        -   Wie ist die Priorisierung der oberen Punkte?
        -   Offen gegenüber Lösungsansätzen, die nicht KI-Basiert sind?

-   ###### Protokoll vom Gespräch

    -   Speech to text
        -   Berliner Variante -> Großes Durcheinander aufräumen
        -   Leipziger Variante -> Sturktuierter clean aufnehmen
        -   Vergleich Manuskript und Gesprochenes wichtig!
    -   Wo setzt unsere Software ein?

        -   Erster Kontakt direkt nach der Aufnahme
        -   Produktionsprozess
            -   Strikte Kontrolle von Satzbauvariationen
        -   QA
            -   Identifikation von Störgeräuschen (weniger Fokus)
                -   Fingernägel auf Display
            -   Lautstärke Issues
            -   Artefakte
                -   Beides klar erkennbar
            -   Vorgaben für Pausen an welcher Stelle schriftlich? (Mehr Fokus)

    -   Core:

        -   Manuskriptvergleich
        -   QA in der Nachbearbeitung

    -   MANGAN

        -   Technologischer Anschlusspunkt?
        -   Metadaten auslesen (KI Tech)
            -   Geschlecht
            -   Stimmfarbe
            -   usw.
        -   Ansprechpartner bei Problemen und/oder Interesse

    -   MVP Backend only?
    -   Detektion von kritischen Stellen + evtl direkt bearbeiten
    -   Anfangs Extrema im Fokus
    -   Aussprachedatenbank:
        -   wir bekommen Rohaufnahmen
        -   Samplitude
    -   Absolutes Minimum:
        -   Datenrepräsentation von erkannten Fehlern
    -   Ideal:
        -   tbd
    -   Zuerst Textvergleich angehen

        -   Danach Störgeräsuche

    -   Texte in PDF

        -   Textanalysetool existiert und mach PDF brauchbar

    -   Plugin
    -   Aktuell: Python, Django, C#

    -   Finn Discord Handle: Kommt per Mail
    -   GitLab Zugang!
    -   Client seitig/Server seitig unklar

-   ###### Zeitlich unbeantwortete Fragen, sowie Folgefragen als vorberitung für das nächste Meeting

    -   Aussprache-Datenbank:

        -   Wie soll der Zugriff darauf geschehen?

    -   Erkennung von Sprechpausen:

        -   Bekommen wir eine Liste mit Definitionen wie lang an welchen Stellen Pausen maximal sein dürfen?
        -   Statische Analyse anhand von Vorgegebenen Zeiten oder auch Analyse von "Natürlichkeit" des Sprachflusses?

    -   Automatische Erkennung von Extrema im Ton (zu großer Ausschlag, etc.):

        -   Bekommen wir Definitionen bzw. Beispiele von Audio, die perfekt eingestellt ist
        -   Alle Werte die kontrolliert werden sollen am Besten mit Definitionen und Beispielen angehen

    -   Gibt es einen vorhandenen Style-Guide?
    -   Gibt es Inspirationen (visuell, wie auch funkionell)?
    -   Ist die Anwendung Desktop-Only gedacht?
    -   Analyse von Audio auf Client-Seite?
        -   Sollen Dateien beim Nutzer lokal vorliegen müssen?
        -   Direkte Datenbank-Einbindung im Tool, aus dem man Audio herunterladen kann?
        -   Serverseitige Bearbeitung mit Frontend lediglich als Schnittstelle weniger gut?
    -   Mit welchen Dateiformaten und Größen können wir rechen?
    -   Sehr knapp formulierter MVP-Vorschlag:
        -   Markierung von falsch gelesenen oder fehlenden Sätzen sowie auffälligen Extrema, wie langen Pausen und auffälligen Störgeräuschen in einem lesbaren Dateiformat
        -   Anwendung mit Frontend zur Visualisierung der Daten
        -   Verwendete Technologie flexibel
    -   Gibt es Vorstellungen bezüglich der Oberfläche? Soll diese eher dem modernen Standard von simplen, nutzerfreundlichen Oberflächen folgen oder in eine komplexere Richtung gehen?
