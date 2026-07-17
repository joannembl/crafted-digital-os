// Client-side outreach message generation.
// Same logic as the /api/generate-outreach server endpoint — runs entirely
// in the browser so it works on GitHub Pages.

export interface OutreachResult {
  subject: string;
  body: string;
}

export interface OutreachParams {
  business_name: string;
  owner_name?: string;
  preview_url?: string;
  package_type?: string;
  monthly_price?: number;
  setup_fee?: number;
  category?: string;
}

export function generateOutreachMessage(params: OutreachParams): OutreachResult {
  const { business_name, owner_name, preview_url } = params;
  const greeting = owner_name?.trim() ? ` ${owner_name.trim()}` : ' there';
  const demoLine = preview_url?.trim()
    ? `\n\nHere is the demo:\n${preview_url.trim()}`
    : '';

  const subject = `Quick website demo for ${business_name}`;

  const bodyText =
    `Hey${greeting}! I hope you are doing well. I am starting a local web design business and helping small businesses build modern, affordable websites.\n\n` +
    `I put together a demo website for ${business_name} because I thought it would be easier to show you what your business could look like online.${demoLine}\n\n` +
    `If you like the direction, I would love to chat whenever you have time. We can customize the colors, photos, services, contact forms, booking, or anything else you would like. No pressure at all — I just thought you might enjoy seeing it.\n\n` +
    `Let me know what you think!`;

  return { subject, body: bodyText };
}

/**
 * Try the server API first, fall back to client-side generation.
 * Use this for gradual migration — works in both server and static modes.
 */
export async function generateOutreachHybrid(params: OutreachParams): Promise<OutreachResult> {
  try {
    const res = await fetch('/api/generate-outreach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (res.ok) {
      const data = await res.json();
      if (!data.error) {
        return { subject: data.subject, body: data.body };
      }
    }
  } catch {
    // Server unavailable — fall back to client-side (expected on GitHub Pages)
  }

  return generateOutreachMessage(params);
}
