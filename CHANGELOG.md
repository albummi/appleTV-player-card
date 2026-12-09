# Changelog

## 1.2.0
- Card sizing now follows its available grid dimensions and prevents overflow in compact layouts (including 4×4 through 12×12).
- HACS entry point now matches the repository file layout and loads the implementation bundle.

## 1.1.0
- Shortcuts: frei definierbare Kacheln (App/Quelle, Stream-URL, eigener Service), sichtbar bei `off`/`standby`/`idle` (konfigurierbar)
- Apple TV wird bei Bedarf erst aufgeweckt, dann wird die Aktion ausgeführt
- GUI-Editor um Shortcuts und `shortcuts_states` erweitert
- Tests mit Headless-Chromium und Mock-`hass`

## 1.0.0
- Erste Version: Anzeige, Play/Pause, Power, Lautstärke-Entität, Artwork nur bei playing/paused, Ticker per transform, GUI-Editor
