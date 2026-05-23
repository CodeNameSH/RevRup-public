import Head from 'next/head';
import '../styles/global.css'
import Layout from '../components/layout';
import { Analytics } from '@vercel/analytics/next';

export default function App({ Component, pageProps }) {
    return (
        <>
            <Head>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <meta name="description" content="Rev Rup — Articles, sermons, prayers and teaching materials for Christian faith and growth." />
                <meta property="og:site_name" content="Rev Rup" />
                <meta property="og:type" content="website" />
                <meta name="twitter:card" content="summary_large_image" />
                <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
            </Head>
            <Layout><Component {...pageProps} /></Layout>
            <Analytics />
        </>
    );
}
