import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import style from '/components/home.module.css';
import { getImagesForArticles, resolvePhotoUrl } from '/lib/images';

function Index({ posts }) {
  return (
    <div>
      <Head>
        <title>Articles | Rev Rup</title>
        <meta name="description" content="Browse all articles on faith, scripture, and Christian living from Rev Rup." />
        <meta property="og:title" content="Articles | Rev Rup" />
        <meta property="og:description" content="Browse all articles on faith, scripture, and Christian living from Rev Rup." />
        <meta property="og:url" content="https://revrup.com/articles" />
        <meta name="twitter:title" content="Articles | Rev Rup" />
        <meta name="twitter:description" content="Browse all articles on faith, scripture, and Christian living from Rev Rup." />
      </Head>
      <span className="indexPageTitle">Articles</span>
      <div className={style.grid}>
        {posts.map((post, i) => (
          i === 0 ? (
            <div className={style.inner} key={post.Url}>
              <Link href={post.Url} className={style.firstItem}>
                <div
                  className={style.image1}
                  title={post.PhotographerName ? `Photo by ${post.PhotographerName} on Unsplash` : undefined}
                >
                  <Image src={post.PhotoUrl} width={800} height={400} style={{ width: '100%', height: '400px', objectFit: 'cover' }} alt={post.Title} />
                </div>
                <div className={style.title1}>{post.Title}</div>
                <div className={style.author1}>{post.Author}</div>
                <p className={style.synopsis1}>{post.Synopsis}</p>
              </Link>
            </div>
          ) : (
            <Link href={post.Url} key={post.Url}>
              <div
                className={style.test}
                title={post.PhotographerName ? `Photo by ${post.PhotographerName} on Unsplash` : undefined}
              >
                <Image src={post.PhotoUrl} width={450} height={225} style={{ width: '100%', height: '200px', objectFit: 'cover' }} alt={post.Title} />
                <div className={style.title}>{post.Title}</div>
                <div className={style.author}>{post.Author}</div>
                <p className={style.synopsis}>{post.Synopsis}</p>
              </div>
            </Link>
          )
        ))}
      </div>
    </div>
  );
}

export async function getStaticProps() {
  const res = await fetch('https://pastorscorner.a2hosted.com/app/api/articles.php');
  const json = await res.json();
  const articles = Array.isArray(json.data) ? json.data : [];

  const imageCache = await getImagesForArticles(articles);

  const posts = articles.map(article => {
    const resolved = resolvePhotoUrl(article.PhotoUrl);
    if (resolved) {
      return { ...article, PhotoUrl: resolved, PhotographerName: null, PhotographerUrl: null };
    }
    const cached = imageCache[article.Url];
    return {
      ...article,
      PhotoUrl: cached?.url || 'https://picsum.photos/800/400',
      PhotographerName: cached?.photographerName || null,
      PhotographerUrl: cached?.photographerUrl || null,
    };
  });

  return {
    props: { posts },
    revalidate: 3600,
  };
}

export default Index;
