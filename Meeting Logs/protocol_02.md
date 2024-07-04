## B - BUCHFUNK - Meeting Protokoll

-   ProtokollantIn: Fabio Knöß

### 1. Meeting mit Buchfunk

#### Datum:

-   07.05.2024

#### Abwesende Personen:

#### Inhalt

-   ###### Eröffnung

    -   Tagesordnungspunkte:
        Meeting mit Projektsponsor, groben Überblick verschaffen
        Präsentation von Buchfunk-Geschäftsführer (Johannes Ackner)
        Weitere Fragen an Buchfunk-Entwickler (Finn Romeis und Lothar Hansen)

-   ###### Vorstellung Buchfunk

    -   Buchfunk besteht seit 20 Jahren
    -   Ansässig in Leipzig (Liviastraße 7, 04105 Leipzig) und Berlin
    -   ~30 MitarbeiterInnen
    -   Geschäftsbereiche: Hörbuchproduktion, Audioproduktion (buchfunk.studio) für extern, Portale und Software (vorleser.net, Mangan, TFilter)
    -   **vorleser.net** Kernzelle von Buchfunk seit 2003 (800 Hörbücher und Hörspiele zum kostenlosen Download, auch in einfacher und leichter Sprache), Relaunch für 2024 geplant mit integrierter MIC-Suche aus Mangan-Forschungsprojekt
    -   **Mangan** Intelligente Metadatenextraktion und intuitive Suche bei gesprochenen Audiohalten Forschungsprojekt mit Universität Leipzig über 3 Jahre, Angebot gesprochener Audioinhalte steigt rasant
    -   Neuartige Suchtechnologie MIC Mood, Intent, Context – Inhalte basierend auf KI, um Inhalte intuitiver und leichter zu finden
    -   Hörbuchvertrieb überwiegend digital und via Stream

    -   **buchfunk.studio**
    -   7 Aufnahmestudios, Vodcast-Studio in Berlin
    -   Post-Production Unit für Nachbearbeitung, Kontrolle, Korrekturen sowie die Aufbereitung von Audiodateien
    -   Für andere Hörbuchverläge, Schulbücherverläge
    -   Output von etwa **4.000 Hörbuchstunden pro Jahr**

-   ###### Workflow

    -   Aufnahme, Nachbearbeitung, Qualitätskontrolle
    -   **Aufnahme**
    -   **Leipziger Methode**: Drop in (SprecherIn hört auf zu sprechen, Rückspulen, Curser wird gesetzt, Wörter wiederholt, Aufnahme wird fortgeführt), Häufige Probleme: Doppel-Atmer, Rudimente von gesprochenen Wörtern

    -   **Berliner Methode**: Laufende Methode, Ohne Zurückspulen, Satz wird neu eingesprochen, Aufnahmeleitung setzt Marker. Ein großes Audioskript mit allen Fehlern und gesprochenen Sätzen
    -   Aufnahmetag dauert 6 Stunden
    -   Aufnahme mit SprecherIn und Aufnahmeregie in Tonstudio
    -   **Etwa 3 Stunden Aufnahme für eine Stunde Audiomaterial**
    -   **Nachbearbeitung**
    -   Nachbearbeitung mit Samplitude (NachbearbeiterIn speichert Projekt- und Audiodateien lokal und bearbeitet die Aufnahme (Entfernen von Nebengeräuschen, Schmatzer, Doppel-Atmer, digitale Artefakte ))
    -   Fertige Aufnahme wird getrackt und zur weiteren Kontrolle ausgespielt und mit der Cloud synchronisiert
    -   Tracking relevant für Streamingportale, da die Länge von einzelnen Tracks relevant für die Bezahlung ist (3-3:15 min pro Track)
    -   **Etwa 2-3 Stunden Nachbearbeitung pro Stunde Audiomaterial**
    -   6 Stunden Zeitaufwand pro Stunde Audiomaterial
    -   **Qualitätskontrolle**
    -   AbhörerIn hört Aufnahme ab, protokolliert mögliche Fehler
    -   Aufnahmekorrektur, erneute Abnahme, Auslieferung

-   ###### Aktueller Stand

    -   **Audio-to-Text**
    -   Extraktion von Emotionen und Emotionsverläufen aus gesprochenem Wort (Emotionaler Schwerpunkt und Verläufe)
    -   Komplexitätsbestimmung als Bewertung der sprachlichen Komplexität von Texten in Dimensionen Lesbarkeit, Verständlichkeit und lexikalischer Anspruch
    -   KI-basierte Sprecheridentifikation (wer spricht, sonore tiefe Stimmen (angenehm, aber schwerer verständlich in Auto))
    -   **TFilter**
    -   KI-gestütztes und webbasiertes Tool für die Produktion von Audioinhalten
    -   Analytics (Textanalyse, Vorbereitung), Assistant (Assistent für Aufnahme und Schritt), Approval (Qualitätskontrolle, Korrektur, Datenaufbereitung)
    -   Textanalyse, Filtert eine Liste mit für Aussprache relevanten Fällen heraus, Sucht auf Aussprache-Plattformen, versieht Wörter mit Links zu korrekter Aussprache, Ergänzung mit eigenen Aufnahmen, Links, Kommentaren
        Aussprachedatenbank verbaut mit TFilter (wird zur Verfügung gestellt, falls notwendig)

