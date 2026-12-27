const DEFAULT_SITE_CONFIG = require("../src/content/site-defaults.json");

const ROOT_FIELDS = new Set(["schemaVersion", "siteId", "title", "description", "author", "homepage", "categories", "navigation", "socialLinks"]);
const AUTHOR_FIELDS = new Set(["name", "avatar", "bio", "aboutTitle", "location", "email", "interests", "awards", "aboutParagraphs"]);
const HOMEPAGE_FIELDS = new Set(["heroTitle", "heroDescription", "cover", "featuredPostSlugs", "recentLimit", "categoriesLimit", "latestTitle", "categoriesTitle"]);
const CATEGORY_FIELDS = new Set(["id", "name", "description", "accent", "visible"]);

function fail(message) { throw new Error(message); }
function object(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail(`${label} 无效`);
  return value;
}
function assertFields(value, fields, label) {
  for (const key of Object.keys(value)) if (!fields.has(key)) fail(`${label}包含未知字段：${key}`);
}
function string(value, label, max, { empty = true } = {}) {
  if (typeof value !== "string" || value.length > max || (!empty && !value.trim())) fail(`${label} 无效`);
  return value;
}
function stringList(value, label, count, itemLength) {
  if (!Array.isArray(value) || value.length > count) fail(`${label} 无效`);
  const seen = new Set();
  for (const item of value) {
    string(item, `${label} 项`, itemLength, { empty: false });
    const normalized = item.normalize("NFC").trim();
    if (!normalized || seen.has(normalized)) fail(`${label} 存在空项或重复项`);
    seen.add(normalized);
  }
}
function allowedLink(value) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return /^(?:https:\/\/|mailto:)/i.test(value);
  return !value.startsWith("//") && !value.includes("\u0000");
}
function validateLinks(value, label, maxItems) {
  if (value === undefined) return;
  if (!Array.isArray(value) || value.length > maxItems) fail(`site.${label} 无效`);
  const hrefs = new Set();
  for (const item of value) {
    object(item, `site.${label} 项`);
    assertFields(item, new Set(["label", "href"]), `site.${label} `);
    string(item.label, `site.${label}.label`, 60, { empty: false });
    string(item.href, `site.${label}.href`, 500, { empty: false });
    if (!allowedLink(item.href)) fail(`site.${label}.href 协议不受支持：${item.href}`);
    if (hrefs.has(item.href)) fail(`site.${label} 链接重复：${item.href}`);
    hrefs.add(item.href);
  }
}

function validateSiteConfig(site) {
  object(site, "site.json");
  assertFields(site, ROOT_FIELDS, "site.json ");
  if (site.schemaVersion !== 1 || site.siteId !== "keronshans") fail("site.json schemaVersion/siteId 无效");
  string(site.title, "site.title", 80, { empty: false });
  string(site.description, "site.description", 240);

  const author = object(site.author, "site.author");
  assertFields(author, AUTHOR_FIELDS, "site.author ");
  string(author.name, "site.author.name", 80, { empty: false });
  for (const key of ["avatar", "bio", "aboutTitle", "location", "email"]) if (author[key] !== undefined) string(author[key], `site.author.${key}`, key === "bio" ? 500 : 300);
  const imagePath = (value) => {
    if (value && (!/^\/?[a-zA-Z0-9_./-]+\.(?:png|jpe?g|webp|gif|avif)$/i.test(value) || value.includes("..") || value.startsWith("//"))) fail("站点图片必须使用站内图片路径");
  };
  imagePath(author.avatar);
  for (const [key, max, itemLength] of [["interests", 40, 80], ["awards", 40, 240], ["aboutParagraphs", 30, 1200]]) {
    if (author[key] !== undefined) stringList(author[key], `site.author.${key}`, max, itemLength);
  }
  if (author.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(author.email)) fail("site.author.email 无效");

  if (site.homepage !== undefined) {
    const homepage = object(site.homepage, "site.homepage");
    assertFields(homepage, HOMEPAGE_FIELDS, "site.homepage ");
    for (const [key, max] of [["heroTitle", 100], ["heroDescription", 240], ["cover", 300], ["latestTitle", 60], ["categoriesTitle", 60]]) {
      if (homepage[key] !== undefined) string(homepage[key], `site.homepage.${key}`, max);
    }
    imagePath(homepage.cover);
    if (homepage.featuredPostSlugs !== undefined) stringList(homepage.featuredPostSlugs, "site.homepage.featuredPostSlugs", 40, 100);
    for (const [key, min, max] of [["recentLimit", 1, 30], ["categoriesLimit", 0, 20]]) {
      if (homepage[key] !== undefined && (!Number.isInteger(homepage[key]) || homepage[key] < min || homepage[key] > max)) fail(`site.homepage.${key} 无效`);
    }
  }

  if (site.categories !== undefined) {
    if (!Array.isArray(site.categories) || site.categories.length > 30) fail("site.categories 无效");
    const ids = new Set();
    const names = new Set();
    for (const category of site.categories) {
      object(category, "site.categories 项");
      assertFields(category, CATEGORY_FIELDS, "site.categories ");
      string(category.id, "site.categories.id", 40, { empty: false });
      if (!/^[a-z0-9][a-z0-9-]*$/.test(category.id) || ids.has(category.id)) fail("分类 ID 必须唯一且使用小写字母、数字和短横线");
      ids.add(category.id);
      string(category.name, "site.categories.name", 40, { empty: false });
      if (names.has(category.name.trim())) fail(`分类名称重复：${category.name}`);
      names.add(category.name.trim());
      string(category.description, "site.categories.description", 240);
      if (category.accent !== undefined && !/^--neon-(?:accent|green|purple|pink|yellow)$/.test(category.accent) && !/^#[0-9a-fA-F]{6}$/.test(category.accent)) fail("分类颜色只能使用预设主题色或 #RRGGBB");
      if (category.visible !== undefined && typeof category.visible !== "boolean") fail("分类 visible 必须是 boolean");
    }
  }

  validateLinks(site.navigation, "navigation", 12);
  validateLinks(site.socialLinks, "socialLinks", 12);
  return site;
}

function normalizeSiteConfig(site) {
  const source = site && typeof site === "object" && !Array.isArray(site) ? site : {};
  const normalized = {
    ...DEFAULT_SITE_CONFIG,
    ...source,
    author: { ...DEFAULT_SITE_CONFIG.author, ...(source.author || {}) },
    homepage: { ...DEFAULT_SITE_CONFIG.homepage, ...(source.homepage || {}) },
    categories: source.categories || DEFAULT_SITE_CONFIG.categories,
    navigation: source.navigation || DEFAULT_SITE_CONFIG.navigation,
    socialLinks: source.socialLinks || DEFAULT_SITE_CONFIG.socialLinks,
  };
  return JSON.parse(JSON.stringify(normalized));
}

module.exports = { DEFAULT_SITE_CONFIG, normalizeSiteConfig, validateSiteConfig };
