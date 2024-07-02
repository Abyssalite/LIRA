#h1 Übersicht

#h2 Links

_Handbuch direkt von den Entwicklern_

https://git-scm.com/book/en/v2

_Cheat_Sheet_

https://training.github.com/downloads/de/github-git-cheat-sheet/

_Tutorials und weiter Cheat_Sheets_

https://www.atlassian.com/git/tutorials

https://www.w3schools.com/git/default.asp

#h2 Einstieg

die Adresse findet man über das blaue Feld "Code"

_Clonen eines Projekts_

git clone git@gitlab.dit.htwk-leipzig.de:projekt-2024-b-buchfunk/buchfunk.git

_Pullen eines bestehenden Branch_

git pull git@gitlab.dit.htwk-leipzig.de:projekt-2024-b-buchfunk/buchfunk-documentation.git

#h2 Arbeiten mit Git

-   mkdir [name]

-   git init [project_name]

-   git clone [URL]

weitere Befehle:

**git fetch origin** --- Ziehen der Änderungen auf dem remote Git

dann

**git status** --- zeigt an, dass die lokale branch 'x' commits hinter origin/master ist und vorgespult werden kann (ff)

zur besseren Anzeige von Unterschieden:

**git diff origin/master**

darauf folgt merge

**git merge origin/master**

die Abkürzung dieser Schritte wäre

**git pull origin**

um Änderungen auf das remote git zu pushen:

**git push origin**

alle lokalen und remote Branches

**git branch -a**

Erzeugen einer remote Branch auf dem lokalen git:

einfach **git checkout <Name_der_remote_branch>**

Killerbefehl von Kenn: git fetch -v -a
