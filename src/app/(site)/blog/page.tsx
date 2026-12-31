import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllBlogPosts, type BlogPost } from "@/lib/blog";
import { SITE_LOGO_URL, SITE_URL } from "@/lib/constants";

const title = "Blog de camisetas de fútbol | DosCamis";
const description =
  "Guías de tallas, novedades de la Serie A y del Mundial 2026, comparativas y consejos para elegir tu camiseta de fútbol.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/blog`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

const categoryLabels: Record<BlogPost["category"], string> = {
  guide: "Guías",
  news: "Novedades",
  team: "Equipos",
  comparison: "Comparativas",
  seasonal: "Temporada",
};

const categoryColors: Record<BlogPost["category"], string> = {
  guide: "bg-blue-100 text-blue-800",
  news: "bg-red-100 text-red-800",
  team: "bg-green-100 text-green-800",
  comparison: "bg-purple-100 text-purple-800",
  seasonal: "bg-orange-100 text-orange-800",
};

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("es-ES", {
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
    inLanguage: "es-ES",
    name: "Blog de DosCamis",
    description: "Guías, novedades y consejos sobre camisetas de fútbol",
    url: `${SITE_URL}/blog`,
    publisher: {
      "@type": "Organization",
      name: "DosCamis",
      logo: {
        "@type": "ImageObject",
        url: SITE_LOGO_URL,
      },
    },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      inLanguage: "es-ES",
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
              Guías y novedades sobre camisetas de fútbol
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate">
              Consulta las guías de tallas, descubre las novedades de la Serie A y compara modelos para elegir tu próxima camiseta.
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
                      <span>{featuredPost.readingTime} min de lectura</span>
                    </div>
                  </div>
                </div>
              </Link>
            </section>
          )}

          {/* Other Posts Grid */}
          <section>
            <h2 className="mb-8 font-display text-2xl font-bold text-ink">
              Más artículos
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
                        {post.readingTime} min de lectura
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
              ¿Ya sabes qué camiseta quieres?
            </h2>
            <p className="mx-auto mb-6 max-w-xl text-gray-300">
              Explora nuestra colección de más de 1000 camisetas de fútbol.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center bg-coral px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-coral-dark"
            >
              Ir a la tienda
            </Link>
          </section>
        </div>
      </main>
    </>
  );
}
