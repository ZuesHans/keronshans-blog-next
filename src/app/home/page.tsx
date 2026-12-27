import { Link } from "next-view-transitions";
import { ArrowRight, Expand } from "lucide-react";
import { getAllPosts } from "@/lib/posts";
import { getCategoryGroups } from "@/lib/categories";
import { getSiteConfig } from "@/lib/site";

export const dynamic = "force-static";

export default async function HomePage() {
  const posts = await getAllPosts();
  const site = getSiteConfig();
  const categoryGroups = getCategoryGroups();
  const featuredIds = new Set(site.homepage.featuredPostSlugs || []);
  const featured = featuredIds.size
    ? [...site.homepage.featuredPostSlugs.flatMap((id) => posts.find((post) => post.id === id || post.slug === id) || []), ...posts.filter((post) => !featuredIds.has(post.id) && !featuredIds.has(post.slug))]
    : posts;
  const featuredPosts = featured.slice(0, site.homepage.recentLimit);
  const visibleCategories = categoryGroups.filter((group) => group.visible !== false && posts.some(p => p.category === group.name)).slice(0, 3);
  const categoryCounts = Object.fromEntries(
    categoryGroups.map((group) => [group.name, posts.filter((post) => post.category === group.name).length])
  );

  return (
    <div className="atlas-home">
      <h1 className="sr-only">{site.title}</h1>
      <div className="atlas-line"><p>{site.homepage.heroDescription}</p><a href={site.homepage.cover} target="_blank" rel="noopener">查看原图 <Expand size={16}/></a></div>
      <section className="atlas-band" aria-label={site.homepage.categoriesTitle}>
        {visibleCategories.map((group,i) => <Link key={group.name} href={`/posts?category=${encodeURIComponent(group.name)}`}>
          <small>0{i+1}　/　{categoryCounts[group.name]} 篇</small>
          <strong>{group.name}</strong><p>{group.description}</p>
        </Link>)}
      </section>
      <div className="atlas-line"><h2>{site.homepage.latestTitle}<small>Latest</small></h2><Link href="/posts">全部 {posts.length} 篇 <ArrowRight size={16}/></Link></div>
      <section id="latest" className="atlas-recent">
        {featuredPosts.map(post => <Link key={post.id} href={`/posts/${post.slug}`}>
          <div><h3>{post.title}</h3><p>{post.excerpt || [post.category,...post.tags].join(' / ')}</p></div>
          <time dateTime={post.date}>{post.date?.replaceAll('-', '.')}</time><ArrowRight size={16}/>
        </Link>)}
      </section>
      {!posts.length && <p>暂无文章。</p>}
    </div>
  );
}
