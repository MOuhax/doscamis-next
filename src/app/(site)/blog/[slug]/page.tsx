import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  getBlogPost,
  getAllBlogPosts,
  getRelatedPosts,
  generateBlogSchema,
  type BlogPost,
} from "@/lib/blog";
import { SITE_URL } from "@/lib/constants";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    return {
      title: "Articolo non trovato | 2TSKits",
    };
  }

  return {
    title: `${post.title} | 2TSKits Blog`,
    description: post.description,
    alternates: {
      canonical: `${SITE_URL}/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: `${SITE_URL}/blog/${post.slug}`,
      siteName: "2TSKits",
      type: "article",
      locale: "it_IT",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: ["2TSKits"],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
    },
  };
}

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

function TableOfContents({ content }: { content: string }) {
  const headings = content.match(/^## .+$/gm) || [];

  if (headings.length < 3) return null;

  return (
    <nav className="mb-8 rounded-lg border border-gray-200 bg-gray-50 p-6">
      <h2 className="mb-4 font-display text-lg font-bold text-ink">
        In questo articolo
      </h2>
      <ul className="space-y-2">
        {headings.map((heading, index) => {
          const text = heading.replace(/^## /, "");
          const id = text
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, "")
            .replace(/\s+/g, "-");
          return (
            <li key={index}>
              <a
                href={`#${id}`}
                className="text-sm text-slate transition-colors hover:text-coral"
              >
                {text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function processMarkdown(text: string): string {
  // Handle bold text
  let processed = text.replace(
    /\*\*(.+?)\*\*/g,
    '<strong class="font-semibold text-ink">$1</strong>'
  );
  // Handle links [text](url)
  processed = processed.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" class="text-coral underline hover:text-coral-dark">$1</a>'
  );
  return processed;
}

function BlogContent({ content }: { content: string }) {
  // Simple markdown-like rendering
  const paragraphs = content.split("\n\n");

  return (
    <div className="prose prose-lg max-w-none">
      {paragraphs.map((paragraph, index) => {
        // Handle headings
        if (paragraph.startsWith("## ")) {
          const text = paragraph.replace(/^## /, "");
          const id = text
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, "")
            .replace(/\s+/g, "-");
          return (
            <h2
              key={index}
              id={id}
              className="mb-4 mt-8 scroll-mt-24 font-display text-2xl font-bold text-ink"
            >
              {text}
            </h2>
          );
        }

        if (paragraph.startsWith("### ")) {
          const text = paragraph.replace(/^### /, "");
          return (
            <h3
              key={index}
              className="mb-3 mt-6 font-display text-xl font-semibold text-ink"
            >
              {text}
            </h3>
          );
        }

        // Handle lists
        if (paragraph.includes("\n- ")) {
          const items = paragraph.split("\n- ").filter(Boolean);
          return (
            <ul key={index} className="mb-4 list-disc space-y-2 pl-6">
              {items.map((item, i) => (
                <li
                  key={i}
                  className="text-slate"
                  dangerouslySetInnerHTML={{
                    __html: processMarkdown(item.replace(/^- /, "")),
                  }}
                />
              ))}
            </ul>
          );
        }

        // Handle tables
        if (paragraph.includes("|") && paragraph.includes("---")) {
          const lines = paragraph.split("\n").filter((line) => line.trim());
          const headers = lines[0]
            .split("|")
            .filter((cell) => cell.trim())
            .map((cell) => cell.trim());
          const rows = lines.slice(2).map((line) =>
            line
              .split("|")
              .filter((cell) => cell.trim())
              .map((cell) => cell.trim())
          );

          return (
            <div key={index} className="mb-6 overflow-x-auto">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    {headers.map((header, i) => (
                      <th
                        key={i}
                        className="px-4 py-3 text-left font-semibold text-ink"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      {row.map((cell, j) => (
                        <td key={j} className="px-4 py-3 text-slate">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        // Process markdown for regular paragraph
        const processedParagraph = processMarkdown(paragraph);

        // Regular paragraph
        return (
          <p
            key={index}
            className="mb-4 text-slate"
            dangerouslySetInnerHTML={{ __html: processedParagraph }}
          />
        );
      })}
    </div>
  );
}

function RelatedPosts({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="mt-12 border-t border-gray-200 pt-12">
      <h2 className="mb-6 font-display text-2xl font-bold text-ink">
        Articoli Correlati
      </h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group block rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <span
              className={`mb-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                categoryColors[post.category]
              }`}
            >
              {categoryLabels[post.category]}
            </span>
            <h3 className="mb-2 font-display text-lg font-bold text-ink transition-colors group-hover:text-coral">
              {post.title}
            </h3>
            <p className="line-clamp-2 text-sm text-slate">{post.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedPosts(post.slug, 3);
  const articleSchema = generateBlogSchema(post);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <article className="bg-white py-12 lg:py-20">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-8">
          {/* Breadcrumb */}
          <nav className="mb-8" aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-sm text-slate">
              <li>
                <Link href="/" className="hover:text-coral">
                  Home
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link href="/blog" className="hover:text-coral">
                  Blog
                </Link>
              </li>
              <li>/</li>
              <li className="text-ink">{post.title}</li>
            </ol>
          </nav>

          {/* Header */}
          <header className="mb-8">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                  categoryColors[post.category]
                }`}
              >
                {categoryLabels[post.category]}
              </span>
              <time className="text-sm text-slate" dateTime={post.publishedAt}>
                {formatDate(post.publishedAt)}
              </time>
              <span className="text-sm text-slate">
                · {post.readingTime} min di lettura
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 text-lg text-slate">{post.description}</p>
          </header>

          {/* Featured Image */}
          <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-lg bg-gray-100">
            <Image
              src={post.image}
              alt={post.imageAlt}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 100vw, 896px"
            />
          </div>

          {/* Table of Contents */}
          <TableOfContents content={post.content} />

          {/* Content */}
          <BlogContent content={post.content} />

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-gray-100 px-3 py-1 text-sm text-slate"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* CTA */}
          <div className="mt-12 rounded-lg bg-gradient-to-r from-charcoal to-ink p-8 text-center text-white">
            <h2 className="mb-3 font-display text-2xl font-bold">
              Trova la Tua Maglia Perfetta
            </h2>
            <p className="mb-6 text-gray-300">
              Oltre 1000 maglie da calcio disponibili. Spedizione gratuita in Italia.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center bg-coral px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-coral-dark"
            >
              Vai allo Shop
            </Link>
          </div>

          {/* Related Posts */}
          <RelatedPosts posts={relatedPosts} />
        </div>
      </article>
    </>
  );
}
