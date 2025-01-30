# Steckbrief

## Motivation

Der Impuls hinter dem Projekt LIRA "Labeling, Identification and Refinement of Audiobooks" ist die Optimierung der Hörbuchproduktion. In diesem Bereich entstehen durch etwa 6 Stunden Sprecharbeit lediglich rund 2 Stunden Material, das für die Veröffentlichung geeignet ist. Die Nachbearbeitung dieser Aufnahmen erfordert jedoch zahlreiche Arbeitsstunden, um das Rohmaterial zu verfeinern und zu validieren. Viele dieser Prozesse können durch Automatisierung effizienter gestaltet werden. Dazu gehören beispielsweise der Abgleich des gesprochenen Textes mit dem Skript sowie die Identifizierung von Problemstellen wie Übersteuerungen, Störgeräuschen und Sprechpausen. LIRA zielt darauf ab, diese Teilprozesse zu optimieren und so die Effizienz und Qualität der Hörbuchproduktion zu steigern.

### [Persona Abhörer Gerd Wiesler](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Design-Thinking/Persona/persona_abhoerer_gerd_wiesler.md?ref_type=heads)

-   Gerd Wiesler möchte Fehler in Audiobüchern protokollieren, dabei aber nicht die gesamte Audiodatei mehrfach abhören müssen.
-   Gerd Wiesler hat Interesse an KI, damit es die uninteressanten Teile seines Jobs für ihn übernimmt.

### [Persona Nachbearbeiter(Berliner Methode) Anton Fischer](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Design-Thinking/Persona/persona_nachbearbeiter_berlin_anton_fischer.md?ref_type=heads)

-   Anton Fischer möchte einen einfacheren Arbeitsablauf, um sich mehr auf fordernde Arbeit zu konzentrieren.
-   Anton Fischer möchte ein automatisches Skript zur Bearbeitung von Protokoll-Einträgen, zur Reduzierung manueller Arbeit und zur Steigerung der Effizienz.
-   Anton Fischer möchte Protokolle, die er einheitlich anpassen kann, damit er übersichtliche Protokolle hat.

### [Persona Nachbearbeiter(Leipziger Methode) Max Meier](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Design-Thinking/Persona/persona_Nachbearbeiter_Max_Meier.md?ref_type=heads)

-   Max Meier möchte die Fehler aus dem Aufnahmematerial entfernen, ohne jeden eigens und manuell von Hand bearbeiten zu müssen.
-   Max Meier möchte trotz der repetitiven manuellen Arbeit effizient und konzentriert bleiben.

### [Persona Sprecher (Berliner Methode) Edgar Schmidt](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Design-Thinking/Persona/persona_sprecher_edgar_schmidt.md?ref_type=heads)

-   Ich möchte einen möglichst geräuschlosen Raum, damit ich meine Qualität zu Ton bringen kann.
-   Ich möchte einen Text ohne Tippfehler, damit ich meine Emotionen richtig schauspielern kann.
-   Ich möchte eine Aufnahme in einem Durchgang verwirklichen und nicht zurückspringen in der Tonspur, damit ich in der Rolle aufgehen kann.
-   Ich würde gerne immer mit dem gleichen Toningenieur zusammenarbeiten
-   Als Hörbuchsprecher möchte ich Zugang zu Informationen über die Charaktere und ihre Hintergründe haben, damit ich ihre Stimmen und Persönlichkeiten authentisch darstellen kann.

### [Persona Sprecherin(Leipziger Methode) Charlotte Meier](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Design-Thinking/Persona/persona_sprecherin_charlotte_meier.md?ref_type=heads)

