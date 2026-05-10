# AI_CONTEXT.md — BIGTUNES

## Doel
BIGTUNES is een muziekplatform voor amateurmuzikanten. Artiesten kunnen tracks uploaden, luisteraars kunnen tracks beluisteren en stemmen, en admins kunnen tracks beheren en een Artiest van de Maand kiezen.

## Belangrijkste flows
1. Upload: artiest vult formulier in en uploadt een MP3.
2. Playlist: nieuwe tracks verschijnen in de queue en now-playing sectie.
3. Stemmen: luisteraars stemmen op tracks; ranking wordt opnieuw berekend.
4. Admin: admin kan tracks verwijderen en Artiest van de Maand selecteren.

## Kritische bestanden
- `index.html`: pagina-structuur en alle secties.
- `src/styles/main.css`: alle styling, design tokens, responsive layout en animaties.
- `src/scripts/app.js`: state, upload, localStorage, audio player, votes, admin en rendering.

## Technische aandachtspunten
- Huidige data-opslag is `localStorage`, dus data is browser-lokaal.
- MP3-bestanden worden vermoedelijk als object/data URL verwerkt en zijn niet persistent tussen apparaten.
- Admin wachtwoord is demo-only en niet veilig.
- Voor productie moet dit naar Supabase Auth, Supabase Database en Supabase Storage.

## Wilbert instructies
Wanneer je features toevoegt:
- behoud de warme BIGTUNES stijl: cream/coral/amber/charcoal;
- voeg geen onnodige complexiteit toe;
- houd componenten klein;
- documenteer wijzigingen in dit bestand;
- test upload, play, vote, ranking en admin na elke wijziging.

## Gewenste productie-architectuur
- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Postgres voor tracks, votes, artists en settings
- Supabase Storage voor MP3-bestanden
- Supabase Auth voor admin login
- Vercel deployment
