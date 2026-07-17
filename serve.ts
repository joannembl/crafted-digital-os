// Production server for the built site. Vite builds a static SPA to dist/;
// this wraps it in a Bun server on port 3000 — static files first, SPA
// fallback for the rest. Run `bun run build` before starting. Restart it
// with `bun run publish`.
//
// Starting a new instance supersedes the old one: it frees the port no matter
// which user owns the current server.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { generateDemo, categorizeBusiness, type TemplateInput } from "./src/lib/demoTemplates/index";

const PORT = 3000;
const HOST = "0.0.0.0";
const DIST_DIR = join(import.meta.dir, "dist");

// In-memory demo storage — maps prospectId/slug to generated HTML.
// Survives as long as the server process. Lost on restart, which is
// acceptable for a preview / PoC deployment.
const demoStore = new Map<string, { html: string; css: string; summary: string; generatedAt: string }>();

// MIME types for common static files
const MIME: Record<string, string> = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".mjs": "application/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".json": "application/json",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function getMimeType(path: string): string {
  const ext = path.slice(path.lastIndexOf(".")).toLowerCase();
  return MIME[ext] || "application/octet-stream";
}

// Free PORT regardless of which user owns the current listener.
const freePort =
  `for _ in $(seq 1 25); do ` +
  `pids=$(lsof -t -iTCP:${String(PORT)} -sTCP:LISTEN 2>/dev/null || true); ` +
  `if [ -z "$pids" ]; then exit 0; fi; ` +
  `kill $pids 2>/dev/null || true; sleep 0.2; ` +
  `done`;

