# GitLab Config

## Issue Boards

-   es gibt je Sprint 2 Issue Boards
    -   Sprint (Bachelor, Master)
        -   alle Tickets für den aktuellen Sprint
        -   Meetings
    -   Sprint Planning (Master)
        -   enhält Tickets für die Planung des Sprints

## Issues

-   es gibt 2 verschiedene Issue Templates

    -   Task

        -   im ToDo Teil wird die zu erledigende Aufgabe vermerkt
        -   Dateien immer im GitLab BUCHFUNK documents hochladen
        -   dann die Datei mit der GitLab Datei URL verlinken

    -   Protocol
        -   Agenda: die Planungspunkte des jeweiligen Meetings
        -   Protocol: das Protokoll wird in den BUCHFUNK documentation Ordner Meeting Logs geladen
            -   an Nameconvention halten
            -   anschließend im Issue mittels der GitLab Datei URL verlinken

## Commit

-   es wird in der Commit Message IMMER das dazugehörige Issue angegeben (Code Änderungen, Datei Uploads, Protokoll Uploads - einfach immer)
    -   git commit -m "Hier die Beschreibung des Commits projekt#reference"
    -   Bsp: git commit -m "add some new code projekt-2024-b-buchfunk/buchfunk#1"
    -   Referenz: Issue -> drei Punkte neben Issue Name -> Copy Reference
