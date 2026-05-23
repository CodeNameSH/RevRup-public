# Rev Rup

A Christian resource platform featuring sermons, prayers, FAQs, and teaching materials — built for personal spiritual growth and church communities.

Live at [revrup.com](https://revrup.com)

## Stack

- **Framework:** Next.js 15 (App Router / Pages Router hybrid)
- **Database:** MySQL via `serverless-mysql` — connection pooling handled automatically
- **Auth:** Passwordless email token login — users enter their email, receive a one-time token, no passwords stored
- **Images:** Unsplash API with a local JSON cache — articles get relevant images fetched once and cached, so the site never calls Unsplash on every request
- **Email:** Nodemailer over SMTP for token delivery
- **Analytics:** Vercel Analytics

## Features

- Browse and search sermons, prayers, teaching materials, and FAQs
- Passwordless authentication for content editors
- Admin content editor — create and update articles with a rich text interface
- Unsplash image integration with keyword extraction from article titles
- Image cache script to pre-populate images for all articles in one pass

## Project Structure

```
components/       # Shared UI components and CSS modules
pages/            # Next.js pages and API routes
  api/
    authenticate.js   # Passwordless email token flow
    checkCookie.js    # Session validation
    save.js           # Authenticated content save (create + update)
lib/
  db.js           # MySQL connection via serverless-mysql
  images.js       # Unsplash fetch + local cache logic
scripts/
  populate-image-cache.mjs  # One-time script to cache images for all articles
styles/           # Global CSS
public/           # Static assets
```

## Running Locally

1. Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Image Cache

Articles pull images from Unsplash based on keywords extracted from the title. To pre-populate the cache for all articles:

```bash
npm run populate-images
```

This writes to `lib/image-cache.json`. Commit the cache file so the production build doesn't need to call Unsplash at runtime.