-   Charlotte Meier möchte ihr Tablet zum Ablesen der Texte nutzen, ohne dass ihre Tippgeräusche die Aufnahme stören, da sie sonst Passagen wiederholen muss.
-   Charlotte Meier möchte Aufnahmen ohne hohen Zeitverlust abschließen, sodass für eine Stunde fertige Aufnahme nur maximal 15% mehr Zeit gebraucht wird.
-   Charlotte Meier möchte sich Räuspern können, ohne Passagen wiederholen zu müssen, da das Geräusch die Aufnahme stört.
-   Charlotte Meier möchte nach Versprechern im Redefluss bleiben und den Satz direkt wiederholen, ohne auf das Go der Aufnahmeregie warten zu müssen.

### [Persona Transkriptor Igor Müller](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Design-Thinking/Persona/persona_transkriptor_igor_müller.md?ref_type=heads)

-   Ich möchte eine lange Aufnahme transkripieren aber möglichst viel Arbeit auf Automationen ablegen.
-   Als Igor Müller möchte ich fehlerloses Speech-to-Text, um nicht selbst korrigieren zu müssen.

## Ziele und Vorgehen

Unser Endprodukt soll die angegebenen Probleme aus der [Problemdefinition des Design Thinkings](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Semester%201/Design-Thinking/problem_definition.md?ref_type=heads) lösen. Es soll als eine Svelte Web-App implementiert werden und auf einem Server laufen.
Es ist geplant eine Analyse und Identifizierung von Übersteuerung, unerwünschten Atmern, Störgeräuschen, Sprechpausen sowie gesprochene Wörter, die nicht im Buch stehen durchzuführen und die Daten übersichtlich zu visualisieren. Dazu soll eine WAV-Datei von der Aufnahme als Audiospur dargestellt werden, die je nach Position und Länge der Fehler beliebig eingefärbt werden kann. Gibt es beispielsweise einen 20 Sekunden-Teil der Aufnahme, der nur aus Stille besteht, sollen diese 20 Sekunden in der Audiospur mit einer beliebigen Farbe eingefärbt werden.
Ein weiterer Teil des geplanten Projektes ist der Vergleich zwischen dem Buch-Manuskript und dem Transkript der Aufnahme. Beide Texte sollen unterhalb der Audiospur mitlaufen und mit dem aktuellen Audio-Timestamp synchronisiert werden. Außerdem sollen auch die Wörter, die Teil von Problemstellen sind, in beiden Texten mit der gleichen Farbe eingefärbt werden, wie die Audiospur. Das ermöglicht einen grundlegenden guten Überblick, wo und an welchen Stellen der Aufnahme Problemstellen bestehen und welche Teile des Textes zu der jeweiligen Stelle gehören.
Die Web-App soll außerdem grundlegende Funktionen eines Projektmanagements enthalten. Es ist geplant, dass Projekte angelegt werden können, in denen man PDFs, die das Manuskript enthalten und WAVs mit den Aufnahmen hochladen bzw. hinterlegen kann. Die WAV-Dateien sollen dann mit dem Audiovisualizer geöffnet werden, der oben beschrieben wurde.

Im Zweiten Semester kamen drei grundlegende Anforderungen von BUCHFUNK dazu: 
1. Es soll möglich sein, einen Rohschnitt der Aufnahme anzufertigen, nachdem man beliebige Fehler markiert hat, die unerwünscht in der Schnittversion sind. 
2. Das Tool soll nicht nur kompatibel mit WAV-Dateien, sondern auch mit MP3-Dateien sein.
3. Die Fehler sollen mit Timestamps im AAF Format exportierbar sein, damit die Mitarbeiter bei BUCHFUNK diese Daten in der gewohnten Software-Umgebung nutzen können.

## Umsetzung

### Relevante Komponenten:

-   [UML-Diagramm](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Diagramm/UML_Grey.png?ref_type=heads)
-   [Sequenz-Diagramm](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Diagramm/Sequenz%20/%20Ablauf/Ablauf.png?ref_type=heads)

Frontend:
-   AudioVisualizer
-   Aufnahmeübersicht
-   Projektübersicht

