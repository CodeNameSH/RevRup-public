const SITE_URL = 'https://revrup.com';

const staticPages = [
  '',
  '/articles',
  '/sermons',
  '/prayers',
  '/teaching',
  '/faqs',
];

function generateSitemap(articles, sermons) {
  const staticUrls = staticPages
    .map(path => `
  <url>
    <loc>${SITE_URL}${path}</loc>
    <changefreq>weekly</changefreq>
    <priority>${path === '' ? '1.0' : '0.8'}</priority>
  </url>`).join('');

  const articleUrls = articles
    .map(article => `
  <url>
    <loc>${SITE_URL}${article.Url.replace(/&/g, '&amp;')}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`).join('');

  const sermonUrls = sermons
    .map(sermon => `
  <url>
    <loc>${SITE_URL}${sermon.Url.replace(/&/g, '&amp;')}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrls}
${articleUrls}
${sermonUrls}
</urlset>`;
}

export async function getServerSideProps({ res }) {
  try {
    const [articlesRes, sermonsRes] = await Promise.all([
      fetch('https://pastorscorner.a2hosted.com/app/api/articles.php'),
      fetch('https://pastorscorner.a2hosted.com/app/api/sermons.php'),
    ]);
    const [articlesJson, sermonsJson] = await Promise.all([
      articlesRes.json(),
      sermonsRes.json(),
    ]);
    const articles = Array.isArray(articlesJson.data) ? articlesJson.data : [];
    const sermons = Array.isArray(sermonsJson.data) ? sermonsJson.data : [];

    res.setHeader('Content-Type', 'text/xml');
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate');
    res.write(generateSitemap(articles, sermons));
    res.end();
  } catch {
    res.setHeader('Content-Type', 'text/xml');
    res.write(generateSitemap([], []));
    res.end();
  }

  return { props: {} };
}

export default function Sitemap() {
  return null;
}
