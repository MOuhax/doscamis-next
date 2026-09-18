const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) || null : null;

export function parseAttribution(body: Record<string, unknown>) {
  const nested =
    body.attribution && typeof body.attribution === "object"
      ? (body.attribution as Record<string, unknown>)
      : body;
  const source = (clean(nested.source, 60) ?? "direct").toLowerCase();
  return {
    source,
    utmSource: clean(nested.utmSource ?? nested.utm_source, 100),
    utmMedium: clean(nested.utmMedium ?? nested.utm_medium, 100),
    utmCampaign: clean(nested.utmCampaign ?? nested.utm_campaign, 200),
    utmTerm: clean(nested.utmTerm ?? nested.utm_term, 200),
    utmContent: clean(nested.utmContent ?? nested.utm_content, 200),
    referrer: clean(nested.referrer, 2000),
    landingPage: clean(nested.landingPage ?? nested.landing_page, 2000),
  };
}
