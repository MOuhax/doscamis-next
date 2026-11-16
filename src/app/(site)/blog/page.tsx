import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllBlogPosts, type BlogPost } from "@/lib/blog";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Blog | Guide e News Maglie Calcio | 2TSKits",
  description:
    "Guide complete, news e consigli sulle maglie da calcio. Scopri le ultime novità Serie A, Mondiali 2026, confronti e guide all'acquisto.",
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: "Blog | Guide e News Maglie Calcio | 2TSKits",
    description:
      "Tutto quello che devi sapere sulle maglie da calcio: guide, news, confronti e consigli.",
    url: `${SITE_URL}/blog`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
};

const categoryLabels: Record<BlogPost["category"], string> = {
  guide: "Guide",
  news: "News",
  team: "Squadre",
  comparison: "Confronti",
  seasonal: "Stagione",
};

const categoryColors: Record<BlogPost["category"], string> = {
  guide: "bg-blue-100 text-blue-800",
  news: "bg-red-100 text-red-800",
  team: "bg-green-100 text-green-800",
  comparison: "bg-purple-100 text-purple-800",
  seasonal: "bg-orange-100 text-orange-800",
};

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function BlogPage() {
  const posts = getAllBlogPosts();
  const featuredPost = posts[0];
  const otherPosts = posts.slice(1);

  const blogListSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "2TSKits Blog",
    description: "Guide, news e consigli sulle maglie da calcio",
    url: `${SITE_URL}/blog`,
    publisher: {
      "@type": "Organization",
      name: "2TSKits",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/2tskits-logo.avif`,
      },
    },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      url: `${SITE_URL}/blog/${post.slug}`,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogListSchema) }}
      />

      <main className="bg-white py-12 lg:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
          {/* Header */}
          <header className="mb-12 text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-coral">
              Blog
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Guide e News Maglie Calcio
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate">
              Tutto quello che devi sapere sulle maglie da calcio: guide alle taglie,
              novità Serie A, confronti e consigli per l'acquisto.
            </p>
          </header>

          {/* Featured Post */}
          {featuredPost && (
            <section className="mb-16">
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="group block overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="relative aspect-[16/10] overflow-hidden bg-gray-100 lg:aspect-auto lg:min-h-[400px]">
                    <Image
                      src={featuredPost.image}
                      alt={featuredPost.imageAlt}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>
                  <div className="flex flex-col justify-center p-6 lg:p-10">
                    <div className="mb-4 flex items-center gap-3">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          categoryColors[featuredPost.category]
                        }`}
                      >
                        {categoryLabels[featuredPost.category]}
                      </span>
                      <span className="text-sm text-slate">
                        {formatDate(featuredPost.publishedAt)}
                      </span>
                    </div>
                    <h2 className="mb-3 font-display text-2xl font-bold text-ink transition-colors group-hover:text-coral sm:text-3xl">
                      {featuredPost.title}
                    </h2>
                    <p className="mb-4 text-slate">{featuredPost.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{featuredPost.readingTime} min di lettura</span>
                    </div>
                  </div>
                </div>
              </Link>
            </section>
          )}

          {/* Other Posts Grid */}
          <section>
            <h2 className="mb-8 font-display text-2xl font-bold text-ink">
              Altri Articoli
            </h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {otherPosts.map((post) => (
                <article key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group block h-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                      <Image
                        src={post.image}
                        alt={post.imageAlt}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    </div>
                    <div className="p-5">
                      <div className="mb-3 flex items-center gap-2">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            categoryColors[post.category]
                          }`}
                        >
                          {categoryLabels[post.category]}
                        </span>
                        <span className="text-xs text-slate">
                          {formatDate(post.publishedAt)}
                        </span>
                      </div>
                      <h3 className="mb-2 font-display text-lg font-bold text-ink transition-colors group-hover:text-coral">
                        {post.title}
                      </h3>
                      <p className="mb-3 line-clamp-2 text-sm text-slate">
                        {post.description}
                      </p>
                      <span className="text-xs text-gray-500">
                        {post.readingTime} min di lettura
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </section>

          {/* CTA Section */}
          <section className="mt-16 rounded-lg bg-gradient-to-r from-charcoal to-ink p-8 text-center text-white sm:p-12">
            <h2 className="mb-4 font-display text-2xl font-bold sm:text-3xl">
              Pronto a Trovare la Tua Maglia?
            </h2>
            <p className="mx-auto mb-6 max-w-xl text-gray-300">
              Sfoglia la nostra collezione di oltre 1000 maglie da calcio.
              Spedizione gratuita in Italia.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center bg-coral px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-coral-dark"
            >
              Vai allo Shop
            </Link>
          </section>
        </div>
      </main>
    </>
  );
}
