import Head from 'next/head';
import style from '/components/page.module.css';
import Image from 'next/image';
import { resolvePhotoUrl, getCachedImage } from '/lib/images';

const SITE_URL = 'https://revrup.com';

function Article({ post }) {
  if (!post) return null;

  const description = (post.Synopsis || post.MainText || '')
    .replace(/<[^>]+>/g, '')
    .slice(0, 160)
    .trim();

  return (
    <>
      <Head>
        <title>{post.Title} | Rev Rup</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={post.Title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${SITE_URL}${post.Url}`} />
        <meta property="og:type" content="article" />
        {post.PhotoUrl && <meta property="og:image" content={post.PhotoUrl} />}
        <meta name="twitter:title" content={post.Title} />
        <meta name="twitter:description" content={description} />
        {post.PhotoUrl && <meta name="twitter:image" content={post.PhotoUrl} />}
      </Head>
    <div className={style.mainContent}>
      <h1 className={style.title} dangerouslySetInnerHTML={createMarkup(post.Title || '')} />
      <div className={style.image}>
        <Image src={post.PhotoUrl} width={800} height={400} style={{ maxWidth: '100%', height: 'auto' }} alt={post.Title || ''} />
        {post.PhotographerName && (
          <p className={style.photoCredit}>
            Photo by{' '}
            <a href={post.PhotographerUrl} target="_blank" rel="noopener noreferrer">
              {post.PhotographerName}
            </a>
            {' '}on Unsplash
          </p>
        )}
      </div>
      <p className={style.author}>{post.Author}</p>
      <div className={style.text} dangerouslySetInnerHTML={createMarkup(post.MainText || '')} />
    </div>
    </>
  );
}

function createMarkup(text) {
  return { __html: text };
}

export async function getStaticProps({ params }) {
  if (!params?.id) return { notFound: true };

  try {
    const res = await fetch(
      `https://pastorscorner.a2hosted.com/app/api/article.php?url=${encodeURIComponent(params.id)}`
    );
    const json = await res.json();
    const post = json.ok && json.data ? { ...json.data } : null;

    if (post) {
      const resolved = resolvePhotoUrl(post.PhotoUrl);
      if (resolved) {
        post.PhotoUrl = resolved;
        post.PhotographerName = null;
        post.PhotographerUrl = null;
      } else {
        const cached = getCachedImage(`/articles/${params.id}`);
        if (cached) {
          post.PhotoUrl = cached.url;
          post.PhotographerName = cached.photographerName;
          post.PhotographerUrl = cached.photographerUrl;
        } else {
          post.PhotoUrl = 'https://picsum.photos/800/400';
          post.PhotographerName = null;
          post.PhotographerUrl = null;
        }
      }
    }

    return { props: { post }, revalidate: 120 };
  } catch (err) {
    return { props: { post: null }, revalidate: 60 };
  }
}

export async function getStaticPaths() {
  return {
    fallback: 'blocking',
    paths: [{ params: { id: '/articles/The-Second-Coming-Any-Certainty' } }],
  };
}

export default Article;
