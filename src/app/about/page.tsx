import Link from "next/link";
import Image from "next/image";
import { getSiteConfig } from "@/lib/site";

export default function AboutPage() {
  const site = getSiteConfig();
  const { author } = site;
  return (
    <div className="about-page -mt-16">
      <section className="relative min-h-[100svh] overflow-hidden">
        <Image src={site.homepage.cover || "/about-summer-solstice.png"} alt="首页封面" fill priority sizes="100vw" className="object-cover" />
        <div className="about-cover-shade absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-12 pt-28 sm:px-6 lg:pb-16">
          <div className="max-w-3xl">
            <div className="mb-6 flex items-end gap-5">
              <Image src={author.avatar} alt={`${author.name} 的头像`} width={128} height={128} loading="eager" className="h-24 w-24 shrink-0 rounded-md border object-cover shadow-2xl sm:h-32 sm:w-32" style={{ borderColor: "rgba(255,255,255,0.62)" }} />
              <div className="min-w-0 pb-1 text-white"><div className="mb-2 text-xs font-semibold uppercase tracking-normal text-white/70">Profile</div><h1 className="break-words font-display text-[clamp(1.625rem,8vw,3rem)] font-medium leading-none sm:text-7xl">{author.name}</h1></div>
            </div>
            <p className="max-w-2xl text-base leading-8 text-white/90 sm:text-lg">{author.bio || site.description}</p>
            <div className="mt-7 flex flex-wrap gap-3 text-sm text-white/80">
              {author.location && <span className="rounded-md border border-white/28 bg-white/10 px-3 py-1.5 backdrop-blur">所在地：{author.location}</span>}
              {author.email && <span className="rounded-md border border-white/28 bg-white/10 px-3 py-1.5 backdrop-blur">{author.email}</span>}
            </div>
          </div>
          <a href="#about-content" className="mt-12 inline-flex w-fit items-center gap-2 text-sm font-medium text-white/80 transition hover:text-white">往下有小猫粮~ <span aria-hidden="true">↓</span></a>
        </div>
      </section>
      <section id="about-content" className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <main className="space-y-10">
            <div>
              <div className="page-kicker mb-3">About</div>
              <h2 className="page-heading mb-4">{author.aboutTitle || "关于这个博客，也关于我"}</h2>
              <div className="max-w-3xl space-y-4 text-base leading-8" style={{ color: "var(--owl-textSecondary)" }}>
                {author.aboutParagraphs.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 12)}`}>{paragraph}</p>)}
              </div>
              <div className="soft-divider" />
            </div>
            <section className="border-y py-7" style={{ borderColor: "var(--owl-border)" }}>
              <div className="mb-5 flex items-center justify-between gap-4"><h3 className="text-sm font-semibold uppercase tracking-normal" style={{ color: "var(--owl-text)" }}>Tags</h3><span className="text-xs" style={{ color: "var(--owl-textMuted)" }}>标签//可能了解</span></div>
              <div className="flex flex-wrap gap-2.5">{author.interests.map((interest) => <span key={interest} className="tag-pill cursor-default px-3 py-1.5 text-sm">{interest}</span>)}</div>
            </section>
            <section>
              <div className="mb-5 flex items-center justify-between gap-4"><h3 className="text-sm font-semibold uppercase tracking-normal" style={{ color: "var(--owl-text)" }}>Awards</h3><span className="text-xs" style={{ color: "var(--owl-textMuted)" }}>竞赛记录</span></div>
              <div className="space-y-3">{author.awards.map((award) => <div key={award} className="flex gap-3 border-b pb-3 text-sm leading-7 last:border-b-0" style={{ borderColor: "var(--owl-border)", color: "var(--owl-textSecondary)" }}><span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--neon-accent)" }} /><span>{award}</span></div>)}</div>
            </section>
          </main>
          <aside className="space-y-6 lg:pt-16">
            <section className="cyber-card p-5"><h3 className="mb-4 text-sm font-semibold uppercase tracking-normal" style={{ color: "var(--owl-text)" }}>Links</h3><div className="space-y-2">{site.socialLinks.map((link) => <Link key={link.href} href={link.href} target="_blank" className="quick-link"><span className="quick-link-mark">{link.label.slice(0, 1)}</span><span className="min-w-0"><span className="quick-link-title">{link.label}</span><span className="quick-link-desc truncate">{link.href}</span></span></Link>)}</div></section>
            <section className="cyber-card p-5"><h3 className="mb-3 text-base font-semibold" style={{ color: "var(--owl-text)" }}>项目陈列室</h3><p className="mb-5 text-sm leading-7" style={{ color: "var(--owl-textSecondary)" }}>一个小小的仓库,放搓出来的各种玩具喵</p><Link href="/projects" className="cyber-btn inline-flex items-center gap-2">查看项目 <span aria-hidden="true">→</span></Link></section>
          </aside>
        </div>
      </section>
    </div>
  );
}
