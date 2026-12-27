import { Link } from "next-view-transitions";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { getAllPosts } from "@/lib/posts";
import { getCategoryGroups } from "@/lib/categories";
import { getSiteConfig } from "@/lib/site";
import PostCard from "@/components/theme/PostCard";
import HomeHero from "@/components/HomeHero";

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
  const visibleCategories = categoryGroups.filter((group) => group.visible !== false).slice(0, site.homepage.categoriesLimit);
  const categoryCounts = Object.fromEntries(
    categoryGroups.map((group) => [group.name, posts.filter((post) => post.category === group.name).length])
  );

  return (
    <div className="home-page -mt-16">
      <HomeHero site={site} />

      <section id="latest" className="home-content-band" aria-labelledby="latestTitle">
        <div className="site-shell home-writing-inner">
          <header className="home-band-heading">
            <div>
                <h2 id="latestTitle">{site.homepage.latestTitle}</h2>
            </div>
            <Link href="/posts">全部文章 <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </header>

          <div className="home-post-grid">
            {featuredPosts.map((post) => <PostCard key={post.id} post={post} />)}
          </div>
        </div>
      </section>

      <section className="home-category-band" aria-labelledby="categoryTitle">
        <div className="site-shell home-category-layout">
          <div>
            <h2 id="categoryTitle">{site.homepage.categoriesTitle}</h2>
          </div>
          <div className="home-category-grid">
            {visibleCategories.map((group) => (
              <Link
                key={group.name}
                href={`/posts?category=${encodeURIComponent(group.name)}`}
                className="home-category-link"
                style={{ "--tile-accent": group.accent } as CSSProperties}
              >
                <span>{group.name}</span>
                <strong>{categoryCounts[group.name] || 0}</strong>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
