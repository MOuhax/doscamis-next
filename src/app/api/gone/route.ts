import { NextResponse } from "next/server";

// Returns 410 Gone status for old WordPress spam URLs
// This tells Google to remove these pages from the index faster
export async function GET() {
  return new NextResponse("This page no longer exists.", {
    status: 410,
    headers: {
      "Content-Type": "text/plain",
      "X-Robots-Tag": "noindex",
    },
  });
}
