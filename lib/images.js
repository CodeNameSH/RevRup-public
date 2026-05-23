import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const CACHE_PATH = path.join(process.cwd(), 'lib', 'image-cache.json');
const _require = createRequire(import.meta.url);

// Loaded at module init — webpack bundles this so it's available on Vercel
let _bundledCache = null;
try { _bundledCache = _require('./image-cache.json'); } catch { _bundledCache = {}; }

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

function readCache() {
  // Prefer fs read (local dev, picks up populate script updates);
  // fall back to the webpack-bundled copy (production / Vercel).
  try {
    return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
  } catch {
    return _bundledCache || {};
  }
}

function writeCache(cache) {
  try {
    fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2));
  } catch {
    // read-only filesystem in production — cache writes are local-only
  }
}

function extractKeywords(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !STOP_WORDS.has(w))
    .slice(0, 3)
    .join(' ');
}

// Returns { url, photographerName, photographerUrl } or null
export async function fetchArticleImage(title) {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return null;

  const keywords = extractKeywords(title);
  const query = keywords ? `${keywords} christian` : 'bible christian faith';

  try {
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&orientation=landscape&content_filter=high`,
      { headers: { Authorization: `Client-ID ${key}` } }
    );
    if (!res.ok) return null;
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
  } catch {
    return null;
  }
}

export function resolvePhotoUrl(photoUrl) {
  if (!photoUrl) return null;
  if (photoUrl.includes('picsum.photos')) return null;
  if (photoUrl.startsWith('http')) return photoUrl;
  return `https://pastorscorner.a2hosted.com/app/images/${photoUrl}`;
}

// Look up a single article by its URL path (e.g. /articles/My-Title)
export function getCachedImage(articleUrl) {
  const cache = readCache();
  return cache[articleUrl] || null;
}

// Main entry point used by getStaticProps.
// Checks the cache first; only calls Unsplash for cache misses.
// Writes new entries back to the cache file (local dev only — Vercel is read-only).
export async function getImagesForArticles(articles) {
  const cache = readCache();

  const needsFetch = articles.filter(a => !cache[a.Url] && !resolvePhotoUrl(a.PhotoUrl));

  const fetched = await Promise.all(
    needsFetch.map(async article => {
      const image = await fetchArticleImage(article.Title);
      return { articleUrl: article.Url, image };
    })
  );

  let updated = false;
  for (const { articleUrl, image } of fetched) {
    if (image) {
      cache[articleUrl] = image;
      updated = true;
    }
  }

  if (updated) writeCache(cache);

  return cache;
}
