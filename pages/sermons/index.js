import Head from 'next/head';
import Link from 'next/link';
import style from '/components/sermons.module.css';
//import executeQuery from '/lib/db';


function Index({ posts }) {
  // ensure posts is always an array
  const safePosts = Array.isArray(posts) ? posts : [];

  return (
    <div>
      <Head>
        <title>Sermons | Rev Rup</title>
        <meta name="description" content="Listen to sermons and audio teachings on scripture and Christian living from Rev Rup." />
        <meta property="og:title" content="Sermons | Rev Rup" />
        <meta property="og:description" content="Listen to sermons and audio teachings on scripture and Christian living from Rev Rup." />
        <meta property="og:url" content="https://revrup.com/sermons" />
        <meta name="twitter:title" content="Sermons | Rev Rup" />
        <meta name="twitter:description" content="Listen to sermons and audio teachings on scripture and Christian living from Rev Rup." />
      </Head>
      <span className="indexPageTitle">Sermons</span>
      <div className={style.grid}>
        {safePosts.map((post) => {
          const key = post.Url || post.Title || post.Id; // fallback key
          return (
            <div key={key} className={style.wd}>
              <div className={style.wdBar}>audio</div>
              <Link href={post.Url || '#'} className={style.link}>
                <div className={style.title}>{post.Title}</div>
                <div className={style.author}>{post.Author}</div>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// This function gets called at build time on server-side.
// It won't be called on client-side, so you can even do
// direct database queries. See the "Technical details" section.
export async function getStaticProps() {
    const res = await fetch(
    'https://pastorscorner.a2hosted.com/app/api/sermons.php'
  );

  const json = await res.json();
  const posts = Array.isArray(json.data) ? json.data : [];

  return {
    props: { posts },
    revalidate: 120,
  };
  }
  
  export default Index
