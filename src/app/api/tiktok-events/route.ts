import { CONSENT_KEY } from "@/lib/consent";
import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { TIKTOK_PIXEL_ID } from "@/lib/tiktok-pixel";

const ACCESS_TOKEN = process.env.DOSCAMIS_TIKTOK_EVENTS_API_TOKEN;
const ENDPOINT = "https://business-api.tiktok.com/open_api/v1.3/event/track/";
const ALLOWED_EVENTS = new Set(["ViewContent", "AddToCart", "Lead"]);

const sha256 = (value: string) =>
  createHash("sha256").update(value.trim().toLowerCase()).digest("hex");

/**
 * Server copy of TikTok pixel events (Events API 2.0). The pixel sends the
 * same event_id, so TikTok deduplicates the pair.
 */
export async function POST(request: NextRequest) {
  if (request.cookies.get(CONSENT_KEY)?.value !== "accepted" ||
      request.headers.get("origin") !== request.nextUrl.origin) {
    return new NextResponse(null, { status: 403 });
  }
  if (!TIKTOK_PIXEL_ID || !ACCESS_TOKEN) {
    return new NextResponse(null, { status: 204 });
  }

  try {
    const body = await request.json();
    const { event, event_id, url, referrer, properties, ttp, ttclid, external_id, email } = body;

    if (!ALLOWED_EVENTS.has(event) || !event_id) {
      return NextResponse.json({ error: "Invalid event or missing event_id" }, { status: 400 });
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      undefined;
    const userAgent = request.headers.get("user-agent") || undefined;
    const pageUrl: string = url || request.headers.get("referer") || "";

    // Backup: read ttclid from the landing URL if the cookie wasn't set yet
    let clickId: string | undefined = ttclid;
    if (!clickId && pageUrl) {
      try {
        clickId = new URL(pageUrl).searchParams.get("ttclid") || undefined;
      } catch {
        // invalid URL, skip
      }
    }

    const payload = {
      event_source: "web",
      event_source_id: TIKTOK_PIXEL_ID,
      ...(process.env.DOSCAMIS_TIKTOK_TEST_EVENT_CODE && {
        test_event_code: process.env.DOSCAMIS_TIKTOK_TEST_EVENT_CODE,
      }),
      data: [
        {
          event,
          event_time: Math.floor(Date.now() / 1000),
          event_id,
          user: {
            ...(clickId && { ttclid: clickId }),
            ...(typeof ttp === "string" && ttp && { ttp }),
            ...(typeof external_id === "string" && external_id && { external_id: sha256(external_id) }),
            ...(typeof email === "string" && email.includes("@") && { email: sha256(email) }),
            ...(ip && { ip }),
            ...(userAgent && { user_agent: userAgent }),
          },
          page: {
            url: pageUrl,
            ...(referrer && { referrer }),
          },
          ...(properties && { properties }),
        },
      ],
    };

    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Access-Token": ACCESS_TOKEN },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    // TikTok returns HTTP 200 with a non-zero `code` on errors
    if (!response.ok || result.code !== 0) {
      console.error("[TikTok Events API] Error:", result);
      return NextResponse.json({ error: "Failed to send event" }, { status: 502 });
    }

    return NextResponse.json({ success: true, request_id: result.request_id });
  } catch (error) {
    console.error("[TikTok Events API] Exception:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
