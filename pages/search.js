import Link from 'next/link';
import style from '/components/home.module.css';
import { useRouter } from 'next/router';


function createMarkup(text) {
  return {__html: text };
}

export default function Search({ posts }) {
  const router = useRouter();
  const searchValue = router.query.query;

  return (
    <div>
        <div >
            {posts.map((post) => (
            <Link href={post.Url} key={post.Url}>
                <div className={style.link}>
                    <span>
                    <div className={style.contentType}>{post.ContentType}</div>
                    <div className={style.title} dangerouslySetInnerHTML={createMarkup(post.Title)}></div>
                    <div className={style.synopsis} dangerouslySetInnerHTML={createMarkup((() => {
                      const idx = post.MainText.toLowerCase().indexOf(searchValue.toLowerCase());
                      const start = Math.max(0, idx === -1 ? 0 : idx - 50);
                      return (start > 0 ? '...' : '') + post.MainText.substring(start, start + 200) + '...';
                    })())}>
                    </div>
                    </span>
                </div>
            </Link>
            ))}
        </div>
    </div>
  )}

// This function gets called at build time on server-side.
// It won't be called on client-side, so you can even do
// direct database queries. See the "Technical details" section.
export async function getServerSideProps(context) {
  const queryString = context.query.query?.trim();

  // early return for empty or too short queries
  if (!queryString || queryString.length < 3) {
    return { props: { posts: [] } };
  }

  try {
    // call your PHP search API
    const res = await fetch(
      `https://pastorscorner.a2hosted.com/app/api/search.php?query=${encodeURIComponent(queryString)}`
    );

    if (!res.ok) {
      console.error('Search API error:', res.status, await res.text());
      return { props: { posts: [] } };
    }

    const json = await res.json();

    // always return an array
    const posts = Array.isArray(json.data) ? json.data : [];

    return { props: { posts } };
  } catch (err) {
    console.error('Search fetch failed:', err);
    return { props: { posts: [] } };
  }
}
