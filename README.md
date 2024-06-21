= Projekt B - Buchfunk (LIRA)
:toc:

== Gruppe
* Anton Neumann @anton.neumann.1
* Clemens Berkenhoff @clemens.Berkenhoff
* Elisa Rost @elisa.Rost
* Fabio Knöß @fabio.knoess
* Felicitas Kühlberg @felicitas.kuehlberg
* Hans Christoph Schreiter @hans_christoph.Schreiter
* Heinrich Sobottka @heinrich.Sobottka
* Jonas Kluge @jonas.Kluge
* Joris Taschner @joris.Taschner
* Julia-Robin Schuster @julia-robin.schuster
* Kenn Kaubukowski @kenn.kaubukowski 
* Khoa Do @khoa.do 
* Kimon Neuhoff @kimon.neuhoff
* Lukas-Anthony Gutjahr @lukas-anthony.gutjahr
* Manita Lama @manita.lama
* Minh Huy Nguyen @minh_huy.nguyen
* Niklas Christmann @niklas.christmann 
* Theresa Artus @theresa.artus
* Ulrike Hofmann @ulrike.hofmann 
* Victor Tofan @victor.tofan





== Ergebnisse Design-Thinking

=== Ergebnisse Schritt 1 + 2
https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Design%20Thinking/design_thinking_step_1+2.md?ref_type=heads[Ergebnisse Design Thinking]

=== Problemdefinition
https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Design%20Thinking/problem_definition.md?ref_type=heads[Problemdefinition]

=== Prototypen
* https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/tree/main/Design%20Thinking/Prototypes?ref_type=heads[Prototypen]
* https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/tree/main/Design%20Thinking/Prototypes/prototype_explanation_buchfunk.md?ref_type=heads[Favoriten-Erklärung von BUCHFUNK]

=== User Stories
* https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/tree/main/Design%20Thinking/Persona?ref_type=heads[Personas] 
* https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/tree/main/Design%20Thinking/user_stories.md?ref_type=heads[User Stories]

=== Projektbeschreibung
https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Design%20Thinking/project_description.md?ref_type=heads[Projektbeschreibung]

== Projektleitdokumentation

* https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Projectmanagementdocuments/roles_and_responsibilities.adoc?ref_type=heads[roles_and_responsibilities.adoc]
* https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Projectmanagementdocuments/project_description.adoc?ref_type=heads[project_description.adoc]
* https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Projectmanagementdocuments/follow_up_register.adoc?ref_type=heads[follow_up_register.adoc]
* https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Projectmanagementdocuments/challenge_register.adoc?ref_type=heads[challenge_register.adoc]
* https://gitlab.dit.htwk-leipzig.de/projekt-2024-b-buchfunk/buchfunk-documentation/-/blob/main/Projectmanagementdocuments/health_register.adoc?ref_type=heads[health_register.adoc]


# LIRA

## Starten von Webapp und Vosk

### 1. Verbinde dich auf den HTWK Server

Falls du noch keinen SSH Client hast, kannst du dir
[Termius](https://termius.com/download) herunterladen. Verbinde dich mit den
Serverdaten, die du bei Viktor, Clemens, Kimon oder Theresa erhalten kannst, auf
den HTWK Server.

Wechsel in das Verzeichnis "buchfunk" mit dem Befehl

```bash
cd buchfunk
```

### 2. Lade die neusten Änderungen aus Gitlab

Bei Bedarf, lade die neuste Version von Gitlab über den Befehl

```bash
git pull origin main
```

> Falls benötigt, gib deine HTWK Email Adresse endent auf @stud.htwk-leipzig.de
> ein sowie als Passwort den
> [Access Token den du über Gitlab generiert hast](https://gitlab.dit.htwk-leipzig.de/-/user_settings/personal_access_tokens).

### 3.a. Falls nötig, builde das Projekt mit Docker Compose

Sofern Änderungen über Gitlab geladen wurden kannst du über den folgenden Befehl
das Projekt builden.

```bash
docker-compose up -d --build
```

> Im Anschluss sollten die Services automatisch gestartet werden.

### 3.b. Falls nötig, starte die Webapp oder Vosk

Starte die Webapp über folgenden Befehl

```bash
docker start buchfunk_sveltekit_1
```

Starte Vosk über folgenden Befehl

```bash
docker start buchfunk_vosk_1
```

## Überprüfen ob die Webapp und Vosk bereits laufen

Nutze dazu den Befehl

```bash
docker ps
```

> Du solltest eine Tabelle sehen in der im Fall das alles läuft zwei Reihen zu
> sehen sind. Die laufenden Services sollten "buchfunk_vosk_1" und
> "buchfunk_sveltekit_1" sein.

## Stoppen von der Webapp oder Vosk

Stoppe die Webapp über folgenden Befehl

```bash
docker kill buchfunk_sveltekit_1
```

Stoppe Vosk über folgenden Befehl

```bash
docker kill buchfunk_vosk_1
```
