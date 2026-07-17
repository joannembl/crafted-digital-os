// Client-side demo generation — wraps the existing template system
// so React components can generate demos without a server round-trip.
import { generateDemo, categorizeBusiness, type DemoResult } from './demoTemplates/index';
import type { Prospect } from './types';
import type { TemplateInput } from './demoTemplates/restaurantCafe';

export type { TemplateInput };
export { generateDemo, categorizeBusiness, DemoResult };

export interface ClientDemoResult extends DemoResult {
  template: string;
  preview_url: string;
}

const DEMOS_STORAGE_KEY = 'cdos_demos';

/** Persist generated demo HTML to localStorage so it survives page reloads. */
export function storeDemoHtml(slug: string, html: string, css: string, summary: string, template: string): void {
  if (typeof window === 'undefined') return;
  try {
    const demos = JSON.parse(localStorage.getItem(DEMOS_STORAGE_KEY) || '{}');
    demos[slug] = { html, css, summary, template, generatedAt: new Date().toISOString() };
    localStorage.setItem(DEMOS_STORAGE_KEY, JSON.stringify(demos));
  } catch {
    // localStorage unavailable — acceptable for the preview flow
  }
}

/** Retrieve a stored demo by slug (returns null if not found). */
export function getStoredDemo(slug: string): { html: string; css: string; summary: string; template: string; generatedAt: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const demos = JSON.parse(localStorage.getItem(DEMOS_STORAGE_KEY) || '{}');
    return demos[slug] || null;
  } catch {
    return null;
  }
}

/**
 * Generate a demo entirely on the client side.
 * Returns the same shape as the old /api/generate-demo endpoint so callers
 * need minimal changes.
 */
export function generateClientDemo(prospect: Prospect): ClientDemoResult {
  const input: TemplateInput = {
    business_name: prospect.business_name || '',
    category: prospect.category || '',
    phone: prospect.phone || '',
    email: prospect.email || '',
    address: prospect.address || '',
    website: prospect.website || '',
    instagram: prospect.instagram || '',
    facebook: prospect.facebook || '',
    owner_name: prospect.owner_name || '',
    business_context: prospect.business_context || '',
    creative_direction: prospect.creative_direction || '',
    google_rating: prospect.google_rating ?? null,
    google_review_count: prospect.google_review_count ?? null,
  };

  const result = generateDemo(input);
  const template = categorizeBusiness(input);
  const slug = prospect.slug || prospect.id;

  // Store for later preview
  storeDemoHtml(slug, result.html, result.css, result.summary, template);

  return {
    ...result,
    template,
    preview_url: `/demo/${slug}`,
  };
}

/**
 * Try generating via the server API, falling back to client-side.
 * Keeps compatibility when the Bun server IS running.
 */
export async function generateDemoHybrid(prospect: Prospect): Promise<ClientDemoResult> {
  // Try server first (fast path when the server is available)
  try {
    const res = await fetch('/api/generate-demo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prospect }),
    });

    if (res.ok) {
      const data = await res.json();
      if (!data.error) {
        // Also store client-side so preview works on GH Pages
        const slug = prospect.slug || prospect.id;
        storeDemoHtml(slug, data.html, data.css, data.summary, data.template);
        return data;
      }
    }
  } catch {
    // Server unavailable — fall back to client-side (expected on GitHub Pages)
  }

  return generateClientDemo(prospect);
}
