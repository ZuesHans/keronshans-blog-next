import { NextRequest, NextResponse } from "next/server";
import { generatedContentSnapshot } from "@/generated/contentSnapshot";

export function middleware(request: NextRequest) {
  const host = request.headers.get("host")?.split(":", 1)[0].toLowerCase();
  if (request.nextUrl.hostname === "talks.keronshans.top" || host === "talks.keronshans.top") {
    return new NextResponse("说说已关闭", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  let pathname = request.nextUrl.pathname;
  try { pathname = decodeURIComponent(pathname); } catch { return new NextResponse("Not Found", { status: 404 }); }
  const registry = generatedContentSnapshot.registry as { entries?: readonly { canonicalPath: string; aliases: readonly string[]; state: string }[] } | null;
  const entry = registry?.entries?.find((item) => item.canonicalPath === pathname || item.aliases.includes(pathname));
  if (entry?.state === "withdrawn") return new NextResponse("Gone", { status: 410, headers: { "Cache-Control": "no-store" } });
  if (entry && entry.canonicalPath !== pathname) return NextResponse.redirect(new URL(entry.canonicalPath, request.url), 308);
  return NextResponse.next();
}

export const config = {
  matcher: [
    { source: "/:path*", has: [{ type: "host", value: "talks\\.keronshans\\.top" }] },
    "/posts/:path*",
    "/templates/:path*",
    "/snippets/:path*",
  ],
};
