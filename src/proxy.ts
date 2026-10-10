import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Spam injected by the old hacked site: homepage URLs like /?b=787081772799152.
// A single-letter key with a long numeric value never comes from our own links.
const SPAM_PARAM_KEY = /^[a-z]$/;
const SPAM_PARAM_VALUE = /^\d{10,}$/;

export async function proxy(req: NextRequest) {
  for (const [key, value] of req.nextUrl.searchParams) {
    if (SPAM_PARAM_KEY.test(key) && SPAM_PARAM_VALUE.test(value)) {
      // 410 Gone tells Google to drop the URL faster than a 404
      return new NextResponse("This page no longer exists.", {
        status: 410,
        headers: {
          "Content-Type": "text/plain",
          "X-Robots-Tag": "noindex",
        },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
