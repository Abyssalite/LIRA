## Ergebnisse des ersten Design Thinking Meetings

### Phase 1

#### Was soll entwickelt werden?

Ein Tool zur Nachbearbeitung von Hörbuchaufnahmen bestehend aus folgenden Teilprozessen:

**(1) Bearbeitung "Berliner Methode"**

-   Automatisches erstellen von Transkripten aus aufgenommenen Audiodateien im WAV-Format (Speech to Text)
-   Vergleich mit Skript zum Identifizieren von falsch vorgelesenen Sätzen bzw. Wörtern
-   Mittels dieser Daten automatische Bearbeitung bei "Berliner Methode" (= laufende Aufnahme), also rausschneiden von Wiederholungen und nicht zum Skript gehörenden Passagen

**(2) Qualitätskontrolle**

-   Erkennen von langen Pausen und Schnittfehlern
-   Identifizieren/Labeln von Störgeräuschen (z.B. Schmatzer, Doppel-Atmer, Hintergrundgeräusche oder digitale Artefakte wie Rauschen)
-   Falls möglich selbständige Korrektur

#### Für wen soll entwickelt werden?

**Sprecher?**

-   Sind nicht in die Nachbearbeitung involviert, profitieren aber indirekt von der Software (Leichtere Arbeit mit "Berliner Methode" möglich)

**Aufnahmeregie?**

-   Möglicherweise muss die Aufnahmeregie die Audiodateien eigenständig in die Software hochladen, falls dieser Schritt nicht durch eine Cloud-Anbindung umgesetzt werden kann

**Nachbearbeiter**

-   Bearbeitung der Audiodateien auf Grundlage der erkannten Problemstellen der Software

**Transkriptor**

-   Manuelle Überarbeitung der Speech-To-Text Ergebnisse

**Abhörer**

-   Kontrolle der vom Nachbearbeiter überarbeiteten Audiodateien

#### Endzustand der Lösung?

-   Vollständig Computergestützte Vorbearbeitung von Hörbüchern
-   automatisches Herrausschneiden von Störgeräuschen und Artefakten
-   Korrektur von falsch vorgelesenen Sätzen
-   automatische Transkription von Hörbüchern
-   Markierung von Extrema im User Interface
-   Design angepasst an den Buchfunk Styleguide
-   Automatisch deployed über Docker
-   Automatisch Sprechpause, Stille zwischen Kapitelende und -anfang erkennen

### Phase 2

#### Wie gehen Nutzer aktuell vor?

##### Aufnahme

-   etwa 1h Audiomaterial aus 3h Aufnahme.
-   Text wird von einem digitalem Gerät abgelesen (PDF Format).

**Leipziger Methode**
Drop in:

-   Der Vorleser verspricht sich, Schmatzer oder Nebengeräusche entstehen
-   Regisseur stoppt die Aufnahme
-   Wiederholung der Aufnhame ab ca 3 Wörter vor dem Versprecher

=> geringerer Nachbearbeitungsaufwand

**Berliner Methode**

-   Aufnahme geschieht fortlaufend
-   Es entstehen neben Versprechern, Schmatzern und Nebengeräuschen auch Nebengespräche
-   Protokoll über diese Makel wird geführt

=> höherer Nachbearbeitungsaufwand

**Hochladen der Aufnahme des gesamten Tages**

-   Tagesaufnahme wird in Nextcloud hochgeladen

##### Nachbearbeitung

-   etwa 1h Audiomaterial braucht 2-3h Nachbearbeitung

-   lokale Bearbeitung der Aufnahme mit Samplitude
-   manuelles Entfernen von Nebengeräuschen wie Schmatzern, Doppelatmern, digitalen Artefakten etc

**Tracken**

-   fertige Aufnahme wird getrackt
-   Aufnahme wird in kurze (3 min - 3:15 min) unterschiedliche Höchbuchttracks unterteilt. Notwendig wegen Bezahlung nach Streamanzahl pro Track (kurze Tracks daher vorteilhaft)
-   Länge der Tracks variiert demnach je nach Dienstleister (Spotify, Audible, etc) bzw. Kunde

##### Qualitätskontrolle

-   Abhören der Datei mit Protokollierung
-   Nebenbei Überprüfung der Protokolle aus Berliner Methode

#### Welche Verbesserungen werden gewünscht?

-   weniger Arbeiten
-   repetitive manuelle Arbeit abnehmen (z.B. Rausschneiden von Schmatzern und Störgeräuschen)
-   Lohnkostenreduzierung, da Abrechnung pro fertiger Audiostunde, nicht Arbeitszeit
-   Sicherstellung konstant qualitativ hochwertiger Audioaufnahmen
-   Reduzierung des benötigten Arbeitsaufwands pro Stunde fertigem Audiomaterial
-   evtl. Training von Sprachmodellen basierend auf Buchfunk Audiomaterial

#### Welche Wünsche haben die Nutzer?

-   effizienteres Arbeiten und finanzielle Vorteile
-   Automatisierung von Arbeitsabläufen und Verkürzung der Nachbearbeitungszeit
-   Software die schneller und besser arbeitet und die Qualitätssicherung optimiert

##### Wichtige Funktionen sollen sein:

-   Erkennung und Protokollierung von Fehlern in Audiodateien/Aufnahmen
-   ~~Entfernung von Fehlern, wie Schmatzer, Artefakte, Geräusche des Umblätterns, Klicks, Touchscreengeräusche, Pausen~~(nicht für MVP)
-   veränderbare Variablen, wie Pausenzeiten, Stille, nach sich verändernden Vorgaben
-   Toleranzwerte hinsichtlich der Probleme, die auftreten können
-   Fokus auf Extremereignisse (Stimmausschlag bei 0)

#### Was würden sich die Nutzer als Idealzustand vorstellen?

-   Software lädt automatisch die .wav-Datei aus der NextCloud (Aufnahmeregie sollte nicht mit der Software interagieren müssen)
-   Nachbearbeiter bekommt die Ergebnisse der Software (Problemstellen erkannt, Speech-To-Text bereitgestellt)
    -> Kann automatischer Bearbeitung der Software für jede Problemstelle zustimmen, muss im Idealfall keine eigenen Schnitte mehr machen
-   Transkriptor erhält Speech-To-Text Datei, überarbeitete Stellen werden automatisch genutzt um Sprachmodell zu trainieren
-   Abhörer muss nur noch die Stellen abhören, die vom Nachbearbeiter bearbeitet wurden
-   Sprecher muss nicht nach "Leipziger Methode" arbeiten
