# 🎬 CineMate — Movie Recommendations API

A REST API for managing movie recommendations with a sleek dark UI built in black, gold & maroon.

## File Structure

```
cinemate/
├── api/
│   └── index.js          # Serverless API handler (all routes)
├── lib/
│   └── store.js          # In-memory data store + seed data
├── public/
│   └── index.html        # Frontend UI (served at /)
├── package.json
├── vercel.json           # Routing config
└── README.md
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/movies` | List all movies |
| `GET` | `/api/movies?rating=4` | Filter by rating (1–5) |
| `GET` | `/api/movies?genre=Sci-Fi` | Filter by genre |
| `GET` | `/api/movies?recommended=true` | Filter by recommendation |
| `POST` | `/api/movies` | Add a new movie |
| `PATCH` | `/api/movies/:id` | Update a movie (partial) |
| `DELETE` | `/api/movies/:id` | Delete a movie |

### Movie Schema

```json
{
  "title": "Inception",
  "genre": "Sci-Fi",
  "rating": 4,
  "recommended": true
}
```

Valid genres: `Action | Comedy | Crime | Drama | Horror | Romance | Sci-Fi | Thriller | Animation | Documentary | Other`
Rating: integer `1–5`

### Example Requests

```bash
# Get all movies
curl https://your-app.vercel.app/api/movies

# Filter by rating
curl https://your-app.vercel.app/api/movies?rating=5

# Add a movie
curl -X POST https://your-app.vercel.app/api/movies \
  -H "Content-Type: application/json" \
  -d '{"title":"The Godfather","genre":"Crime","rating":5,"recommended":true}'

# Update a movie
curl -X PATCH https://your-app.vercel.app/api/movies/<id> \
  -H "Content-Type: application/json" \
  -d '{"rating":3,"recommended":false}'

# Delete a movie
curl -X DELETE https://your-app.vercel.app/api/movies/<id>
```

---

## Deploy to Vercel (from vercel.com)

### Step 1 — Push to GitHub

1. Create a new repository on [github.com](https://github.com/new)
2. Push this project:

```bash
git init
git add .
git commit -m "Initial commit: CineMate API"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cinemate.git
git push -u origin main
```

### Step 2 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in (use your GitHub account)
2. Click **"Add New… → Project"**
3. Click **"Import"** next to your `cinemate` repository
4. On the Configure Project screen:
   - **Framework Preset**: select `Other`
   - **Root Directory**: leave as `/` (default)
   - **Build Command**: leave empty
   - **Output Directory**: leave empty
5. Click **"Deploy"**

Vercel will detect `vercel.json` automatically and route:
- `/api/*` → `api/index.js` (serverless function)
- `/*` → `public/index.html` (frontend)

### Step 3 — Visit your app

After deploy (~30 seconds), Vercel gives you a URL like:
```
https://cinemate-xyz.vercel.app
```

The UI will be live at `/` and the API at `/api/movies`.

---

## Notes on Data Persistence

The included store (`lib/store.js`) uses **in-memory data** — it resets on each cold start.

For permanent storage, replace `movies` array with:
- **Vercel KV** (Redis) — easiest Vercel-native option
- **PlanetScale** (MySQL) — free tier, serverless-friendly
- **Supabase** (Postgres) — free tier with REST API built-in

---

## Local Development

```bash
npm install -g vercel   # install Vercel CLI
npm install
vercel dev              # runs at http://localhost:3000
```
