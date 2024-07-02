# Docker bzw. Podman Tutorial

- [Docker bzw. Podman Tutorial](#docker-bzw-podman-tutorial)
  - [Was ist Docker bzw. Podman](#was-ist-docker-bzw-podman)
    - [Inhalte und Konzepte](#inhalte-und-konzepte)
    - [Vorteile](#vorteile)
    - [Docker vs. Podman](#docker-vs-podman)
    - [Kleines Beispiel](#kleines-beispiel)
    - [verschiedene Files](#verschiedene-files)
      - [Dockerfile](#dockerfile)
      - [Compose.yaml](#composeyaml)
    - [Docker Befehle](#docker-befehle)
  - [Good to try](#good-to-try)

## Was ist Docker bzw. Podman

Docker ermöglicht es, Anwendungen in Containern zu erstellen, bereitzustellen und auszuführen. 

Container sind dabei leichtgewichtige, tragbare und isolierte Umgebungen, die alles enthalten, was eine Anwendung zum Laufen braucht (Code, Laufzeit, Systemwerkzeuge, Bibliotheken, Einstellungen...)

### Inhalte und Konzepte

1. Container
    * Container sind isolierte Einheiten, die eine Anwendung und ihre Abhängigkeiten enthalten. Sie sind leichtgewichtiger als virtuelle Maschinen, da sie das Betriebssystem des Hosts teilen.
    * Vorteile: Portabilität, Konsistenz über verschiedene Umgebungen hinweg, effiziente Ressourcennutzung.
2. Images
    * Ein Image ist eine schreibgeschützte Vorlage, aus der Container erstellt werden. Es enthält alle notwendigen Komponenten für die Anwendung.
    * Images werden durch ein Dockerfile definiert, das Anweisungen enthält, wie das Image aufgebaut wird.
3. Dockerfile 
    * Eine Textdatei mit Anweisungen, wie ein Docker-Image erstellt wird.
4. Registries
    * Repository für Docker-Images (Docker Hub)
5. Docker Compose
    * Werkzeug um Multi-Container Docker Anwendungen zu definieren und auszuführen

### Vorteile 

1. Portabilität: Container laufen unabhängig von der Umgebung (Entwicklung, Test, Produktion).
2.  Schnellere Entwicklung: Schnelles Setup und einfache Verteilung von Entwicklungsumgebungen.
3. Isolierung: Anwendungen laufen isoliert voneinander, was Konflikte verhindert.
4. Skalierbarkeit: Einfache Skalierung von Anwendungen durch das Hinzufügen oder Entfernen von Containern.

### Docker vs. Podman
Podman ist eine Container-Engine, die eine ähnliche Funktionalität wie Docker bietet, jedoch ohne Daemon läuft und rootless-Container unterstützt. Viele Docker-Befehle funktionieren in Podman genauso, was die Migration zwischen den beiden erleichtert.

Das heißt: 
* Jeder Docker-Befehl der im folgenden genannt wird, kann auch mit podman ausgeführt werden, wobei docker einfach durch podman zu ersetzen ist.

### Kleines Beispiel
```
docker run -d -p 2700:2700 alphacep/kaldi-de:latest 
```
* run: Startet einen neuen Docker-Container.
* -d: Läuft im Hintergrund, sodass das Terminal nicht blockiert wird.
* -p 2700:2700: Mappt den Port 2700 des Hosts auf den Port 2700 des Containers, was notwendig ist, um den WebSocket-Server von außen zugänglich zu machen.
* alphacep/kaldi-de:latest: Das Docker-Image, das verwendet wird. alphacep/kaldi-de ist der Name des Images, und latest ist der Tag, der die neueste Version des Images angibt.

```
git clone https://github.com/alphacep/vosk-server
```
```
cd C:\Users\Home\vosk-server\
```
```
cd C:\Users\Home\vosk-server\websocket
```
```
python ./test.py audio_test.wav -u ws://localhost:2700
```

Alternativ direkt Speech to Text vom Mikro

```
pip install -r requirements.txt
```
```
cd C:\Users\Home\vosk-server\websocket
```
```
pip3 install sounddevice
```
```
python ./test_microphone.py -u ws://localhost:2700
```

### verschiedene Files

#### Dockerfile
Bei diesem Beispiel haben wir folgendes Dockerfile (Dockerfile.kaldi-de)
```
FROM alphacep/kaldi-vosk-server:latest

ENV MODEL_VERSION 0.21
RUN mkdir /opt/vosk-model-de \
   && cd /opt/vosk-model-de \
   && wget -q https://alphacephei.com/vosk/models/vosk-model-de-${MODEL_VERSION}.zip \
   && unzip vosk-model-de-${MODEL_VERSION}.zip \
   && mv vosk-model-de-${MODEL_VERSION} model \
   && rm vosk-model-de-${MODEL_VERSION}.zip

EXPOSE 2700
WORKDIR /opt/vosk-server/websocket
CMD [ "python3", "./asr_server.py", "/opt/vosk-model-de/model" ]
```
Dies legt fest, dass das Basis-Image für unser Docker-Image das neueste alphacep/kaldi-vosk-server-Image ist. Dieses Basis-Image enthält bereits die benötigte Umgebung für den Vosk-Server.

Eine Umgebungsvariable MODEL_VERSION wird gesetzt, die die Version des deutschen Sprachmodells definiert. In diesem Fall ist die Version 0.21.

Der RunBefehl führt mehrere Schritte aus:
*    Es wird ein Verzeichnis /opt/vosk-model-de erstellt.
*    Das Arbeitsverzeichnis wird in dieses Verzeichnis geändert.
*    Das deutsche Sprachmodell wird von der angegebenen URL heruntergeladen. Die URL nutzt die zuvor definierte Umgebungsvariable MODEL_VERSION, um die spezifische Version des Modells zu bestimmen.
*    Das heruntergeladene ZIP-Archiv wird entpackt.
*    Das entpackte Verzeichnis wird in model umbenannt.
*    Das ZIP-Archiv wird gelöscht, um Platz zu sparen.

Der Expose Befehl gibt den Port 2700 frei. Das bedeutet, dass der Vosk-Server auf diesem Port auf Anfragen hören wird.

Das Arbeitsverzeichnis wird auf /opt/vosk-server/websocket gesetzt. Dies ist der Ort, von dem aus der Hauptprozess des Servers gestartet wird.

Dies gibt das Standardkommando an, das beim Starten des Containers ausgeführt wird. In diesem Fall wird der Vosk-ASR-Server gestartet, indem das Python-Skript asr_server.py mit dem Pfad zum heruntergeladenen deutschen Modell als Argument ausgeführt wird.

#### Compose.yaml

Compose ist vor allem nützlich, um mehrere Services zu verbinden und gleichzeitig aufzubauen (Frontend und Backend)
https://docs.docker.com/compose/compose-application-model/

Folgendes wäre ein Beispiel für eine kleine compose.yaml-Datei
```
services:
  web:
    build: .
    ports:
      - "8000:5000"
  redis:
    image: "redis:alpine"
```
Es werden 2 Services definiert (web und redis)
Web nutzt ein Image das vom Dockerfile im aktuellen Pfad gebaut wird. Dann werden Container und Host-Maschine an den Pfad 8000 gebunden. Dazu wird der StandardPort für den Flask web server (5000 verwendet)

Redis nutzt das öffentliche image, das aus dem Docker Hub gezogen wird. 

Wer Lust hat und das Beispiel gern nachvollziehen will: 
https://docs.docker.com/compose/gettingstarted/ (Kleine Webanwendung, lokal gehosted)

### Docker Befehle

* docker --version: Installierte Version
* docker info: Informationen über Installation
* docker help
* attach      Attach local standard input, output, and error streams to a running container
*  commit      Create a new image from a container's changes
*  cp          Copy files/folders between a container and the local filesystem
*  create      Create a new container
*  diff        Inspect changes to files or directories on a container's filesystem
*  events      Get real time events from the server
*  export      Export a container's filesystem as a tar archive
*  history     Show the history of an image
*  import      Import the contents from a tarball to create a filesystem image
*  inspect     Return low-level information on Docker objects
*  kill        Kill one or more running containers
*  load        Load an image from a tar archive or STDIN
*  logs        Fetch the logs of a container
*  pause       Pause all processes within one or more containers
*  port        List port mappings or a specific mapping for the container
*  rename      Rename a container
*  restart     Restart one or more containers
*  rm          Remove one or more containers
*  rmi         Remove one or more images
*  save        Save one or more images to a tar archive (streamed to STDOUT by default)
*  start       Start one or more stopped containers
*  stats       Display a live stream of container(s) resource usage statistics
*  stop        Stop one or more running containers
*  tag         Create a tag TARGET_IMAGE that refers to SOURCE_IMAGE
*  top         Display the running processes of a container
*  unpause     Unpause all processes within one or more containers
*  update      Update configuration of one or more containers
*  wait        Block until one or more containers stop, then print their exit codes

* docker-compose up: Startet Container gemäß docker-compose.yml
* docker-compose down: Stoppt und entfernt Container, die durch "up" erstellt wurden
* docker-compose ps
  
Global Options:
* --config string      Location of client config files (default
* "C:\\Users\\Home\\.docker")
* -c, --context string     Name of the context to use to connect to the
* daemon (overrides DOCKER_HOST env var and
* default context set with "docker context use")
*  -D, --debug Enable debug mode
*  -H, --host list Daemon socket to connect to
*  -l, --log-level string   Set the logging level ("debug", "info",
* "warn", "error", "fatal") (default "info")
* --tlsUse TLS; implied by --tlsverify
* --tlscacert string   Trust certs signed only by this CA (default "C:\\Users\\Home\\.docker\\ca.pem")
* --tlscert string     Path to TLS certificate file (default "C:\\Users\\Home\\.docker\\cert.pem")
* --tlskey string      Path to TLS key file (default "C:\\Users\\Home\\.docker\\key.pem")
* --tlsverify Use TLS and verify the remote
* -v, --version Print version information and quit

## Good to try
* https://lerneprogrammieren.de/docker/ (Minitutorial Installation, erste Schritte)