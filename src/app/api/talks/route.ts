import { NextResponse } from "next/server";

function unavailable() {
  return NextResponse.json(
    { error: "TALKS_DISABLED" },
    { status: 404, headers: { "Cache-Control": "no-store" } },
  );
}

export { unavailable as GET, unavailable as POST, unavailable as DELETE };
