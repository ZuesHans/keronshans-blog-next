import { NextResponse } from "next/server";

export function GET() {
  return new NextResponse("说说已关闭", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
