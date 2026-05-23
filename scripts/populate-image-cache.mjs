// Run this script once to populate lib/image-cache.json for all articles.
// After running, commit image-cache.json — the site never needs to call
// Unsplash again unless new articles are added.
//
// Usage:
//   node scripts/populate-image-cache.mjs
//
// Requires UNSPLASH_ACCESS_KEY in .env.local.
// With demo access (50 req/hr) this will run in batches with pauses.
// With production access (5000 req/hr) it completes in one pass.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const CACHE_PATH = path.join(ROOT, 'lib', 'image-cache.json');

// Load .env.local
const envPath = path.join(ROOT, '.env.local');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const [key, ...rest] = line.split('=');
    if (key && rest.length) process.env[key.trim()] = rest.join('=').trim();
  }
}

const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY;
if (!UNSPLASH_KEY) {
  console.error('UNSPLASH_ACCESS_KEY not set in .env.local');
  process.exit(1);
}

const STOP_WORDS = new Set([
  'the','a','an','and','or','but','in','on','at','to','for','of','with',
  'by','from','is','are','was','be','been','being','have','has','had',
  'do','does','did','will','would','could','should','may','might','can',
  'any','all','that','this','these','those','it','its','we','our','you',
  'your','he','she','they','their','my','i','not','no','so','as','if',
  'then','than','when','where','how','what','who','why','which','there',
  'here','just','about','up','out','now','only','us','one','two','into',
  'through','after','before','while','during','each','every','some','more',
  'most','other','also','such','even','still','well','back','much','many'
]);

function extractKeywords(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !STOP_WORDS.has(w))
    .slice(0, 3)
    .join(' ');
}

async function fetchImage(title) {
  const keywords = extractKeywords(title);
  const query = keywords ? `${keywords} christian` : 'bible christian faith';
  const res = await fetch(
    `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&orientation=landscape&content_filter=high`,
    { headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` } }
  );
  if (!res.ok) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    if (remaining === '0') throw new Error('RATE_LIMITED');
    return null;
  }
  const json = await res.json();
  const url = json.urls?.regular;
  if (!url) return null;
  const profileUrl = json.user?.links?.html;
  return {
    url,
    photographerName: json.user?.name || null,
    photographerUrl: profileUrl
      ? `${profileUrl}?utm_source=pastors_corner&utm_medium=referral`
      : null,
  };
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function main() {
  // Fetch all articles
  console.log('Fetching articles from API...');
  const res = await fetch('https://pastorscorner.a2hosted.com/app/api/articles.php');
  const json = await res.json();
  const articles = Array.isArray(json.data) ? json.data : [];
  console.log(`Found ${articles.length} articles`);

  // Load existing cache
  let cache = {};
  if (fs.existsSync(CACHE_PATH)) {
    cache = JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
  }

  // Find articles that need images (not already cached, no real photo)
  const needsImage = articles.filter(a => {
    if (cache[a.Url]) return false;
    const photo = a.PhotoUrl || '';
    if (photo.includes('picsum.photos')) return true;
    if (!photo) return true;
    return false;
  });

  console.log(`${Object.keys(cache).length} already cached, ${needsImage.length} need images\n`);

  if (needsImage.length === 0) {
    console.log('Cache is complete. Nothing to do.');
    return;
  }

  let done = 0;
  let failed = 0;

  for (const article of needsImage) {
    try {
      const image = await fetchImage(article.Title);
      if (image) {
        cache[article.Url] = image;
        done++;
        process.stdout.write(`\r[${done + failed}/${needsImage.length}] ✓ ${article.Title.slice(0, 50)}`);
        // Save progress after every 10 fetches
        if (done % 10 === 0) fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
      } else {
        failed++;
      }
      // Small delay to be a good API citizen
      await sleep(150);
    } catch (err) {
      if (err.message === 'RATE_LIMITED') {
        console.log('\n\nRate limit hit — saving progress and waiting 65 seconds...');
        fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
        await sleep(65000);
        try {
          const image = await fetchImage(article.Title);
          if (image) {
            cache[article.Url] = image;
            done++;
          }
        } catch {
          failed++;
        }
      } else {
        failed++;
      }
    }
  }

  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
  console.log(`\n\nDone. ${done} images cached, ${failed} failed.`);
  console.log(`\nNext steps:`);
  console.log(`  git add lib/image-cache.json`);
  console.log(`  git commit -m "Add image cache for all articles"`);
}

main().catch(console.error);
