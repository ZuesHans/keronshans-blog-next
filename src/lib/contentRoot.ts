import path from "path";

// Keep the default checkout in sync with scripts/checkout-content.cjs.
export const CONTENT_ROOT = path.resolve(
  process.env.BLOG_CONTENT_ROOT || path.join(process.cwd(), ".content"),
);

export const POSTS_DIR = path.join(CONTENT_ROOT, "posts");
export const SNIPPETS_DIR = path.join(CONTENT_ROOT, "snippets");
