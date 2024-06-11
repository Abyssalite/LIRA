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
