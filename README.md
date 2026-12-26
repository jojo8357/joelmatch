# JoelMatch 🎮

Ein Match-3-Spiel von Joel: Tausche zwei benachbarte Steine, bilde Reihen aus drei
gleichen Farben, sammle Punkte und zerbrich die Zuckerstangen!

Gebaut mit [Angular](https://angular.dev).

## Code ändern

Jede Änderung, die auf GitHub gespeichert wird, ist nach etwa einer Minute automatisch online.

**Im Browser, ohne Installation**
- Auf der GitHub-Seite des Projekts die Taste `.` drücken – es öffnet sich ein Editor (github.dev).
- Datei ändern, links auf das Symbol „Source Control“ klicken, eine kurze Nachricht schreiben
  („Commit & Push“) – fertig.

**Auf dem eigenen Computer**
```bash
npm install     # nur beim ersten Mal
npm start       # Spiel startet auf http://localhost:4200
npm test        # Tests laufen lassen
```

## Wo ist was?

| Datei | Was steht drin |
|---|---|
| `src/app/game/board-logic.ts` | Die Spielregeln: Level, Farben, Zuckerstangen, Anzahl Züge |
| `src/app/game/game-board.*` | Das Spielfeld (Aussehen und Ablauf) |
| `src/app/title-screen/` | Die Titelseite mit dem Play-Knopf |
| `src/app/game/background-music.ts` | Die Hintergrundmusik (Melodie zum Selbst-Ändern) |
| `src/styles.scss` | Schrift, Logo und Farben der Steine |
| `public/` | Bilder, Töne und Schrift |

**Ideen zum Ausprobieren**
- In `board-logic.ts` bei `LEVELS` die Punkte oder die Anzahl Züge ändern – oder ein neues Level hinzufügen.
- In `styles.scss` die Farben der Steine ändern (`--farbe`).
- In `background-music.ts` die Zahlen im `SONG` ändern (das sind Töne: 60 = C, 62 = D, 64 = E …).
