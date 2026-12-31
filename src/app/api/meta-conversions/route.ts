import { CONSENT_KEY } from "@/lib/consent";
import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { PIXEL_ID } from "@/lib/meta-pixel";

const ACCESS_TOKEN = process.env.DOSCAMIS_META_CONVERSIONS_API_TOKEN;
const API_VERSION = "v25.0";

type ConversionEvent = {
  event_name: string;
  event_time: number;
  event_id: string;
  event_source_url: string;
  action_source: "website";
  user_data: {
    client_ip_address?: string;
    client_user_agent?: string;
    fbc?: string;
    fbp?: string;
    external_id?: string;
  };
  custom_data?: Record<string, unknown>;
};

export async function POST(request: NextRequest) {
  if (request.cookies.get(CONSENT_KEY)?.value !== "accepted" ||
      request.headers.get("origin") !== request.nextUrl.origin) {
    return new NextResponse(null, { status: 403 });
  }
  // Validate configuration
  if (!PIXEL_ID || !ACCESS_TOKEN) {
    return new NextResponse(null, { status: 204 });
  }

  try {
    const body = await request.json();
    const { event_name, event_id, event_source_url, custom_data, fbp, external_id } = body;
    let { fbc } = body;

    // Validate required fields
    if (!["PageView", "ViewContent", "AddToCart", "Lead"].includes(event_name) || !event_id) {
      return NextResponse.json(
        { error: "Missing required fields: event_name, event_id" },
        { status: 400 }
      );
    }

    // Extract user data from request headers
    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp = forwardedFor?.split(",")[0]?.trim()
      || request.headers.get("x-real-ip")
      || undefined;
    const userAgent = request.headers.get("user-agent") || undefined;

    const sourceUrl = event_source_url || request.headers.get("referer") || "";

    // Backup: build fbc from the landing URL if the cookie wasn't there yet
    if (!fbc && sourceUrl) {
      try {
        const fbclid = new URL(sourceUrl).searchParams.get("fbclid");
        if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
      } catch {
        // invalid URL, skip
      }
    }

    // Pixel hashes external_id with SHA-256 (trimmed, lowercased); match it
    const hashedExternalId =
      typeof external_id === "string" && external_id
        ? createHash("sha256").update(external_id.trim().toLowerCase()).digest("hex")
        : undefined;

    // Build event payload
    const eventData: ConversionEvent = {
      event_name,
      event_time: Math.floor(Date.now() / 1000),
      event_id,
      event_source_url: sourceUrl,
      action_source: "website",
      user_data: {
        ...(clientIp && { client_ip_address: clientIp }),
        ...(userAgent && { client_user_agent: userAgent }),
        ...(fbc && { fbc }),
        ...(fbp && { fbp }),
        ...(hashedExternalId && { external_id: hashedExternalId }),
      },
      ...(custom_data && { custom_data }),
    };

    // Send to Meta Conversions API
    const response = await fetch(
      `https://graph.facebook.com/${API_VERSION}/${PIXEL_ID}/events`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          data: [eventData],
          access_token: ACCESS_TOKEN,
          ...(process.env.DOSCAMIS_META_TEST_EVENT_CODE && { test_event_code: process.env.DOSCAMIS_META_TEST_EVENT_CODE }),
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("[Meta CAPI] Error:", result);
      return NextResponse.json(
        { error: "Failed to send event" },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      events_received: result.events_received,
      fbtrace_id: result.fbtrace_id,
    });
  } catch (error) {
    console.error("[Meta CAPI] Exception:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