-   ###### Wünsche für das HTWK-Projekt zur automatisierten Nachbearbeitung von Hörbuchaufnahmen

    -   Einfacheren Namen für das Projekt finden (erster Vorschlag von Elisa: WaveDetect)
    -   Software, die hilft, Dinge schneller und im Idealfall besser als bisher zu erledigen
    -   Abrechnung pro fertiger Audiostunde (Buchfunk steht in Konkurrenz zu KI-generierten Hörbüchern)
    -   Mögliche Teilung des Projekts in Speech-to-text und Vergleich Transkript - Manuskript zur Bearbeitung der Berliner Variante
    -   Qualitätskontrolle, Identifizierung von Geräuschen, Labeling
    -   Vergleich Speech-to-text mit Buch, aber Toleranzen berücksichtigen
    -   Mögliche Geräusche: Schmatzer, Artefakte, Blätter, Klicks, digitale Artefakte, Fingernägel auf Touchscreen
    -   Protokollierung in Aufnahme für Aufnahmeleitung, im Idealfall ALLE Geräusche
    -   Erst Fokus auf Extremereignisse (z.B. Stimmausschlag plötzlich bei 0)
    -   Definierte Level zwischen denen sich die Aufnahme bewegen soll
    -   Pause vor neuem Kapitel 3-3,5 Sekunden, Stille muss definiert werden
    -   Keine festen Konstanten, sondern mit veränderbaren Variablen arbeiten
    -   Stereoaufnahmen mit einer Länge von 1-3 Stunden in hoher Qualität
    -   Wenige Interpretationsfehler beim Transkriptionsvergleich
    -   Verschiedene Sprachmodelle ausprobieren und vergleichen
    -   Alles kann gebraucht werden, was gut gemacht wird
    -   angepasst an Styling von Buchfunk, Übersicht mit Farben kriegen wir gestellt
    -   Wunsch nach mehr Spaß bei der Arbeit, weil niemand mag Nachbearbeitung

-   ###### Weiter Input aus Fragenrunde
    -   Keine wirkliche Präferenz bei Programmiersprachen
    -   Audiodateien im .wav-Format
    -   Aussprachedatenbank kann zur Verfügung gestellt werden, ist bisher aber eher im experimentellen Bereich, sollte daher nicht im Fokus stehen und wenn erst im späteren Projektverlauf
    -   Arbeiten mit Open-Source-Sprachmodellen, wobei bewusst ist, dass deutsche Modelle schlecht trainiert sind, aber besser werden.
    -   Vorschlag: WhisperAI, welches viele Eingriffe in den Analysevorgang ermöglicht
    -   Modelle weiter trainieren wäre sensationell
    -   Ohne Toleranzen kommt man nicht aus, also einen Event-Wert festlegen
    -   Pausen sind schwierig, da eine Pause von einer Länge über 10s von Portalen oft als Fehler interpretiert wird
    -   Liste mit Pausen werden wir bekommen, da sich diese aber ändern - Variable Einstellung ermöglichen
    -   Natürlicher Sprachfluss ist zu komplex, also wenn nur als Erweiterung zur statischen Analyse
    -   Automatische Erkennung von Extrema im Ton
    -   Definitionen bzw Beispiele von perfekt eingestellten Audios erhalten wir nebst Zugriff auf alle Hörbücher von Buchfunk
    -   Dateien mit erkannten Fehlern werden uns auch zur Verfügung gestellt
    -   Eine Neudefinition des MVPs wäre möglich, falls zu viel vorgenommen
    -   **Ein paar Hinweise, womit wir uns beschäftigen sollten:**
    -   Wie werden Audiosignale digital verarbeitet (Vor- und Nachteile)?
    -   RMS - Level, das die durchschnittliche Lautstärke eines Audiotracks innerhalb eines Fensters von etwa 300 Millisekunden misst
    -   Wie definiert man Lautstärke in Maschinensprache? Unterschied Lautstärke Lautheit
    -   Vorhandener Style-Guide
    -   Barrierefreiheit der Anwendung ohne größere Relevanz, da Tool nur intern genutzt wird
-   ###### Sonstiges

    -   Buchfunkt ist sehr an einem engen Austausch interessiert (Sind bereit alle 2-3 Wochen an Sprintreviews in der HTWK teilzunehmen)
    -   Bietet gute Kontakte in die Medienbranche und zu weiteren interessanten Software-Projekten
    -   Möglichkeit für Praktika für interessierte Studierende (z.B. für Praxissemester)
    -   Führung für weitere Bachelorstudierende angeboten (wird in Anspruch genommen)

-   ###### Planung

    -   Git-Workshop: Heinrich
    -   Docker-Workshop: Fabio

-   ###### Abschluss
    -   Nächstes Meeting: Dienstag, 14.05: Sprint-Planning
    -   Design Thinking Sprint bis 28.05, Deadline dann am 29.05
