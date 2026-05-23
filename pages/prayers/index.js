import Head from 'next/head';
import Link from 'next/link';
import style from '/components/prayers.module.css';

function Index({ posts }) {
    return (
      <div >
          <Head>
            <title>Prayers | Rev Rup</title>
            <meta name="description" content="Prayers and devotional content for Christian faith and daily living from Rev Rup." />
            <meta property="og:title" content="Prayers | Rev Rup" />
            <meta property="og:description" content="Prayers and devotional content for Christian faith and daily living from Rev Rup." />
            <meta property="og:url" content="https://revrup.com/prayers" />
            <meta name="twitter:title" content="Prayers | Rev Rup" />
            <meta name="twitter:description" content="Prayers and devotional content for Christian faith and daily living from Rev Rup." />
          </Head>
          <span className="indexPageTitle">Prayers</span>
      <div className={style.grid} >
        {posts.map((post) => (
        <div key={post.Url} className={style.wd}>
          <div className={style.wdBar}>W</div>
        <Link href={post.Url}>
            <div >
              <span className={style.link}>
                <div className={style.author}> {post.Title}</div>
              </span>
            </div>
        </Link>
        </div>
        ))}
         
      </div>
      </div>
    )}


export async function getStaticProps() {
  const res = await fetch(
    'https://pastorscorner.a2hosted.com/app/api/prayers.php'
  );

  const json = await res.json();
  const safeposts = Array.isArray(json.data) ? json.data : [];

  const posts = safeposts.map(post => {
    const url = post.Url || '';
    const fullUrl = url.startsWith('http')
      ? url
      : 'https://pastorscorner.a2hosted.com' + url;

    return {
      ...post,
      Url: fullUrl,
      Title: fullUrl.split('/').pop().split('.').shift()
    };
  });

  return {
    props: { posts },
    revalidate: 120
  };
}

  

  export default Index
