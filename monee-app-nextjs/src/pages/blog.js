import { useRouter } from 'next/router';
import Link from 'next/link';
import Image from 'next/image';
import Head from 'next/head';
import Header from '@/components/Header';
import GuestPostNote, { guestPostContactPoint } from '@/components/GuestPostNote';
import { getAllBlogPosts } from '@/lib/blog';
import { getTranslations } from '@/lib/i18n';
import siteConfig from '@/lib/siteConfig';

const FEATURED_POST_COUNT = 8;

function omitUndefined(object) {
    return Object.fromEntries(
        Object.entries(object).filter(([, value]) => value !== undefined)
    );
}

function pickBlogListPost(post, index) {
    if (index >= FEATURED_POST_COUNT) {
        return {
            slug: post.slug,
            meta: omitUndefined({
                title: post.meta.title,
                date: post.meta.date,
            }),
        };
    }

    return {
        slug: post.slug,
        meta: omitUndefined({
            title: post.meta.title,
            excerpt: post.meta.excerpt || '',
            date: post.meta.date,
            updatedAt: post.meta.updatedAt,
            author: post.meta.author,
            authorImage: post.meta.authorImage,
            keywords: post.meta.keywords,
        }),
    };
}

export default function BlogPage({ posts, allTranslations }) {
    const router = useRouter();
    const { locale } = router;

    const blogTranslations = allTranslations?.blog || {};
    const title = blogTranslations?.title;
    const subtitle = blogTranslations?.subtitle;
    const readMore = blogTranslations?.read_more;
    const noPosts = blogTranslations?.no_posts;
    const olderPostsHeading = blogTranslations?.older_posts_heading || 'Older Posts';
    const postsArray = Array.isArray(posts) ? posts : [];
    const latestPosts = postsArray.slice(0, FEATURED_POST_COUNT);
    const olderPosts = postsArray.slice(FEATURED_POST_COUNT);
    
    // Get translated keywords and app name
    const translatedKeywords = blogTranslations?.keywords;
    const translatedAppName = allTranslations?.global?.app_name || siteConfig.app_name;

    const localeMap = {
        'en': 'en-US',
        'de': 'de-DE',
        'fr': 'fr-FR',
        'es': 'es-ES',
        'pt': 'pt-PT',
        'it': 'it-IT',
        'ru': 'ru-RU',
        'hi': 'hi-IN',
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString(localeMap[locale] || 'en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    // Generate structured data for SEO
    const generateStructuredData = () => {
        const baseUrl = siteConfig.site_url.replace(/\/+$/, '');
        const localizedPathPrefix = locale && locale !== 'en' ? `${locale}/` : '';
        const siteRootUrl = `${baseUrl}/${localizedPathPrefix}`;
        const blogPath = `${localizedPathPrefix}blog/`;
        const blogUrl = `${baseUrl}/${blogPath}`;
        const languageCode = localeMap[locale] || 'en-US';
        const resolveToAbsoluteUrl = (path) => {
            if (!path) return undefined;
            if (/^https?:\/\//i.test(path)) {
                return path;
            }
            return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
        };
        const publisher = {
            "@type": "Organization",
            name: translatedAppName,
            url: siteRootUrl,
            logo: {
                "@type": "ImageObject",
                url: resolveToAbsoluteUrl(siteConfig.app_icon || '/assets/appicon.webp'),
            },
        };
        const blogDescription = subtitle || siteConfig.app_description || `${translatedAppName} blog`;
        const structuredData = {
            "@context": "https://schema.org",
            "@type": "Blog",
            "@id": blogUrl,
            name: `${title || translatedAppName} | ${translatedAppName}`,
            description: blogDescription,
            url: blogUrl,
            inLanguage: languageCode,
            // Only the blog-level publisher carries the contact point; the per-post copies stay lean.
            publisher: omitUndefined({ ...publisher, contactPoint: guestPostContactPoint(blogTranslations) }),
            mainEntityOfPage: {
                "@type": "WebPage",
                "@id": blogUrl,
            },
            isPartOf: {
                "@type": "WebSite",
                "@id": siteRootUrl,
                name: translatedAppName,
                url: siteRootUrl,
            },
            image: resolveToAbsoluteUrl(siteConfig.cover_image || siteConfig.app_icon || '/assets/appicon.webp'),
        };

        if (postsArray.length > 0) {
            structuredData.blogPost = postsArray.map((post) => {
                const postUrl = `${baseUrl}/${localizedPathPrefix}blog/${post.slug}/`;
                const postDescription = post.meta.excerpt || blogDescription;
                const authorName = post.meta.author || translatedAppName;
                const postData = {
                    "@type": "BlogPosting",
                    "@id": postUrl,
                    headline: post.meta.title,
                    description: postDescription,
                    url: postUrl,
                    inLanguage: languageCode,
                    datePublished: new Date(post.meta.date).toISOString(),
                    dateModified: new Date(post.meta.updatedAt || post.meta.date).toISOString(),
                    mainEntityOfPage: {
                        "@type": "WebPage",
                        "@id": postUrl,
                    },
                    publisher,
                    author: {
                        "@type": "Person",
                        name: authorName,
                    },
                };

                if (post.meta.keywords) {
                    postData.keywords = post.meta.keywords;
                }

                if (post.meta.authorImage) {
                    postData.author.image = resolveToAbsoluteUrl(post.meta.authorImage);
                }

                return postData;
            });
        }

        return JSON.stringify(structuredData);
    };

    return (
        <>            
            <Head>
                <title>{`${title} | ${translatedAppName}`}</title>
                <meta name="description" content={subtitle} />                
                <meta
                    name="keywords"
                    content={`${translatedAppName}, ${translatedKeywords}`}
                />
                <meta name="author" content={translatedAppName} />
                <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
                <link rel="shortcut icon" href="/assets/appicon.webp" />

                {/* Essential meta tags for the browser tab */}
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <meta charSet="utf-8" />
                <meta httpEquiv="Content-Language" content={locale} />                
                
                {/* Open Graph for social media */}
                <meta property="og:title" content={`${title} | ${translatedAppName}`} />
                <meta property="og:description" content={subtitle} />
                <meta property="og:image" content="https://monee-app.com/assets/appicon.webp" />
                <meta property="og:image:width" content="1200" />
                <meta property="og:image:height" content="630" />
                <meta property="og:image:alt" content={`${translatedAppName} Blog`} />
                <meta property="og:url" content={`https://monee-app.com/${locale !== 'en' ? locale + '/' : ''}blog/`} />
                <meta property="og:type" content="website" />
                <meta property="og:site_name" content={translatedAppName} />
                <meta
                    property="og:locale"
                    content={{ en: 'en_US', de: 'de_DE', fr: 'fr_FR', es: 'es_ES', pt: 'pt_PT', it: 'it_IT', ru: 'ru_RU', hi: 'hi_IN' }[locale] || 'en_US'}
                />                

                {/* Twitter Cards */}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={`${title} | ${translatedAppName}`} />
                <meta name="twitter:description" content={subtitle} />
                <meta name="twitter:image" content="https://monee-app.com/assets/appicon.webp" />
                <meta name="twitter:image:alt" content={`${translatedAppName} Blog`} />

                {/* Canonical URL */}
                <link rel="canonical" href={`https://monee-app.com/${locale !== 'en' ? locale + '/' : ''}blog/`} />

                {/* Language alternates */}
                <link rel="alternate" hreflang="en" href="https://monee-app.com/blog/" />
                <link rel="alternate" hreflang="de" href="https://monee-app.com/de/blog/" />
                <link rel="alternate" hreflang="fr" href="https://monee-app.com/fr/blog/" />
                <link rel="alternate" hreflang="es" href="https://monee-app.com/es/blog/" />
                <link rel="alternate" hreflang="pt" href="https://monee-app.com/pt/blog/" />
                <link rel="alternate" hreflang="it" href="https://monee-app.com/it/blog/" />
                <link rel="alternate" hreflang="ru" href="https://monee-app.com/ru/blog/" />
                <link rel="alternate" hreflang="hi" href="https://monee-app.com/hi/blog/" />
                <link rel="alternate" hreflang="x-default" href="https://monee-app.com/blog/" />

                {/* Override base.scss styles for blog read more button */}
                <style dangerouslySetInnerHTML={{
                    __html: `
                        .blog-read-more,
                        .blog-read-more:link,
                        .blog-read-more:hover,
                        .blog-read-more:visited,
                        .blog-read-more:active,
                        .blog-read-more:focus {
                            color: #ffffff !important;
                            text-decoration: none !important;
                            background-color: #14b8a6 !important;
                            border: 2px solid transparent !important;
                            box-sizing: border-box !important;
                        }
                        .blog-read-more:hover {
                            background-color: #0d9488 !important;
                            color: #ffffff !important;
                        }
                        .blog-read-more span,
                        .blog-read-more svg {
                            color: #ffffff !important;
                        }
                    `
                }} />

                {/* Structured Data */}
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: generateStructuredData() }} />
            </Head>

            {/* Full-width colored header section with navigation */}
            <div className="blog-listing-header-section-fullwidth">
                <div className="container subPageContainer">
                    <Header translations={allTranslations} />
                    <div className="blog-container">
                        <div className="blog-header">
                            <h1>{title}</h1>
                            <p>{subtitle}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container subPageContainer">
                <main className="page" role="main">
                    <div className="blog-container">
                        {/* Blog Posts Grid */}
                        {postsArray.length > 0 ? (
                            <>
                                <section className="blog-grid" aria-label="Blog Posts">
                                    {latestPosts.map((post) => (
                                        <article
                                            key={post.slug}
                                            className="blog-card flex flex-col h-full">
                                        <div className="blog-card-content flex flex-col h-full flex-1">
                                            {/* Author and Date - moved to top with bigger image */}
                                            <div className="blog-card-header flex-shrink-0">
                                                <div className="blog-card-author">
                                                    <Image
                                                        src={post.meta.authorImage || '/assets/Stephan_Lerner.jpg'}
                                                        alt={post.meta.author ? `Author ${post.meta.author}` : 'Author'}
                                                        width={56}
                                                        height={56}
                                                        className="blog-card-author-avatar rounded-full object-cover object-top border-2 border-teal-400/20"
                                                    />
                                                    <div className="blog-card-author-info">
                                                        {post.meta.author && (
                                                            <p
                                                                className="blog-card-author-name">
                                                                <span>{post.meta.author}</span>
                                                            </p>
                                                        )}
                                                        <p className="blog-card-date">
                                                            <time dateTime={post.meta.date}>
                                                                {formatDate(post.meta.date)}
                                                            </time>
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Title with more spacing */}
                                            <div className="blog-card-title-section flex-shrink-0">
                                                <h2 className="blog-card-title">
                                                    <Link href={`/blog/${post.slug}`} prefetch={false}>
                                                        {post.meta.title}
                                                    </Link>
                                                </h2>
                                            </div>

                                            {/* Excerpt */}
                                            {post.meta.excerpt && (
                                                <div className="blog-card-excerpt-section flex-grow flex flex-col">
                                                    <p className="blog-card-excerpt">
                                                        {post.meta.excerpt}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Read More Link */}
                                            <div className="blog-card-footer flex-shrink-0 mt-auto pt-4">
                                                <Link
                                                    href={`/blog/${post.slug}`}
                                                    prefetch={false}
                                                    className="blog-read-more bg-teal-500 hover:bg-teal-600 text-white no-underline inline-flex items-center justify-center px-8 py-4 rounded-full font-bold text-lg min-w-[160px] gap-3 transition-all duration-300 ease-out shadow-lg shadow-teal-500/30 hover:shadow-xl hover:shadow-teal-500/40 uppercase tracking-wide border-2 border-transparent hover:-translate-y-0.5 hover:scale-105"
                                                    aria-label={`Read more about ${post.meta.title}`}
                                                    style={{
                                                        color: '#ffffff',
                                                        backgroundColor: '#14b8a6',
                                                        textDecoration: 'none',
                                                        alignItems: 'center',
                                                        display: 'inline-flex'
                                                    }}>
                                                    <span style={{ 
                                                        color: '#ffffff',
                                                        lineHeight: '1.2'
                                                    }}>{readMore}</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                                </section>
                                <GuestPostNote blogTranslations={blogTranslations} className="guest-post-note--listing" />
                                {olderPosts.length > 0 && (
                                    <section className="older-posts-section" aria-label={olderPostsHeading}>
                                        <h2 className="older-posts-heading">{olderPostsHeading}</h2>
                                        <ul className="older-posts-list">
                                            {olderPosts.map((post) => (
                                                <li key={post.slug} className="older-posts-item">
                                                    <Link href={'/blog/' + post.slug} prefetch={false} className="older-posts-link">
                                                        <span className="older-posts-title">{post.meta.title}</span>
                                                        <time dateTime={post.meta.date} className="older-posts-date">
                                                            {formatDate(post.meta.date)}
                                                        </time>
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </section>
                                )}
                            </>
                        ) : (
                            /* Empty State */
                            <section className="blog-empty-state" aria-label="No blog posts available">
                                <h2 className="text-4xl font-semibold mb-4 text-gray-800">
                                    {noPosts}
                                </h2>
                                <p className="text-gray-600 text-xl">
                                    Check back soon for new articles and updates!
                                </p>
                            </section>
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}

export async function getStaticProps({ locale }) {
    // Get all blog posts for the current locale
    const posts = getAllBlogPosts(locale || 'en', { includeContent: false }).map(pickBlogListPost);

    // Get translations
    const translations = await getTranslations(locale || 'en');
    const allTranslations = {
        blog: translations?.blog || {},
        global: {
            app_name: translations?.global?.app_name || siteConfig.app_name,
        },
    };

    return {
        props: {
            posts: posts || [],
            allTranslations,
            globalTranslations: allTranslations,
        },
    };
}
