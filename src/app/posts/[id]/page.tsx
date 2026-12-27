import { getAllPosts, getPostById } from "@/lib/posts";
import { notFound, permanentRedirect } from "next/navigation";
import { Link } from "next-view-transitions";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import PostInteraction from "./PostInteraction";
import TableOfContents from "@/components/TableOfContents";
import SearchHighlight from "@/components/SearchHighlight";
import type { Metadata } from "next";
import { Suspense } from "react";
import "../folio.css";

// Posts are shipped as static pages so an unavailable D1 record cannot make an
// already-published article return a 404 at runtime.
export const dynamic = "force-static";
// Legacy ID aliases redirect to the current slug; new content is part of the
// immutable published snapshot.
export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ id: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) return { title: "文章不存在 | Keronshans" };
  const description = post.excerpt || `${post.title}，Keronshans 的公开笔记。`;
  const canonical = `/posts/${post.slug}`;
  return {
    title: `${post.title} | Keronshans`,
    description,
    alternates: { canonical },
    openGraph: { title: post.title, description, type: "article", publishedTime: post.date || undefined, url: canonical },
  };
}

function estimateReadingTime(content: string): number {
  const chineseChars = (content.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = content.replace(/[\u4e00-\u9fff]/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil((chineseChars + words) / 450));
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) notFound();
  if (post.slug !== id) permanentRedirect(`/posts/${post.slug}`);

  const readingTime = estimateReadingTime(post.content);

  return (
    <div className="folio-reader">
      <Link href="/posts" className="folio-back">←　全部文章</Link>
      <header className="folio-intro">
        <h1>{post.title}</h1>
        {post.excerpt && <p>{post.excerpt}</p>}
      </header>
      <dl className="folio-meta">
        <div><dt className="folio-label">Date</dt><dd>{post.date?.replaceAll("-", ".") || "未标日期"}</dd></div>
        <div><dt className="folio-label">Category</dt><dd><Link href={`/posts?category=${encodeURIComponent(post.category)}`}>{post.category}</Link></dd></div>
        <div><dt className="folio-label">Reading</dt><dd>约 {readingTime} 分钟</dd></div>
      </dl>
      {post.tags.length > 0 && (
        <div className="folio-tags">
          {post.tags.map((tag) => <Link key={tag} href={`/posts?tag=${encodeURIComponent(tag)}`}>#{tag}</Link>)}
        </div>
      )}
      <details className="folio-index">
        <summary>文章目录</summary>
        <TableOfContents />
      </details>
      <article className="reader-card">
        <MarkdownRenderer content={post.content} />
        <Suspense fallback={null}><SearchHighlight /></Suspense>
      </article>
      <section className="folio-interaction" aria-label="点赞与评论">
        <PostInteraction postId={post.id} />
      </section>
      <footer className="folio-end">
        <Link href="/posts">←　文章列表</Link>
        <a href="#">回到顶部 ↑</a>
      </footer>
    </div>
  );
}
