# PROJECT_ARCHITECTURE.md

## Huidige architectuur
Frontend-only statische website. Alle logica staat in `src/scripts/app.js`. De UI wordt gerenderd door JavaScript dat HTML strings in containers injecteert.

## Domeinmodellen

### Track
- id
- artist
- title
- genre
- bio
- audioUrl
- votes
- emoji
- socials
- createdAt

### Vote
- trackId
- voter/session fingerprint of userId
- createdAt

### Artist of the Month
- artistName
- trackId
- month
- selectedAt

## Productieversie voorstel

### Frontend
- `/` landing + playlist + tracks
- `/upload` upload flow
- `/admin` beveiligd admin dashboard

### Backend/Supabase
- `tracks` table
- `votes` table
- `artist_of_month` table
- `site_settings` table
- storage bucket: `tracks`

### Security
- Admin login via Supabase Auth.
- Storage policies: public read, authenticated upload if gewenst.
- Votes rate-limiting via database constraints en eventueel server actions.
