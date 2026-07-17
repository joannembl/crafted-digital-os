import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Prospect, Activity, AppData } from "../../lib/types";
import { loadData, saveData, slugify, prospectSlug, addDays } from "../../lib/storage";

interface ProspectsContextValue {
  prospects: Prospect[];
  activities: Activity[];
  loading: boolean;
  createProspect: (values: Partial<Prospect>) => Promise<{ data: Prospect | null; error: Error | null }>;
  updateProspect: (id: string, values: Partial<Prospect>) => Promise<{ data: Prospect | null; error: Error | null }>;
  addActivity: (prospectId: string, values: { type: string; note: string }) => Promise<{ data: Activity | null; error: Error | null }>;
  deleteActivity: (activityId: string) => Promise<{ error: Error | null }>;
  deleteProspect: (prospectId: string) => Promise<{ error: Error | null }>;
  completeFollowUp: (prospectId: string, note?: string) => Promise<{ error: Error | null }>;
  snoozeFollowUp: (prospectId: string, days?: number) => Promise<{ error: Error | null }>;
  slugForProspect: (prospect: Prospect) => string;
  refresh: () => void;
}

const ProspectsContext = createContext<ProspectsContextValue | null>(null);

export function ProspectsProvider({ children }: { children: ReactNode }) {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setLoading(true);
    const data = loadData();
    setProspects(
      data.prospects.map((p) => ({ ...p, slug: p.slug || slugify(p.business_name) }))
    );
    setActivities(data.activities);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function persistAll(nextProspects: Prospect[], nextActivities: Activity[]) {
    const raw = localStorage.getItem("crafted-digital-os-data");
    const data: AppData = raw ? JSON.parse(raw) : loadData();
    saveData({ ...data, prospects: nextProspects, activities: nextActivities });
    setProspects(nextProspects);
    setActivities(nextActivities);
  }

  async function createProspect(values: Partial<Prospect>) {
    const now = new Date().toISOString();
    const row: Prospect = {
      id: crypto.randomUUID(),
      workspace_id: "local-workspace",
      business_name: values.business_name || "",
      slug: slugify(values.business_name || ""),
      owner_name: values.owner_name || "",
      category: values.category || "",
      phone: values.phone || "",
      email: values.email || "",
      website: values.website || "",
      address: values.address || "",
      instagram: values.instagram || "",
      facebook: values.facebook || "",
      business_context: values.business_context || "",
      creative_direction: values.creative_direction || "",
      style_inspiration: values.style_inspiration || "",
      google_place_id: values.google_place_id || "",
      google_maps_url: values.google_maps_url || "",
      google_rating: values.google_rating ?? null,
      google_review_count: values.google_review_count ?? null,
      google_types: values.google_types || [],
      google_opening_hours: values.google_opening_hours || [],
      google_imported_at: values.google_imported_at || null,
      status: values.status || "research",
      demo_status: values.demo_status || "not_started",
      deployment_status: values.deployment_status || "idle",
      preview_url: values.preview_url || "",
      live_url: values.live_url || "",
      demo_brief: values.demo_brief || "",
      demo_copy: values.demo_copy || "",
      demo_notes: values.demo_notes || "",
      demo_last_sent: values.demo_last_sent || null,
      ai_research_summary: values.ai_research_summary || "",
      ai_source_links: values.ai_source_links || "",
      ai_generated_at: values.ai_generated_at || null,
      demo_site_html: values.demo_site_html || "",
      demo_site_css: values.demo_site_css || "",
      demo_design_summary: values.demo_design_summary || "",
      demo_style: values.demo_style || "",
      brand_logo_url: values.brand_logo_url || "",
      brand_profile: values.brand_profile || null,
      generation_provider: values.generation_provider || "",
      generation_error: values.generation_error || "",
      package_type: values.package_type || "",
      monthly_price: values.monthly_price ?? null,
      setup_fee: values.setup_fee ?? null,
      add_ons: values.add_ons || "",
      client_notes: values.client_notes || "",
      proposal_status: values.proposal_status || "not_started",
      proposal_notes: values.proposal_notes || "",
      proposal_sent_at: values.proposal_sent_at || null,
      converted_at: values.converted_at || null,
      next_follow_up: values.next_follow_up || null,
      notes: values.notes || "",
      created_at: now,
    };

    persistAll([row, ...prospects], activities);
    return { data: row, error: null };
  }

  async function updateProspect(id: string, values: Partial<Prospect>) {
    const next: Record<string, unknown> = { ...values };
    if (typeof values.business_name === "string") {
      next.slug = slugify(values.business_name);
    }
    const nextProspects = prospects.map((p) =>
      p.id === id ? { ...p, ...next } as Prospect : p
    );
    persistAll(nextProspects, activities);
    return { data: nextProspects.find((p) => p.id === id) || null, error: null };
  }

  async function addActivity(prospectId: string, values: { type: string; note: string }) {
    const row: Activity = {
      id: crypto.randomUUID(),
      workspace_id: "local-workspace",
      prospect_id: prospectId,
      type: values.type,
      note: values.note,
      created_at: new Date().toISOString(),
    };
    persistAll(prospects, [row, ...activities]);
    return { data: row, error: null };
  }

  async function deleteActivity(activityId: string) {
    const nextActivities = activities.filter((a) => a.id !== activityId);
    persistAll(prospects, nextActivities);
    return { error: null };
  }

  async function deleteProspect(prospectId: string) {
    const nextProspects = prospects.filter((p) => p.id !== prospectId);
    const nextActivities = activities.filter((a) => a.prospect_id !== prospectId);
    persistAll(nextProspects, nextActivities);
    return { error: null };
  }

  async function completeFollowUp(prospectId: string, note?: string) {
    const result = await updateProspect(prospectId, { next_follow_up: null } as Partial<Prospect>);
    if (!result.error) {
      await addActivity(prospectId, {
        type: "Follow-up",
        note: note?.trim() || "Completed follow-up.",
      });
    }
    return result;
  }

  async function snoozeFollowUp(prospectId: string, days = 2) {
    const nextDate = addDays(days);
    const result = await updateProspect(prospectId, { next_follow_up: nextDate } as Partial<Prospect>);
    if (!result.error) {
      await addActivity(prospectId, {
        type: "Follow-up",
        note: `Snoozed follow-up until ${nextDate}.`,
      });
    }
    return result;
  }

  const value = useMemo<ProspectsContextValue>(
    () => ({
      prospects,
      activities,
      loading,
      createProspect,
      updateProspect,
      addActivity,
      deleteActivity,
      deleteProspect,
      completeFollowUp,
      snoozeFollowUp,
      slugForProspect: prospectSlug,
      refresh,
    }),
    [prospects, activities, loading, refresh]
  );

  return (
    <ProspectsContext.Provider value={value}>{children}</ProspectsContext.Provider>
  );
}

export function useProspects(): ProspectsContextValue {
  const ctx = useContext(ProspectsContext);
  if (!ctx) throw new Error("useProspects must be used inside ProspectsProvider");
  return ctx;
}