Backend:
-   AAF-Export
-   AudioConverter
-   AudioCutter
-   AudioErrorManager
-   AudioUpload
-   AudioWaveForm
-   Comparator
-   FileManager
-   Mistakemerge
-   PDF-Extractor
-   SilenceAnalysis
-   WordMerge


### Tech.-Stacks, Werkzeuge, Frameworks, usw.:

-   Svelte (HTML, CSS)
-   Svelte Kit
-   Shadcn Svelte
-   Lucide Svelte
-   TailwindCSS

-   Docker
-   Vosk-API
-   FFmpeg Core
-   Kaldi

-   Python
-   Typescript
-   Node.js
-   Wavesurfer.js
-   TS/JS Docs inspirierte eigene Lösung für die Dokumentation

-   Hurl
-   Vitest
-   Prettier
-   ESLinter
-   Gitlab

## Projektsponsor und Team

### Teammitglieder

-   Anton Neumann @anton.neumann.1
-   Clemens Berkenhoff @clemens.Berkenhoff
-   Elisa Rost @elisa.Rost
-   Fabio Knöß @fabio.knoess
-   Felicitas Kühlberg @felicitas.kuehlberg
-   Hans Christoph Schreiter @hans_christoph.Schreiter
-   Heinrich Sobottka @heinrich.Sobottka
-   Jonas Kluge @jonas.Kluge
-   Joris Taschner @joris.Taschner
-   Julia-Robin Schuster @julia-robin.schuster
-   Kenn Kaubukowski @kenn.kaubukowski
-   Khoa Do @khoa.do
-   Kimon Neuhoff @kimon.neuhoff
-   Lukas-Anthony Gutjahr @lukas-anthony.gutjahr
-   Manita Lama @manita.lama
-   Minh Huy Nguyen @minh_huy.nguyen
-   Niklas Christmann @niklas.christmann
-   Theresa Artus @theresa.artus
-   Ulrike Hofmann @ulrike.hofmann
-   Victor Tofan @victor.tofan

### Buchfunk-mitglieder (Sponsoren)

-   Johannes Ackner - Geschäftsführer BUCHFUNK
-   Lothar Hansen - Software Lead BUCHFUNK
-   Finn Romeis - Werkstudent BUCHFUNK

## Bilder/Skizzen

### Projektsponsor Logo

![BUCHFUNK_Logo](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/MVP/BUCHFUNK-Logo.svg){width=40%}

### Projektlogos

![Ulrike_Logo](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/Design-Thinking/Logo_Designs/ulrike.png){width=40%}

![Victor_Logo](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/Design-Thinking/Logo_Designs/victor.png){width=40%}

![Manita_Logo](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/Design-Thinking/Logo_Designs/manita.JPG){width=40%}

### Design-Thinking-Prototypen

![Prototyp1](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/Design-Thinking/Prototypes/prototype_1.png?ref_type=heads){width=40%}

![Prototyp2](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/MVP/Steckbrief/Prototyp2.png){width=40%}

![Prototyp3](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/Design-Thinking/Prototypes/prototype_3.png){width=40%}

![Prototyp4](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/Design-Thinking/Prototypes/prototype_4.png?ref_type=heads){width=40%}

![Prototyp5](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/Design-Thinking/Prototypes/prototype_5.svg?ref_type=heads){width=40%}

![Prototyp6](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/Design-Thinking/Prototypes/prototype_6.png?ref_type=heads){width=40%}

![Prototyp7](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/Design-Thinking/Prototypes/prototype_7.png?ref_type=heads){width=40%}

### Klassendiagramme

![Klassendiagramm](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/MVP/Diagram/LIRA_Final.png?ref_type=heads)

### Foto vom Team

![Team Bild](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/MVP/Steckbrief/IMG_7935.JPG)

### HTWK Logo

![HTWK Logo](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/MVP/HTWK_Zusatz_de_H_Black_sRGB.svg?ref_type=heads)

## QR code

![QR Code](https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/raw/main/MVP/Poster/Bilder/QR_Code.png?ref_type=heads)
