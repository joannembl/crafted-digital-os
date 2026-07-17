export interface Prospect {
  id: string;
  workspace_id: string;
  business_name: string;
  slug: string;
  owner_name: string;
  category: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  instagram: string;
  facebook: string;
  business_context: string;
  creative_direction: string;
  style_inspiration: string;
  google_place_id: string;
  google_maps_url: string;
  google_rating: number | null;
  google_review_count: number | null;
  google_types: string[];
  google_opening_hours: string[];
  google_imported_at: string | null;
  status: ProspectStatus;
  demo_status: DemoStatus;
  deployment_status: string;
  preview_url: string;
  live_url: string;
  demo_brief: string;
  demo_copy: string;
  demo_notes: string;
  demo_last_sent: string | null;
  ai_research_summary: string;
  ai_source_links: string;
  ai_generated_at: string | null;
  demo_site_html: string;
  demo_site_css: string;
  demo_design_summary: string;
  demo_style: string;
  brand_logo_url: string;
  brand_profile: Record<string, unknown> | null;
  generation_provider: string;
  generation_error: string;
  package_type: string;
  monthly_price: number | null;
  setup_fee: number | null;
  add_ons: string;
  client_notes: string;
  proposal_status: ProposalStatus;
  proposal_notes: string;
  proposal_sent_at: string | null;
  converted_at: string | null;
  next_follow_up: string | null;
  notes: string;
  created_at: string;
}

export type ProspectStatus =
  | "research"
  | "demo_ready"
  | "contacted"
  | "proposal"
  | "won"
  | "lost";

export type DemoStatus =
  | "not_started"
  | "building"
  | "ready"
  | "sent"
  | "live";

export type ProposalStatus =
  | "not_started"
  | "drafted"
  | "sent"
  | "accepted"
  | "declined";

export interface Activity {
  id: string;
  prospect_id: string;
  workspace_id: string;
  type: string;
  note: string;
  created_at: string;
}

export interface AppData {
  prospects: Prospect[];
  activities: Activity[];
  settings: AppSettings;
}

export interface AppSettings {
  businessName: string;
}

export const EMPTY_PROSPECT: Omit<Prospect, "id" | "workspace_id" | "created_at"> = {
  business_name: "",
  slug: "",
  owner_name: "",
  category: "",
  phone: "",
  email: "",
  website: "",
  address: "",
  instagram: "",
  facebook: "",
  business_context: "",
  creative_direction: "",
  style_inspiration: "",
  google_place_id: "",
  google_maps_url: "",
  google_rating: null,
  google_review_count: null,
  google_types: [],
  google_opening_hours: [],
  google_imported_at: null,
  status: "research",
  demo_status: "not_started",
  deployment_status: "idle",
  preview_url: "",
  live_url: "",
  demo_brief: "",
  demo_copy: "",
  demo_notes: "",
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
  package_type: "",
  monthly_price: null,
  setup_fee: null,
  add_ons: "",
  client_notes: "",
  proposal_status: "not_started",
  proposal_notes: "",
  proposal_sent_at: null,
  converted_at: null,
  next_follow_up: null,
  notes: "",
};
