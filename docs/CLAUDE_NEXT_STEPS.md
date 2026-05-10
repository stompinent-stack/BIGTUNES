# CLAUDE_NEXT_STEPS.md

Gebruik deze opdracht voor Claude of Wilbert:

```text
Migreer dit BIGTUNES static project naar een production-ready Next.js app.

Eisen:
- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase client/server setup
- Supabase Storage voor MP3 uploads
- Supabase database voor tracks, votes en Artist of the Month
- Supabase Auth voor admin login
- behoud exact dezelfde visuele stijl
- maak componenten voor Navigation, Hero, Playlist, UploadForm, TracksGrid, Ranking, ArtistOfMonth, AdminPanel en AudioPlayer
- voeg `.env.example` toe
- voeg duidelijke README en AI_CONTEXT updates toe
- geen demo wachtwoord meer in frontend
```

## Acceptatiecriteria
- Een track uploaden werkt.
- Een track afspelen werkt.
- Stemmen worden opgeslagen in de database.
- Ranking sorteert op votes.
- Admin kan inloggen en tracks beheren.
- Artist of the Month kan worden ingesteld.
- Site kan deployen op Vercel.
