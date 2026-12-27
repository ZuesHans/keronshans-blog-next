"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Link } from "next-view-transitions";
import { ArrowRight, Search } from "lucide-react";
import type { SiteCategory } from "@/lib/site";

interface PostMeta {
  id: string;
  slug: string;
  title: string;
  date: string;
  tags: string[];
  excerpt: string;
  category: string;
  pinned: boolean;
}

interface PostsProps {
  initialPosts: PostMeta[];
  initialTags: { tag: string; count: number }[];
  categories: SiteCategory[];
}

export default function PostsClient(props: PostsProps) {
  return (
    <Suspense fallback={<PostArchive {...props} />}>
      <FilteredArchive {...props} />
    </Suspense>
  );
}

function FilteredArchive(props: PostsProps) {
  const params = useSearchParams();
  return <PostArchive {...props} category={params.get("category") || ""} tag={params.get("tag") || ""} query={params.get("q") || ""} />;
}

function PostArchive({
  initialPosts, initialTags, categories, category = "", tag = "", query = "",
}: PostsProps & { category?: string; tag?: string; query?: string }) {
  const [search, setSearch] = useState(query);
  const term = search.trim().toLocaleLowerCase();
  const filtered = initialPosts.filter((post) => {
    if (category && category !== "全部" && post.category !== category) return false;
    if (tag && !post.tags.includes(tag)) return false;
    return !term || [post.title, post.excerpt, post.category, ...post.tags].join(" ").toLocaleLowerCase().includes(term);
  });

  function update(nextCategory: string, nextTag: string, nextSearch = search) {
    const params = new URLSearchParams();
    if (nextCategory && nextCategory !== "全部") params.set("category", nextCategory);
    if (nextTag) params.set("tag", nextTag);
    if (nextSearch) params.set("q", nextSearch);
    setSearch(nextSearch);
    window.history.replaceState(null, "", params.size ? `/posts?${params}` : "/posts");
  }

  return (
    <div className="folio-archive">
      <header className="folio-intro">
        <span className="folio-label">Archive</span>
        <h1>文章</h1>
        <p>{initialPosts.length} 篇笔记，收录题解、模板和学习记录。</p>
      </header>
      <label className="folio-search">
        <Search size={19} aria-hidden="true" />
        <input id="archive-search" type="search" aria-label="搜索文章" placeholder="搜索标题、摘要或标签" value={search}
          onChange={(event) => update(category, tag, event.target.value)} />
      </label>
      <section className="folio-filters" aria-label="筛选文章">
        <button type="button" aria-pressed={!category || category === "全部"} onClick={() => update("", tag)}>全部</button>
        {categories.filter((group) => group.name === category || initialPosts.some((post) => post.category === group.name)).map(({ name }) => (
          <button key={name} type="button" aria-pressed={category === name} onClick={() => update(name, tag)}>{name}</button>
        ))}
        <select aria-label="按标签筛选" value={tag} onChange={(event) => update(category, event.target.value)}>
          <option value="">全部标签</option>
          {initialTags.map(({ tag: name, count }) => <option key={name} value={name}>{name}（{count}）</option>)}
        </select>
      </section>
      <div className="folio-result">
        <span role="status">{filtered.length ? `共 ${filtered.length} 篇` : "没有匹配的文章，试试其他关键词或分类。"}</span>
        {(category || tag || search) && <button type="button" onClick={() => update("", "", "")}>清除筛选</button>}
      </div>
      {filtered.map((post) => (
        <Link key={post.id} href={`/posts/${post.slug}`} className="folio-row">
          <div>
            <h2>{post.pinned && <small>置顶　</small>}{post.title}</h2>
            <p>{post.excerpt || [post.category, ...post.tags].join("　/　")}</p>
          </div>
          <time dateTime={post.date || undefined}>{post.date?.replaceAll("-", ".") || "未标日期"}</time>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}
