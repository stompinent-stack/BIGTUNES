# BIGTUNES — Wilbert-ready project

Dit project is opgesplitst uit de originele single-file HTML naar een onderhoudbare structuur voor Wilbert.

## Starten
Open `index.html` direct in de browser, of gebruik een simpele static server:

```bash
python3 -m http.server 3000
```

Ga daarna naar `http://localhost:3000`.

## Structuur

```text
bigtunes-wilbert-ready/
├─ index.html
├─ src/
│  ├─ styles/main.css
│  ├─ scripts/app.js
│  └─ components/*.md
├─ docs/
│  ├─ AI_CONTEXT.md
│  ├─ PROJECT_ARCHITECTURE.md
│  └─ CLAUDE_NEXT_STEPS.md
└─ supabase/
   └─ schema.sql
```

## Huidige status
De site werkt nog als frontend-only demo met `localStorage`. Dit is goed voor testen, maar niet voor productie.

## Volgende stap
Laat Wilbert of Claude deze versie migreren naar Next.js + TypeScript + Tailwind + Supabase. Zie `docs/CLAUDE_NEXT_STEPS.md`.
