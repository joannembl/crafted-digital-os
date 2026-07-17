import type { AppData, Prospect, Activity, AppSettings } from "./types";

const STORAGE_KEY = "crafted-digital-os-data";

// ---- Seed data ----

const cafeMollie: Prospect = {
  id: "local-prospect-1",
  workspace_id: "local-workspace",
  business_name: "Cafe Mollie",
  slug: "cafe-mollie",
  owner_name: "Mollie",
  category: "Cafe",
  phone: "(602) 555-0142",
  email: "hello@cafemollie.com",
  website: "",
  address: "123 Main St, Phoenix, AZ 85001",
  instagram: "@cafemolliephx",
  facebook: "",
  business_context: "",
  creative_direction: "",
  style_inspiration: "",
  google_place_id: "",
  google_maps_url: "",
  google_rating: 4.7,
  google_review_count: 128,
  google_types: [],
  google_opening_hours: [],
  google_imported_at: null,
  status: "demo_ready",
  demo_status: "ready",
  deployment_status: "idle",
  preview_url: "https://cafemolliephx.netlify.app/",
  live_url: "",
  demo_brief: "Local cafe demo focused on drinks, cozy photos, menu highlights, and easy contact.",
  demo_copy: "Hero: A cozy neighborhood cafe with handcrafted drinks and friendly service. Sections: Featured drinks, about the cafe, menu preview, visit us, contact.",
  demo_notes: "Use warm photos, simple menu cards, and clear call-to-action buttons.",
  demo_last_sent: null,
  ai_research_summary: "",
  ai_source_links: "",
  ai_generated_at: null,
  demo_site_html: "",
  demo_site_css: "",
  demo_design_summary: "",
  demo_style: "",
  brand_logo_url: "",
  brand_profile: null,
  generation_provider: "",
  generation_error: "",
  package_type: "Website, Handled",
  monthly_price: 99,
  setup_fee: 99,
  add_ons: "",
  client_notes: "",
  proposal_status: "not_started",
  proposal_notes: "",
  proposal_sent_at: null,
  converted_at: null,
  next_follow_up: new Date().toISOString().slice(0, 10),
  notes: "Demo built. Send a short personal follow-up.",
  created_at: new Date().toISOString(),
};

const cafeMollieActivity: Activity = {
  id: "local-activity-1",
  prospect_id: "local-prospect-1",
  workspace_id: "local-workspace",
  type: "Demo",
  note: "Demo site is ready to send.",
  created_at: new Date().toISOString(),
};

const defaultSettings: AppSettings = {
  businessName: "Crafted Digital",
};

function getDefaultData(): AppData {
  return {
    prospects: [cafeMollie],
    activities: [cafeMollieActivity],
    settings: defaultSettings,
  };
}

export function loadData(): AppData {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    const defaultData = getDefaultData();
    saveData(defaultData);
    return defaultData;
  }
  try {
    return JSON.parse(saved) as AppData;
  } catch {
    const defaultData = getDefaultData();
    saveData(defaultData);
    return defaultData;
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function prospectSlug(prospect: Prospect): string {
  return prospect.slug || slugify(prospect.business_name) || prospect.id;
}

export function addDays(days: number): string {
  return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
}
