import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import style from '/components/home.module.css';
import createMarkup from '/components/test.js';
import React from 'react';
import { getImagesForArticles, resolvePhotoUrl } from '/lib/images';


const INITIAL = 52;
const LOAD_MORE = 51;

function Index({ posts }) {
  const [myPosts, addPosts] = React.useState(posts.slice(0, INITIAL));
  const [isVisible, setVisibility] = React.useState(posts.length > INITIAL);

  function handleClick() {
    const next = posts.slice(myPosts.length, myPosts.length + LOAD_MORE);
    addPosts(myPosts.concat(next));
    if (myPosts.length + next.length >= posts.length) {
      setVisibility(false);
    }
  }

  return (
    <>
    <Head>
      <title>Rev Rup — Christian Articles, Sermons &amp; More</title>
      <meta name="description" content="Rev Rup — Articles, sermons, prayers and teaching materials for Christian faith and growth." />
      <meta property="og:title" content="Rev Rup — Christian Articles, Sermons &amp; More" />
      <meta property="og:url" content="https://revrup.com" />
    </Head>
    <div className={style.grid}>
      { myPosts.map((post, i) => (
        i === 0 ?
      <div key={post.Url} className={style.inner}>

      <Link href={post.Url} className={style.firstItem}>
          <div
            className={style.image1}
            title={post.PhotographerName ? `Photo by ${post.PhotographerName} on Unsplash` : undefined}
          >
            <Image src={post.PhotoUrl} width={800} height={400} style={{ width: '100%', height: '400px', objectFit: 'cover' }} alt={post.Title || ''} />
          </div>
          <div className={style.title1} dangerouslySetInnerHTML={createMarkup(post.Title)}>
          </div>
          <div className={style.author1}> {post.Author}</div>
          <p className={style.synopsis1} dangerouslySetInnerHTML={createMarkup(post.Synopsis)} >
          </p>
      </Link> 
      </div>
      : 
      <Link href={post.Url} key={post.Url} >
          <div
            className={style.test}
            title={post.PhotographerName ? `Photo by ${post.PhotographerName} on Unsplash` : undefined}
          >
            <span className={style.link}>
            <Image src={post.PhotoUrl} width={450} height={225} style={{ width: '100%', height: '200px', objectFit: 'cover' }} alt={post.Title || ''} />
              <div className={style.title} dangerouslySetInnerHTML={createMarkup(post.Title)}> 
              </div>
              <div className={style.author}> {post.Author}</div>
              <p className={style.synopsis} dangerouslySetInnerHTML={createMarkup(post.Synopsis)}> 
              </p>
            </span>
          </div>
      </Link>
      ))}
           {isVisible ?(
              <button id="more" className={style.more} onClick={handleClick}>More</button>
           ) : (
              <span></span>
           )}
    </div>
    </>
  )
}

export async function getStaticProps() {
  const res = await fetch(
    'https://pastorscorner.a2hosted.com/app/api/articles.php'
  );

  const json = await res.json();
  const safeposts = Array.isArray(json.data) ? json.data : [];

  const imageCache = await getImagesForArticles(safeposts);

  const posts = safeposts.map(post => {
    const resolved = resolvePhotoUrl(post.PhotoUrl);
    if (resolved) {
      return { ...post, PhotoUrl: resolved, PhotographerName: null, PhotographerUrl: null };
    }
    const cached = imageCache[post.Url];
    return {
      ...post,
      PhotoUrl: cached?.url || 'https://picsum.photos/800/400',
      PhotographerName: cached?.photographerName || null,
      PhotographerUrl: cached?.photographerUrl || null,
    };
  });

  // random swap safely
  if (posts.length > 1) {
    const min = 1;
    const max = posts.length - 1;
    const rand = Math.floor(Math.random() * (max - min + 1) + min);
    [posts[0], posts[rand]] = [posts[rand], posts[0]];
  }

  return {
    props: { posts },
    revalidate: 86400
  };
}

export default Index