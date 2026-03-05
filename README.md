# Reward Tracker (Mobile First)

Eine mobile-first Web-App zum Tracken von Aktivitäten mit Euro-Belohnung und Wunschliste.

## Features (Phase 1: Browser Cache)

- Aktivitäten/Todos nach Kategorie (z. B. Sport, Haushalt, Lernen)
- Für Aktivitäten gibt es jetzt ein separates **Anzahl-Feld** (z. B. `30` + `Liegestütze`)
- Pro Aktivität eine Belohnung in Euro
- Aufgaben werden nach dem Abschließen automatisch aus der Liste entfernt
- Wunschliste mit Kosten und Einlösen bei genügend Budget
- Übersichtlicher Aufbau über **Tabs** (Aktivitäten / Wünsche)
- Speicherung komplett im Browser über `localStorage`
- Modernes, dunkles UI mit Glasmorphism, Gradient-Hintergrund und Animationen

## Lokal testen

### 1) Statischen Server starten

```bash
python3 -m http.server 4173
```

### 2) App im Browser öffnen

- `http://localhost:4173`
- Für Mobile-Ansicht: Browser DevTools öffnen und Gerätemodus (z. B. iPhone 12/13) aktivieren.

### 3) Funktionscheck (manuell)

1. Im Tab **Aktivitäten** neue Aktivität anlegen (z. B. `Liegestütze`, Anzahl `30`, Reward `0.50 €`).
2. Prüfen, ob die Aufgabe als `30 Liegestütze` erscheint.
3. Auf **Erledigt ✅** klicken → Budget erhöht sich und die Aufgabe wird direkt gelöscht.
4. Zum Tab **Wünsche** wechseln und Wunsch anlegen (z. B. `Kino`, `12.00 €`).
5. Sobald Budget reicht: **Einlösen** klicken → Budget sinkt, Wunsch wird entfernt.
6. Seite neu laden (`F5`) → Daten bleiben erhalten (durch `localStorage`).

### 4) Optional: lokalen Cache zurücksetzen

Im Browser in der Konsole ausführen:

```js
localStorage.removeItem("reward-tracker-v1");
location.reload();
```

## Nächste Schritte (Phase 2)

- Backend-Komponente (z. B. Node.js/Express oder FastAPI)
- Benutzer-Accounts / Authentifizierung
- Serverseitige Persistenz (DB)
- Multi-Device Sync