// ---- API Helpers ----

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function categoryFromTypes(types: string[] = []): string {
  const ignored = new Set(["point_of_interest", "establishment", "store", "food", "neighborhood", "political", "locality"]);
  const preferred = types.find((t) => !ignored.has(t));
  if (!preferred) return "Other";
  return preferred
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

interface GooglePlaceResult {
  business_name: string;
  address: string;
  phone: string;
  website: string;
  category: string;
  google_place_id: string;
  google_maps_url: string;
  google_rating: number | null;
  google_review_count: number | null;
  google_types: string[];
}

interface DiscoveryRequest {
  location: string;
  category: string;
}

interface DiscoveryResponse {
  without_website: GooglePlaceResult[];
  with_website: GooglePlaceResult[];
}

// ---- Demo / sample data when no API key is available ----

function getDemoResults(_req: DiscoveryRequest): DiscoveryResponse {
  const category = _req.category || "Restaurant";
  return {
    without_website: [
      {
        business_name: `Mama ${category === "Restaurant" ? "Rosa's Italian Kitchen" : category === "Cafe" ? "Luna's Cafe" : category === "Salon" ? "Glam Cuts Studio" : category === "Auto Shop" ? "Quick Fix Auto Repair" : category === "Contractor" ? "Apex Home Builders" : category === "Landscaper" ? "Green Earth Landscaping" : "Corner Bistro"}`,
        address: `482 ${category === "Restaurant" ? "Oak Ave" : category === "Cafe" ? "Broadway" : category === "Salon" ? "Elm St" : "Main St"}, Phoenix, AZ 85001`,
        phone: "(602) 555-0100",
        website: "",
        category: category,
        google_place_id: "demo-place-1",
        google_maps_url: "https://maps.google.com/?q=demo",
        google_rating: 4.5,
        google_review_count: 89,
        google_types: [category.toLowerCase(), "food", "establishment"],
      },
      {
        business_name: category === "Restaurant" ? "Pho 99 Vietnamese" : category === "Cafe" ? "Brew House Coffee" : category === "Salon" ? "Style & Grace Salon" : category === "Auto Shop" ? "Precision Auto Body" : category === "Contractor" ? "Premier Renovations" : category === "Landscaper" ? "Desert Bloom Landscaping" : "Downtown Deli",
        address: `215 ${category === "Restaurant" ? "Camelback Rd" : category === "Cafe" ? "Central Ave" : category === "Salon" ? "Indian School Rd" : category === "Auto Shop" ? "Van Buren St" : category === "Contractor" ? "7th St" : category === "Landscaper" ? "Thomas Rd" : "McDowell Rd"}, Phoenix, AZ 85014`,
        phone: "(602) 555-0123",
        website: "",
        category: category,
        google_place_id: "demo-place-2",
        google_maps_url: "https://maps.google.com/?q=demo",
        google_rating: 4.2,
        google_review_count: 45,
        google_types: [category.toLowerCase(), "establishment"],
      },
      {
        business_name: category === "Restaurant" ? "Taco Town Taqueria" : category === "Cafe" ? "Corner Cup Cafe" : category === "Salon" ? "Urban Edge Barbershop" : category === "Auto Shop" ? "Tire Zone & Service" : category === "Contractor" ? "Solid Foundation LLC" : category === "Landscaper" ? "Tranquil Garden Co" : "Artisan Pizza Co",
        address: `870 ${category === "Restaurant" ? "McDowell Rd" : category === "Cafe" ? "Osborn Rd" : category === "Salon" ? "Cave Creek Rd" : category === "Auto Shop" ? "Bell Rd" : category === "Contractor" ? "Shea Blvd" : category === "Landscaper" ? "Scottsdale Rd" : "Grand Ave"}, Phoenix, AZ 85006`,
        phone: "(602) 555-0345",
        website: "",
        category: category,
        google_place_id: "demo-place-3",
        google_maps_url: "https://maps.google.com/?q=demo",
        google_rating: 4.8,
        google_review_count: 156,
        google_types: [category.toLowerCase(), "establishment"],
      },
    ],
    with_website: [
      {
        business_name: category === "Restaurant" ? "The Golden Dragon" : category === "Cafe" ? "Bean Scene Coffee" : category === "Salon" ? "Shear Perfection" : category === "Auto Shop" ? "AutoMax Service Center" : category === "Contractor" ? "BuildRight Construction" : category === "Landscaper" ? "Oasis Lawn Care" : "Bella Italia Ristorante",
        address: `1200 ${category === "Restaurant" ? "Camelback Rd E" : category === "Cafe" ? "Mill Ave" : category === "Salon" ? "Highland Ave" : category === "Auto Shop" ? "University Dr" : category === "Contractor" ? "Rural Rd" : category === "Landscaper" ? "Southern Ave" : "Dunlap Ave"}, Phoenix, AZ 85016`,
        phone: "(602) 555-0789",
        website: `https://www.${(category === "Restaurant" ? "goldendragon" : category === "Cafe" ? "beanscene" : category === "Salon" ? "shearperfection" : category === "Auto Shop" ? "automaxservice" : "example")}.com`,
        category: category,
        google_place_id: "demo-place-4",
        google_maps_url: "https://maps.google.com/?q=demo",
        google_rating: 4.3,
        google_review_count: 210,
        google_types: [category.toLowerCase(), "establishment"],
      },
    ],
  };
}

// ---- Real Google Places Integration ----

async function searchGooglePlaces(apiKey: string, location: string, category: string): Promise<{ results: GooglePlaceResult[]; error: string | null }> {
  try {
    // Step 1: Geocode the location to get lat/lng
    const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(location)}&key=${apiKey}`;
    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json() as Record<string, unknown>;
    
    if (!geoRes.ok || (geoData as { status?: string }).status !== "OK") {
      const status = (geoData as { status?: string }).status;
      return { results: [], error: `Geocoding failed: ${status || geoRes.statusText}` };
    }
    
    const geoResult = (geoData as { results?: { geometry?: { location?: { lat: number; lng: number } } }[] }).results?.[0];
    if (!geoResult?.geometry?.location) {
      return { results: [], error: `Could not find coordinates for "${location}"` };
    }
    
    const { lat, lng } = geoResult.geometry.location;
    
    // Step 2: Nearby Search for businesses matching the category
    const searchUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=1500&type=${encodeURIComponent(category.toLowerCase())}&key=${apiKey}`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json() as Record<string, unknown>;
    
    if (!searchRes.ok || (searchData as { status?: string }).status !== "OK") {
      const status = (searchData as { status?: string }).status;
      if (status === "ZERO_RESULTS") {
        return { results: [], error: null };
      }
      return { results: [], error: `Places search failed: ${status || searchRes.statusText}` };
    }
    
    const resultsList = (searchData as { results?: { place_id: string }[] }).results || [];
    if (resultsList.length === 0) {
      return { results: [], error: null };
    }
    
    // Step 3: Get Place Details for each result (limit to 20)
    const batch = resultsList.slice(0, 20);
    const results: GooglePlaceResult[] = [];
    
    for (const place of batch) {
      const placeId = (place as unknown as { place_id: string }).place_id;
      if (!placeId) continue;
      
      try {
        const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_address,formatted_phone_number,website,url,rating,user_ratings_total,types&key=${apiKey}`;
        const detailsRes = await fetch(detailsUrl);
        const detailsData = await detailsRes.json() as Record<string, unknown>;
        
        if (detailsData.status !== "OK") continue;
        
        const detail = (detailsData as { result?: Record<string, unknown> }).result;
        if (!detail) continue;
        
        const types = Array.isArray(detail.types) ? detail.types as string[] : [];
        const website = (detail.website as string) || "";
        
        results.push({
          business_name: (detail.name as string) || "",
          address: (detail.formatted_address as string) || "",
          phone: (detail.formatted_phone_number as string) || "",
          website,
          category: categoryFromTypes(types),
          google_place_id: placeId,
          google_maps_url: (detail.url as string) || "",
          google_rating: typeof detail.rating === "number" ? detail.rating : null,
          google_review_count: typeof detail.user_ratings_total === "number" ? detail.user_ratings_total : null,
          google_types: types,
        });
      } catch {
        // Skip individual place detail failures
        continue;
      }
    }
    
    return { results, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { results: [], error: `Google Places API error: ${message}` };
  }
}

// ---- Server ----

for (let attempt = 1; ; attempt++) {
  await Bun.$`sudo sh -c ${freePort}`.quiet().nothrow();
  try {
    Bun.serve({
      port: PORT,
      hostname: HOST,
      async fetch(req) {
        const url = new URL(req.url);
        let pathname = url.pathname;

        // ---- API Routes ----
        if (pathname === "/api/discover" && req.method === "POST") {
          try {
            const body = await req.json() as DiscoveryRequest;
            const location = (body.location || "").trim();
            const category = (body.category || "").trim();

            if (!location || !category) {
              return jsonResponse({ error: "Missing required fields: location and category" }, 400);
            }

            const apiKey = process.env.GOOGLE_PLACES_API_KEY || Bun.env.GOOGLE_PLACES_API_KEY;

            if (!apiKey) {
              // Return demo mode results
              const demoData = getDemoResults({ location, category });
              return jsonResponse({
                demo: true,
                message: "Google Places API key not configured. Showing sample data.",
                ...demoData,
              });
            }

            const { results, error } = await searchGooglePlaces(apiKey, location, category);

            if (error) {
              return jsonResponse({ error }, 502);
            }

            const withoutWebsite = results.filter((r) => !r.website);
            const withWebsite = results.filter((r) => r.website);

            return jsonResponse({
              without_website: withoutWebsite,
              with_website: withWebsite,
            } satisfies DiscoveryResponse);
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            return jsonResponse({ error: `Invalid request: ${message}` }, 400);
          }
        }

        // ---- Demo Generation ----
        if (pathname === "/api/generate-demo" && req.method === "POST") {
          try {
            const body = await req.json() as { prospect: Record<string, unknown> };
            const prospect = body.prospect;

            if (!prospect || !prospect.business_name) {
              return jsonResponse({ error: "Missing prospect with business_name" }, 400);
            }

            const input: TemplateInput = {
              business_name: String(prospect.business_name || ""),
              category: String(prospect.category || ""),
              phone: String(prospect.phone || ""),
              email: String(prospect.email || ""),
              address: String(prospect.address || ""),
              website: String(prospect.website || ""),
              instagram: String(prospect.instagram || ""),
              facebook: String(prospect.facebook || ""),
              owner_name: String(prospect.owner_name || ""),
              business_context: String(prospect.business_context || ""),
              creative_direction: String(prospect.creative_direction || ""),
              google_rating: typeof prospect.google_rating === "number" ? prospect.google_rating : null,
              google_review_count: typeof prospect.google_review_count === "number" ? prospect.google_review_count : null,
            };

            const result = generateDemo(input);
            const templateUsed = categorizeBusiness(input);
            const slug = String(prospect.slug || prospect.id || "");

            // Store in memory for /demo/:slug serving
            if (slug) {
              demoStore.set(slug, {
                ...result,
                generatedAt: new Date().toISOString(),
              });
            }

            return jsonResponse({
              html: result.html,
              css: result.css,
              summary: result.summary,
              template: templateUsed,
              preview_url: slug ? `/demo/${slug}` : "",
            });
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            return jsonResponse({ error: `Demo generation failed: ${message}` }, 500);
          }
        }

        // ---- Outreach Message Generator ----
        if (pathname === "/api/generate-outreach" && req.method === "POST") {
          try {
            const body = await req.json() as {
              business_name: string;
              owner_name?: string;
              preview_url?: string;
              package_type?: string;
              monthly_price?: number;
              setup_fee?: number;
              category?: string;
            };
            const { business_name, owner_name, preview_url } = body;

            if (!business_name) {
              return jsonResponse({ error: "Missing business_name" }, 400);
            }

            const greeting = owner_name?.trim() ? ` ${owner_name.trim()}` : " there";
            const demoLine = preview_url?.trim()
              ? `\n\nHere is the demo:\n${preview_url.trim()}`
              : "";

            const subject = `Quick website demo for ${business_name}`;
            const bodyText = `Hey${greeting}! I hope you are doing well. I am starting a local web design business and helping small businesses build modern, affordable websites.\n\nI put together a demo website for ${business_name} because I thought it would be easier to show you what your business could look like online.${demoLine}\n\nIf you like the direction, I would love to chat whenever you have time. We can customize the colors, photos, services, contact forms, booking, or anything else you would like. No pressure at all — I just thought you might enjoy seeing it.\n\nLet me know what you think!`;

            return jsonResponse({ subject, body: bodyText });
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            return jsonResponse({ error: `Invalid request: ${message}` }, 400);
          }
        }

        // ---- Proposal Generator ----
        if (pathname === "/api/generate-proposal" && req.method === "POST") {
          try {
            const body = await req.json() as {
              business_name: string;
              package_type?: string;
              monthly_price?: number;
              setup_fee?: number;
              add_ons?: string;
              demo_preview_url?: string;
            };
            const { business_name, package_type, monthly_price, setup_fee, add_ons, demo_preview_url } = body;

            if (!business_name) {
              return jsonResponse({ error: "Missing business_name" }, 400);
            }

            const pkg = package_type || "Website, Handled";
            const monthly = monthly_price ?? 99;
            const setup = setup_fee ?? 99;
            const addOns = add_ons?.trim() ? add_ons : "None for now";

            const title = `${business_name} Website Proposal`;

            const bodyLines = [
              `## ${business_name} Website Proposal`,
              ``,
              `**Recommended package:** ${pkg}`,
            ];

            if (pkg === "Website, Handled") {
              bodyLines.push(`**Setup fee:** ${setup}`);
              bodyLines.push(`**Monthly service:** ${monthly}/month`);
            } else {
              bodyLines.push(`**One-time price:** ${setup}`);
            }

            bodyLines.push(`**Add-ons:** ${addOns}`);

            if (demo_preview_url?.trim()) {
              bodyLines.push(``);
              bodyLines.push(`Demo preview: ${demo_preview_url.trim()}`);
            }

            bodyLines.push(``);
            bodyLines.push(`### What's Included`);
            bodyLines.push(`- Clean, mobile-ready website for ${business_name}`);
            bodyLines.push(`- Hosting and basic maintenance`);
            bodyLines.push(`- Small edits and updates`);
            bodyLines.push(`- Contact-focused layout built to turn visitors into calls or messages`);

            if (pkg === "Website, Handled") {
              bodyLines.push(`- Monthly performance check-in`);
            }

            bodyLines.push(``);
            bodyLines.push(`### Next Steps`);
            bodyLines.push(`1. Confirm the package`);
            bodyLines.push(`2. Collect final business details and photos`);
            bodyLines.push(`3. Move the demo toward launch`);

            return jsonResponse({ title, body: bodyLines.join("\n") });
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            return jsonResponse({ error: `Invalid request: ${message}` }, 400);
          }
        }

        // ---- Send Outreach (Queue) ----
        if (pathname === "/api/send-outreach" && req.method === "POST") {
          try {
            const body = await req.json() as {
              to: string;
              subject: string;
              body: string;
              prospect_slug?: string;
            };
            const { to, subject, body: emailBody, prospect_slug } = body;

            if (!to?.trim()) return jsonResponse({ error: "Missing recipient email" }, 400);
            if (!subject?.trim()) return jsonResponse({ error: "Missing subject" }, 400);

            const queueFile = "/home/team/shared/outreach-queue.json";

            const entry = {
              prospect_slug: prospect_slug || "",
              to: to.trim(),
              subject: subject.trim(),
              body: emailBody || "",
              status: "pending" as const,
              created_at: new Date().toISOString(),
            };

            let queue: typeof entry[] = [];
            try {
              const raw = readFileSync(queueFile, "utf-8");
              if (raw.trim()) queue = JSON.parse(raw);
            } catch {
              // File doesn't exist or is invalid — start fresh
            }

            queue.push(entry);
            Bun.write(queueFile, JSON.stringify(queue, null, 2));

            return jsonResponse({ queued: true, message: "Outreach queued for sending" });
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            return jsonResponse({ error: `Queue error: ${message}` }, 500);
          }
        }

        // ---- Demo Preview (standalone page) ----
        if (pathname.startsWith("/demo/") && req.method === "GET") {
          const demoSlug = pathname.slice("/demo/".length);
          if (!demoSlug) {
            return new Response("Demo not found", { status: 404 });
          }

          const stored = demoStore.get(demoSlug);
          if (stored && stored.html) {
            return new Response(stored.html, {
              headers: { "Content-Type": "text/html; charset=utf-8" },
            });
          }

          return new Response(
            `<!doctype html><html lang="en"><head><meta charset="UTF-8"/><title>Demo Not Found</title></head><body style="font-family:sans-serif;padding:40px;text-align:center"><h1>Demo Not Found</h1><p>The demo for "${demoSlug}" is not available. It may have expired after a server restart. Please regenerate the demo.</p><a href="/demo-builder">← Back to Demo Builder</a></body></html>`,
            { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } }
          );
        }

        // ---- Static Files ----
        // Security: prevent directory traversal
        if (pathname.includes("..")) {
          return new Response("Not found", { status: 404 });
        }

        // Normalize path
        if (pathname === "/") pathname = "/index.html";

        const filePath = join(DIST_DIR, pathname);

        if (existsSync(filePath)) {
          const content = readFileSync(filePath);
          return new Response(content, {
            headers: { "Content-Type": getMimeType(pathname) },
          });
        }

        // SPA fallback: serve index.html for all non-file routes
        const indexPath = join(DIST_DIR, "index.html");
        if (existsSync(indexPath)) {
          const content = readFileSync(indexPath);
          return new Response(content, {
            headers: { "Content-Type": "text/html" },
          });
        }

        return new Response("Not found", { status: 404 });
      },
    });
    break;
  } catch (err) {
    if (attempt >= 10) throw err;
    await Bun.sleep(200);
  }
}

console.log(`crafted-digital-os serving on http://${HOST}:${String(PORT)}`);
