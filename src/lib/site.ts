import fs from "node:fs";
import siteDefaults from "../content/site-defaults.json";
import path from "node:path";
import { getSnapshotSite, hasGeneratedContentSnapshot } from "./contentSnapshot";
import { CONTENT_ROOT } from "./contentRoot";

export interface SiteCategory {
  id: string;
  name: string;
  description: string;
  accent?: string;
  visible?: boolean;
}

export interface SiteLink { label: string; href: string }

export interface SiteConfig {
  schemaVersion: 1;
  siteId: string;
  title: string;
  description: string;
  author: {
    name: string;
    avatar: string;
    bio: string;
    aboutTitle: string;
    location: string;
    email: string;
    interests: string[];
    awards: string[];
    aboutParagraphs: string[];
  };
  homepage: {
    heroTitle: string;
    heroDescription: string;
    cover: string;
    featuredPostSlugs: string[];
    recentLimit: number;
    categoriesLimit: number;
    latestTitle: string;
    categoriesTitle: string;
  };
  categories: SiteCategory[];
  navigation: SiteLink[];
  socialLinks: SiteLink[];
}

const DEFAULT_SITE = siteDefaults as SiteConfig;
const archivedPage = /^(?:https?:\/\/keronshans\.top)?\/(?:problems|checkin)(?:[/?#]|$)/i;
const talksLink = /^(?:\/talks(?:[/?#]|$)|https?:\/\/talks\.keronshans\.top(?:[/:?#]|$))/i;

function isAvailableLink({ href }: SiteLink) {
  return !talksLink.test(href) && !archivedPage.test(href);
}

function normalizeSiteConfig(input: unknown): SiteConfig {
  const source = input && typeof input === "object" && !Array.isArray(input) ? input as Partial<SiteConfig> : {};
  const categories = Array.isArray(source.categories) ? source.categories : DEFAULT_SITE.categories;
  const author = { ...DEFAULT_SITE.author, ...source.author };
  if (!author.avatar || author.avatar === "/avatar.jpg") author.avatar = DEFAULT_SITE.author.avatar;
  return {
    ...DEFAULT_SITE,
    ...source,
    author,
    homepage: { ...DEFAULT_SITE.homepage, ...(source.homepage || {}) },
    categories: categories.map((category, index) => ({
      ...category,
      accent: category.accent?.startsWith("--") ? `var(${category.accent})` : category.accent || `var(${DEFAULT_SITE.categories[index % DEFAULT_SITE.categories.length].accent})`,
      visible: category.visible !== false,
    })),
    navigation: (Array.isArray(source.navigation) ? source.navigation : DEFAULT_SITE.navigation).filter(isAvailableLink),
    socialLinks: (Array.isArray(source.socialLinks) ? source.socialLinks : DEFAULT_SITE.socialLinks).filter(isAvailableLink),
  };
}

let cachedConfig: SiteConfig | null = null;
let cachedSnapshotConfig: SiteConfig | null = null;
let cachedMtime = -1;

export function getSiteConfig(): SiteConfig {
  if (hasGeneratedContentSnapshot()) {
    if (!cachedSnapshotConfig) cachedSnapshotConfig = normalizeSiteConfig(getSnapshotSite());
    return cachedSnapshotConfig;
  }
  const file = path.join(CONTENT_ROOT, "site.json");
  try {
    const mtime = fs.statSync(file).mtimeMs;
    if (!cachedConfig || cachedMtime !== mtime) {
      cachedConfig = normalizeSiteConfig(JSON.parse(fs.readFileSync(file, "utf8")));
      cachedMtime = mtime;
    }
  } catch {
    if (!cachedConfig) cachedConfig = normalizeSiteConfig(null);
  }
  return cachedConfig;
}
