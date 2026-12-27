"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import AppearancePicker from "@/components/AppearancePicker";
import SearchDialog from "@/components/SearchDialog";
import type { SiteConfig } from "@/lib/site";

function navId(href: string) { return href.startsWith("/") ? href.split(/[/?#]/).filter(Boolean)[0] || "home" : href; }

const friendsNavItem = { id: "friends", label: "友链", href: "/friends" };

export default function Navigation({ site }: { site: SiteConfig }) {
  const pathname = usePathname();
  return <NavigationBar key={pathname} pathname={pathname} site={site} />;
}

function NavigationBar({ site, pathname }: { site: SiteConfig; pathname: string }) {
  const allNavItems = site.navigation.map((item) => ({ ...item, id: navId(item.href) }));
  if (!allNavItems.some((item) => item.id === friendsNavItem.id)) {
    allNavItems.push(friendsNavItem);
  }
  if (!allNavItems.some((item) => item.id === "archive")) {
    allNavItems.splice(2, 0, { id: "archive", label: "归档", href: "/archive" });
  }
  const primaryNavItems = allNavItems.slice(0, 4);
  const moreNavItems = allNavItems.slice(4);
  const active = ["/problems", "/checkin"].includes(pathname) ? "archive" : navId(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleSearchShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === "k") {
        event.preventDefault();
        setMenuOpen(false);
        setMoreOpen(false);
        setSearchOpen(true);
      }
    };
    document.addEventListener("keydown", handleSearchShortcut);
    return () => document.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  useEffect(() => {
    const closeMenus = (event: PointerEvent) => {
      if (!moreMenuRef.current?.contains(event.target as Node)) setMoreOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMoreOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeMenus);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeMenus);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const handleNav = useCallback(() => {
    setMenuOpen(false);
    setMoreOpen(false);
  }, []);

  const openSearch = () => {
    setMenuOpen(false);
    setMoreOpen(false);
    setSearchOpen(true);
  };

  const onCover = pathname === "/" || pathname === "/about";

  return (
    <>
      <nav className={`site-navigation ${scrolled ? "is-scrolled" : ""} ${onCover ? "is-on-cover" : ""}`} aria-label="主要导航">
        <div className="site-navigation-shell">
          <Link href="/" className="site-brand" onClick={handleNav} aria-label={`${site.author.name} 首页`}>
            <Image className="site-brand-mark object-cover" src={site.author.avatar} width={32} height={32} loading="eager" alt="" />
            <span>{site.author.name}</span>
          </Link>

          <div className="site-navigation-primary">
            {primaryNavItems.map((item) => (
              <Link key={item.href} href={item.href} onClick={handleNav} className={`site-navigation-link ${active === item.id ? "is-active" : ""}`}>
                {item.label}
              </Link>
            ))}

            {moreNavItems.length > 0 && <div className="site-more-menu" ref={moreMenuRef}>
              <button
                type="button"
                className={`site-navigation-link ${moreNavItems.some((item) => item.id === active) ? "is-active" : ""}`}
                onClick={() => setMoreOpen((open) => !open)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
              >
                更多
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {moreOpen && (
                <div className="site-more-popover" role="menu">
                  {moreNavItems.map((item) => (
                    <Link key={item.href} href={item.href} role="menuitem" onClick={handleNav} className={active === item.id ? "is-active" : ""}>
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>}
          </div>

          <div className="site-navigation-actions">
            <button onClick={openSearch} className="site-icon-button" title="搜索" aria-label="搜索">
              <Search size={18} aria-hidden="true" />
            </button>
            <AppearancePicker onOpen={() => {
              setMenuOpen(false);
              setMoreOpen(false);
            }} />
            <button
              onClick={() => setMenuOpen((open) => !open)}
              className="site-icon-button site-mobile-menu-button"
              title="菜单"
              aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </nav>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

      {menuOpen && (
        <div className="site-mobile-overlay">
          <button className="site-mobile-backdrop" onClick={() => setMenuOpen(false)} aria-label="关闭菜单" />
          <div className="site-mobile-panel">
            {allNavItems.map((item) => (
              <Link key={item.href} href={item.href} onClick={handleNav} className={active === item.id ? "is-active" : ""}>
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
