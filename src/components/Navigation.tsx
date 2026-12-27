"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search } from "lucide-react";
import SearchDialog from "@/components/SearchDialog";
import type { SiteConfig } from "@/lib/site";

export default function Navigation({ site }: { site: SiteConfig }) {
  const path = usePathname();
  if (path === "/") return null;
  return <Bar key={path} path={path} site={site} />;
}

function Bar({ path, site }: { path: string; site: SiteConfig }) {
  const [search, setSearch] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);
  const primary = [{href:"/home", label:"首页"}, {href:"/posts", label:"文章"}, {href:"/about", label:"关于"}];
  const more = site.navigation.filter(item => item.href !== "/" && !primary.some(p => p.href === item.href));
  for (const [href,label] of [["/archive","归档"],["/problems","题单"],["/checkin","打卡"],["/friends","友链"]]) {
    if (!more.some(item => item.href === href)) more.push({ href, label });
  }
  useEffect(() => {
    function close(e: PointerEvent) {
      if (menu.current && !menu.current.contains(e.target as Node)) menu.current.open = false;
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (menu.current) menu.current.open = false;
        setSearch(true);
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", key);
    };
  }, []);
  const link = ({href,label}: {href:string;label:string}) => <Link key={href} href={href} aria-current={path === href || path.startsWith(href+"/") ? "page" : undefined} onClick={() => { if(menu.current) menu.current.open=false; }}>{label}</Link>;
  return <>
    <header className="atlas-header" id="top">
      <Link href="/" className="atlas-brand" aria-label="返回欢迎页"><Image src={site.author.avatar} alt="" width={38} height={38} unoptimized />{site.author.name}</Link>
      <nav aria-label="主要导航">
        {primary.map(link)}
        <details ref={menu}><summary aria-label="更多页面"><Menu size={19}/></summary><div>{more.map(link)}</div></details>
        <button aria-label="搜索" onClick={() => setSearch(true)}><Search size={19}/></button>
      </nav>
    </header>
    <SearchDialog open={search} onClose={() => setSearch(false)} />
  </>;
}
