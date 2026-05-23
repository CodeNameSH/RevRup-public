import Head from 'next/head';
import style from '/components/faq.module.css'
import {useState} from 'react';
import createMarkup from '../../components/test';


// posts will be populated at build time by getStaticProps()
function Index({ posts}) {
    let categories = new Array();
    var t = new Array();
    posts.map(post =>
        categories.push(post.Category)
    );

    categories.sort();

    let uniqueCategories = [...new Set(categories)];
    
    const [isExpanded, setIsExpanded] = useState(false);

    function toggleFaq(){
        setIsExpanded(!isExpanded);    
    }

    for(var i = 0; i < uniqueCategories.length; i++){
        {t.push(<div key={uniqueCategories[i]} className={style.faqCategory}>{uniqueCategories[i]}
                    
                </div>
                )
            t.push(posts.filter(post => post.Category === uniqueCategories[i]).map(k =>
            
            <details key={k.Id}>
              <summary id={k.Title} className={style.title} dangerouslySetInnerHTML={createMarkup(k.Title)}></summary> 
              <summary dangerouslySetInnerHTML={createMarkup(k.MainText)}></summary>
            </details>))}
    }
    
    return (
        <div className={style.main}>
            <Head>
              <title>Frankly Answered Questions | Rev Rup</title>
              <meta name="description" content="Frankly answered questions on Christian faith, scripture, and everyday life from Rev Rup." />
              <meta property="og:title" content="Frankly Answered Questions | Rev Rup" />
              <meta property="og:description" content="Frankly answered questions on Christian faith, scripture, and everyday life from Rev Rup." />
              <meta property="og:url" content="https://revrup.com/faqs" />
              <meta name="twitter:title" content="Frankly Answered Questions | Rev Rup" />
              <meta name="twitter:description" content="Frankly answered questions on Christian faith, scripture, and everyday life from Rev Rup." />
            </Head>
            <p className="pageTitle">Frankly Answered Questions</p>
            {t}
        </div>
)}



// This function gets called at build time on server-side.
// It won't be called on client-side, so you can even do
// direct database queries. See the "Technical details" section.
export async function getStaticProps() {
  const res = await fetch(
    'https://pastorscorner.a2hosted.com/app/api/faqs.php'
  );

  const json = await res.json();
  const posts = Array.isArray(json.data) ? json.data : [];
  
  return {
    props: {
      posts
    },
  }
}

export default Index
