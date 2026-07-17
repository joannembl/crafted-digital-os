// Client-side demo preview — opens a generated demo in a new tab.
// Works entirely without a server, so demos are previewable on GitHub Pages.

import { getStoredDemo } from './demoGenerator';

/**
 * Open a stored demo in a new browser tab using a Blob URL.
 * Returns true if the demo was found and opened, false otherwise.
 */
export function previewDemo(slug: string): boolean {
  const demo = getStoredDemo(slug);
  if (!demo?.html) {
    return false;
  }

  const blob = new Blob([demo.html], { type: 'text/html; charset=utf-8' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}

/**
 * Get a shareable Blob URL for the demo (valid for the current page session).
 * Returns null if the demo is not stored.
 */
export function getDemoBlobUrl(slug: string): string | null {
  const demo = getStoredDemo(slug);
  if (!demo?.html) {
    return null;
  }

  const blob = new Blob([demo.html], { type: 'text/html; charset=utf-8' });
  return URL.createObjectURL(blob);
}

/**
 * Copy the demo's Blob URL to the clipboard.
 * Returns true on success, false if no demo is stored.
 */
export async function copyDemoBlobUrl(slug: string): Promise<boolean> {
  const url = getDemoBlobUrl(slug);
  if (!url) return false;

  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Try opening via server route first (/demo/:slug), then fall back to
 * client-side Blob preview. Use this for the hybrid approach.
 */
export function previewDemoHybrid(slug: string): boolean {
  // Try client-side first (works everywhere)
  if (previewDemo(slug)) return true;

  // Fall back to server route
  window.open(`/demo/${slug}`, '_blank', 'noopener,noreferrer');
  return true; // We attempted the fallback; the server may or may not serve it
}
