import Head from 'next/head';
import Link from 'next/link';
import style from '/components/teaching.module.css';


function Index({ posts }) {
    return (
      <div >
          <Head>
            <title>Teaching Materials | Rev Rup</title>
            <meta name="description" content="Christian teaching materials, PDFs and study resources for faith and scripture from Rev Rup." />
            <meta property="og:title" content="Teaching Materials | Rev Rup" />
            <meta property="og:description" content="Christian teaching materials, PDFs and study resources for faith and scripture from Rev Rup." />
            <meta property="og:url" content="https://revrup.com/teaching" />
            <meta name="twitter:title" content="Teaching Materials | Rev Rup" />
            <meta name="twitter:description" content="Christian teaching materials, PDFs and study resources for faith and scripture from Rev Rup." />
          </Head>
          <span className="indexPageTitle">Teaching Materials</span>
      <div className={style.grid} >
        {posts.map((post) => (
        <div key={post.Url} className={style.pdf}>
          <div className={style.pdfBar}>PDF</div>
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

// This function gets called at build time on server-side.
// It won't be called on client-side, so you can even do
// direct database queries. See the "Technical details" section.
export async function getStaticProps() {
  const res = await fetch(
    'https://pastorscorner.a2hosted.com/app/api/teachings.php'
  );

  const json = await res.json();
  const safeposts = Array.isArray(json.data) ? json.data : [];

  const posts = safeposts.map(post => {
    const url = post.Url || '';
    const fullUrl = url.startsWith('http') ? url : 'https://pastorscorner.a2hosted.com' + url;
    return {
      ...post,
      Url: fullUrl,
      Title: fullUrl.split("/").pop().split(".").shift()
    };
  });

  return {
    props: { posts },
    revalidate: 120 // optional ISR
  };
}
  

  export default Index
