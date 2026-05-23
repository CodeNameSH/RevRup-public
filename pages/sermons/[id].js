import Head from 'next/head';
import style from '/components/sermon.module.css';
import Link from 'next/link';

const SITE_URL = 'https://revrup.com';

export default function Sermon({ post }) {
  if (!post) return <div>Content not found</div>;

  const description = `Listen to "${post.Title}" by ${post.Author} on Rev Rup.`;

  const documents = getDocs(post.supplements || []);

  return (
    <>
      <Head>
        <title>{post.Title} | Rev Rup</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={post.Title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${SITE_URL}${post.Url}`} />
        <meta property="og:type" content="music.song" />
        <meta name="twitter:title" content={post.Title} />
        <meta name="twitter:description" content={description} />
      </Head>
      <div>
      <div key={post.Id} className={`${style.mainContent} ${style.player}`}>
        <audio id="audioPlayer" type="audio/mpeg" preload="auto" controls src={post.ContentUrl}></audio>
        <h1 className={style.title}>{post.Title}</h1>
        <p className={style.author}>{post.Author}</p>
        <style jsx>{`
          #audioPlayer {
            width: 100%;
            grid-area: audio;
          }
        `}</style>
      </div>

      <div>
        <br />
        <span className={style.bold}>{documents.length > 0 ? "Resources" : ""}</span>
        <br /><br />
        {documents}
      </div>
    </div>
    </>
  );
}

function getDocs(docs = []) {
  return docs.map((doc) => (
    <div key={doc.Id}>
      <div className={style.pdf}>
        <div className={style.pdfBar}>PDF</div>
        <div>
          <Link className={style.link} target="_blank" rel="noopener noreferrer" href={doc.Url}>
            <div>{doc.Title}</div>
          </Link>
        </div>
      </div>
      <br />
    </div>
  ));
}

export async function getStaticProps({ params }) {
  const url = params.id;

  try {
    const res = await fetch(
      `https://pastorscorner.a2hosted.com/app/api/sermon.php?url=${encodeURIComponent(url)}`
    );
    const json = await res.json();
    const post = json.ok && json.data ? json.data : null;

    return { props: { post }, revalidate: 120 };
  } catch (err) {
    return { props: { post: null }, revalidate: 60 };
  }
}

export async function getStaticPaths() {
  try {
    const res = await fetch('https://pastorscorner.a2hosted.com/app/api/sermons.php');
    const json = await res.json();
    const posts = Array.isArray(json.data) ? json.data : [];

    const paths = posts.map((post) => ({
      params: { id: post.Url.split('/').pop() },
    }));

    return { paths, fallback: 'blocking' };
  } catch (err) {
    return { paths: [], fallback: 'blocking' };
  }
}
