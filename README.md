# Eismaschine Website

Diese Version ist als statische Website mit Supabase-Anbindung vorbereitet.

## Ziel

- Öffentliche Besucher sehen das heutige Eis.
- Öffentliche Besucher sehen zusätzlich, ob die Maschine geöffnet oder geschlossen ist.
- Änderungen sind nur nach Admin-Login möglich.
- Die Daten sind zentral gespeichert und damit für alle Besucher identisch sichtbar.

## Dateien

- `index.html`: Oberfläche
- `styles.css`: Design
- `script.js`: öffentliche Anzeige, Login und Admin-Funktionen
- `config.js`: Projektkonfiguration für Supabase
- `supabase-setup.sql`: Datenbanktabelle und Rechte

## Einrichtung

1. Ein Supabase-Projekt anlegen.
2. In Supabase unter SQL Editor den Inhalt aus `supabase-setup.sql` ausführen.
3. In der SQL-Datei `DEINE-ADMIN-EMAIL@BEISPIEL.DE` durch die echte Admin-E-Mail ersetzen und das Skript erneut ausführen, falls nötig.
4. In Supabase unter Authentication einen Benutzer mit dieser E-Mail anlegen.
5. In `config.js` `supabaseUrl` und `supabaseAnonKey` eintragen.
6. Die Dateien statisch hosten.

## Hinweis

Der `anon` beziehungsweise `publishable` Key darf im Frontend stehen. Die Schreibrechte werden nicht über den Key geschützt, sondern über Login und Row Level Security in Supabase.
