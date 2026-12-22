# Receptjeink – PWA telepítése GitHub Pages-re

A mappa tartalma egy teljes, telepíthető webalkalmazás. Az Apps Script marad a háttér (adatbázis, AI), a GitHub Pages csak a felületet szolgálja ki.

## Fájlok

| Fájl | Mire való |
|---|---|
| `index.html` | maga az alkalmazás (ugyanaz a kód, mint az Apps Scriptes verzió, kiegészítve a PWA-részekkel) |
| `manifest.webmanifest` | a telepítés adatai: név, ikon, színek, gyorsparancsok |
| `sw.js` | service worker: gyors indulás, offline héj, képgyorsítótár |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` | ikonok |

## 1. Apps Script (egyszeri)

1. Illeszd be az új `Code.gs`-t, majd **Telepítés → Telepítések kezelése → Új verzió**.
2. A webalkalmazás beállítása: *Futtatás: Én*, *Hozzáférés: Bárki*. Enélkül a GitHubról érkező kérések HTML-t kapnak JSON helyett.
3. Állíts be közös kulcsot: **Projektbeállítások → Szkript tulajdonságai → `APP_API_KEY`**. Ez védi az adatbázist, mert a webalkalmazás URL-je enélkül bárkinek elérhető lenne.

## 2. GitHub Pages

1. Hozz létre egy új repót (pl. `receptjeink`).
2. Töltsd fel a mappa **összes fájlját a repó gyökerébe** (Add file → Upload files).
3. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/ (root)`** → Save.
4. Egy-két perc múlva az app itt lesz: `https://FELHASZNALONEV.github.io/receptjeink/`

> **Fontos:** az URL-t és a kulcsot soha ne írd bele a fájlokba. Az app nem tartalmaz titkot, ezek csak a készülékeken tárolódnak, ezért nyilvános repó is rendben van.

## 3. Első beállítás

1. Nyisd meg az oldalt a telefonodon. Az első indításnál bekéri az Apps Script URL-jét és a kulcsot.
2. A ⚙️ Beállításokban a **Beállítókód másolása** gombbal egyetlen kódot kapsz. Ezt küldd el a családnak (üzenetben, nem nyilvánosan), ők az első indításnál csak beillesztik.
3. Alternatíva: `https://FELHASZNALONEV.github.io/receptjeink/#setup=KÓD` linkre koppintva az app magától beállítja magát.

## 4. Telepítés

- **Android (Chrome):** ⚙️ Beállítások → *Telepítés a főképernyőre*, vagy a böngésző menüjében *Telepítés*.
- **iPhone (Safari):** Megosztás → *Főképernyőhöz adás*.
  - iPhone-on a telepített app **külön tárhelyet** kap, a Safariban megadott beállítás nem öröklődik. Telepítés után az ikonról indítva add meg újra a beállítókódot.

A telepített ikon hosszan nyomva gyorsparancsokat is ad (Új recept, Heti menü, Bevásárlás), Androidon.

## Frissítés

- Az `index.html` cseréje után a telefonok a következő indításkor letöltik az újat, és megjelenik az **„Új verzió érhető el”** sáv. Koppintásra újratölt.
- A `sw.js`-ben csak akkor kell a `VERSION` értékét növelni, ha új fájl kerül a héjba, vagy a fájllista változik.
- A `Code.gs` változásához mindig kell egy **Új verzió** az Apps Scriptben.

## Offline működés és korlátok

- Offline is megnyílik az app, és az utoljára betöltött receptlista látszik. A korábban megnézett képek is megmaradnak, legfeljebb 150 darab.
- Új recept, heti menü, bevásárlólista és egy recept részletei csak online érhetők el.
- A képek a Drive-ról jönnek. Ha egy telefonon nem látszanak, a Drive-mappa megosztása legyen *„Bárki, akinél a link van”*.

## Hibakeresés

| Tünet | Ok |
|---|---|
| „A válasz egy weboldal volt, nem JSON” | a webalkalmazás nem *Bárki* hozzáférésű, vagy az URL `/dev`-re végződik, `/exec` kell |
| „Érvénytelen hozzáférési kulcs” | a kulcs nem egyezik az `APP_API_KEY` tulajdonsággal |
| Nem jelenik meg a telepítés gomb | az oldalt `https://` címen kell megnyitni, és egyszer újratölteni |
| Régi verzió látszik | zárd be teljesen az appot, nyisd meg újra, vagy koppints az „Új verzió” sávra |
