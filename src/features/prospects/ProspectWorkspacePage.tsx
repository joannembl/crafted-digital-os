import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CheckCircle,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  Globe2,
  Hammer,
  Loader2,
  MapPin,
  MessageSquareText,
  Save,
  Send,
  Sparkles,
  Trash2,
  UserRound,
  AlertTriangle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { useProspects } from "./ProspectsContext";
import { demoStatuses, labelFor, prospectStatuses, proposalStatuses } from "./prospectOptions";
import type { Prospect, ProspectStatus, DemoStatus, ProposalStatus } from "../../lib/types";

function draftSnapshot(value: unknown): string {
  return JSON.stringify(value || {});
}

interface OverviewDraft {
  owner_name: string;
  category: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  facebook: string;
  address: string;
  status: ProspectStatus;
  next_follow_up: string;
  notes: string;
}

interface DemoDraft {
  demo_status: DemoStatus;
  preview_url: string;
  demo_brief: string;
  demo_copy: string;
  demo_notes: string;
}

interface ClientDraft {
  package_type: string;
  monthly_price: string;
  setup_fee: string;
  add_ons: string;
  live_url: string;
  client_notes: string;
}

interface ProposalDraft {
  proposal_status: ProposalStatus;
  proposal_notes: string;
}

function createOverviewDraft(p: Prospect | undefined): OverviewDraft {
  return {
    owner_name: p?.owner_name || "",
    category: p?.category || "",
    phone: p?.phone || "",
    email: p?.email || "",
    website: p?.website || "",
    instagram: p?.instagram || "",
    facebook: p?.facebook || "",
    address: p?.address || "",
    status: p?.status || "research",
    next_follow_up: p?.next_follow_up || "",
    notes: p?.notes || "",
  };
}

function createDemoDraft(p: Prospect | undefined): DemoDraft {
  return {
    demo_status: p?.demo_status || "not_started",
    preview_url: p?.preview_url || "",
    demo_brief: p?.demo_brief || "",
    demo_copy: p?.demo_copy || "",
    demo_notes: p?.demo_notes || "",
  };
}

function createClientDraft(p: Prospect | undefined): ClientDraft {
  return {
    package_type: p?.package_type || "",
    monthly_price: p?.monthly_price != null ? String(p.monthly_price) : "",
    setup_fee: p?.setup_fee != null ? String(p.setup_fee) : "",
    add_ons: p?.add_ons || "",
    live_url: p?.live_url || "",
    client_notes: p?.client_notes || "",
  };
}

function createProposalDraft(p: Prospect | undefined): ProposalDraft {
  return {
    proposal_status: p?.proposal_status || "not_started",
    proposal_notes: p?.proposal_notes || "",
  };
}

export function ProspectWorkspacePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    prospects,
    activities,
    updateProspect,
    addActivity,
    deleteActivity,
    deleteProspect,
  } = useProspects();

  const prospect = prospects.find(
    (p) => p.id === slug || p.slug === slug
  );

  const [note, setNote] = useState("");
  const [activityType, setActivityType] = useState("Note");
  const [saved, setSaved] = useState(false);

  const [overviewDraft, setOverviewDraft] = useState<OverviewDraft>(() => createOverviewDraft(prospect));
  const [demoDraft, setDemoDraft] = useState<DemoDraft>(() => createDemoDraft(prospect));
  const [clientDraft, setClientDraft] = useState<ClientDraft>(() => createClientDraft(prospect));
  const [proposalDraft, setProposalDraft] = useState<ProposalDraft>(() => createProposalDraft(prospect));

  const [collapsedSections, setCollapsedSections] = useState({
    demoTracker: false,
    outreach: false,
    clientDetails: false,
    proposal: false,
    activityNotes: false,
  });

  const [outreachState, setOutreachState] = useState<{
    subject: string;
    body: string;
    generating: boolean;
    error: string;
    copied: boolean;
  }>({ subject: "", body: "", generating: false, error: "", copied: false });
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    requireText?: string;
    onConfirm: () => void;
  } | null>(null);
  const [unsavedDialog, setUnsavedDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);
  const [demoGenerating, setDemoGenerating] = useState(false);
  const [demoCopied, setDemoCopied] = useState(false);

  const prospectActivities = useMemo(
    () => activities.filter((a) => a.prospect_id === prospect?.id),
    [activities, prospect?.id]
  );

  const overviewDirty = prospect ? draftSnapshot(overviewDraft) !== draftSnapshot(createOverviewDraft(prospect)) : false;
  const demoDirty = prospect ? draftSnapshot(demoDraft) !== draftSnapshot(createDemoDraft(prospect)) : false;
  const clientDirty = prospect ? draftSnapshot(clientDraft) !== draftSnapshot(createClientDraft(prospect)) : false;
  const proposalDirty = prospect ? draftSnapshot(proposalDraft) !== draftSnapshot(createProposalDraft(prospect)) : false;
  const activityDirty = Boolean(note.trim());
  const hasUnsavedChanges = overviewDirty || demoDirty || clientDirty || proposalDirty || activityDirty;

  useEffect(() => {
    setOverviewDraft(createOverviewDraft(prospect));
    setDemoDraft(createDemoDraft(prospect));
    setClientDraft(createClientDraft(prospect));
    setProposalDraft(createProposalDraft(prospect));
    setNote("");
  }, [prospect?.id]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  if (!prospect) return <Navigate to="/prospects" replace />;

  async function patch(values: Partial<Prospect>) {
    setSaved(false);
    const result = await updateProspect(prospect!.id, values);
    if (!result.error) {
      setSaved(true);
      setTimeout(() => setSaved(false), 1200);
    }
    return result;
  }

  function handleBack() {
    if (!hasUnsavedChanges) {
      navigate("/prospects");
      return;
    }
    setUnsavedDialog({
      title: "Leave with unsaved changes?",
      message: "You have unsaved changes in this workspace. Leaving now will discard them.",
      confirmLabel: "Discard and leave",
      onConfirm: () => {
        setUnsavedDialog(null);
        navigate("/prospects");
      },
    });
  }

  function toggleSection(section: string) {
    setCollapsedSections((c) => ({ ...c, [section]: !c[section as keyof typeof c] }));
  }

  function externalUrl(value: string): string {
    const trimmed = (value || "").trim();
    if (!trimmed) return "";
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  }

  function mapsUrl(value: string): string {
    const trimmed = (value || "").trim();
    if (!trimmed) return "";
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
  }

  async function saveOverview() {
    if (!overviewDirty) return;
    const result = await patch({
      owner_name: overviewDraft.owner_name,
      category: overviewDraft.category,
      phone: overviewDraft.phone,
      email: overviewDraft.email,
      website: overviewDraft.website,
      instagram: overviewDraft.instagram,
      facebook: overviewDraft.facebook,
      address: overviewDraft.address,
      status: overviewDraft.status,
      next_follow_up: overviewDraft.next_follow_up || null,
      notes: overviewDraft.notes,
      converted_at: overviewDraft.status === "won" && !prospect!.converted_at
        ? new Date().toISOString()
        : prospect!.converted_at,
    } as Partial<Prospect>);
    if (result.error) alert(result.error.message || "Unable to save");
  }

  async function saveDemo() {
    if (!demoDirty) return;
    const result = await patch({
      demo_status: demoDraft.demo_status,
      preview_url: demoDraft.preview_url,
      demo_brief: demoDraft.demo_brief,
      demo_copy: demoDraft.demo_copy,
      demo_notes: demoDraft.demo_notes,
    } as Partial<Prospect>);
    if (result.error) alert(result.error.message || "Unable to save");
  }

  async function saveClient() {
    if (!clientDirty) return;
    const result = await patch({
      package_type: clientDraft.package_type,
      monthly_price: clientDraft.monthly_price ? Number(clientDraft.monthly_price) : null,
      setup_fee: clientDraft.setup_fee ? Number(clientDraft.setup_fee) : null,
      add_ons: clientDraft.add_ons,
      live_url: clientDraft.live_url,
      client_notes: clientDraft.client_notes,
    } as Partial<Prospect>);
    if (result.error) alert(result.error.message || "Unable to save");
  }

  async function saveProposal() {
    if (!proposalDirty) return;
    const result = await patch({
      proposal_status: proposalDraft.proposal_status,
      proposal_notes: proposalDraft.proposal_notes,
    } as Partial<Prospect>);
    if (result.error) alert(result.error.message || "Unable to save");
  }

  async function handleAddActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    const result = await addActivity(prospect!.id, { type: activityType, note });
    if (!result.error) setNote("");
  }

  async function handleMarkDemoSent() {
    const result = await patch({
      demo_status: "sent" as DemoStatus,
      status: "contacted" as ProspectStatus,
      demo_last_sent: new Date().toISOString(),
      next_follow_up: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    } as Partial<Prospect>);
    if (!result.error) {
      await addActivity(prospect!.id, { type: "Demo", note: "Marked demo as sent. Follow-up in 2 days." });
    }
  }

  async function handleGenerateOutreach() {
    if (!prospect) return;
    setOutreachState((s) => ({ ...s, generating: true, error: "" }));

    try {
      const previewUrl = prospect.preview_url
        ? prospect.preview_url.startsWith("/")
          ? `${window.location.origin}${prospect.preview_url}`
          : prospect.preview_url
        : "";

      const res = await fetch("/api/generate-outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: prospect.business_name,
          owner_name: prospect.owner_name,
          preview_url: previewUrl,
          package_type: prospect.package_type,
          monthly_price: prospect.monthly_price,
          setup_fee: prospect.setup_fee,
          category: prospect.category,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to generate outreach message");
      }

      setOutreachState({
        subject: data.subject,
        body: data.body,
        generating: false,
        error: "",
        copied: false,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setOutreachState((s) => ({ ...s, generating: false, error: message }));
    }
  }

  async function handleSendOutreach() {
    if (!prospect || !outreachState.body.trim()) return;

    try {
      const res = await fetch("/api/send-outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: prospect.email || `${prospect.slug || prospect.id}@outreach.local`,
          subject: outreachState.subject,
          body: outreachState.body,
          prospect_slug: prospect.slug || prospect.id,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to send outreach");
      }

      // Mark as sent
      await patch({
        demo_status: "sent" as DemoStatus,
        status: "contacted" as ProspectStatus,
        demo_last_sent: new Date().toISOString(),
        next_follow_up: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      } as Partial<Prospect>);

      await addActivity(prospect.id, {
        type: "Outreach",
        note: `Outreach message sent and queued for ${prospect.business_name}. Follow-up in 2 days.`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setOutreachState((s) => ({ ...s, error: message }));
    }
  }

  function handleCopyOutreach() {
    if (!outreachState.body) return;
    const fullText = `Subject: ${outreachState.subject}\n\n${outreachState.body}`;
    navigator.clipboard.writeText(fullText).then(() => {
      setOutreachState((s) => ({ ...s, copied: true }));
      setTimeout(() => setOutreachState((s) => ({ ...s, copied: false })), 2000);
    });
  }

  async function handleGenerateDemo() {
    if (!prospect) return;
    setDemoGenerating(true);
    try {
      // Set status to building
      await patch({
        demo_status: "building" as DemoStatus,
      } as Partial<Prospect>);

      const res = await fetch("/api/generate-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prospect }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Generation failed");
      }

      await patch({
        demo_site_html: data.html,
        demo_site_css: data.css,
        demo_design_summary: data.summary,
        preview_url: data.preview_url,
        demo_status: "ready" as DemoStatus,
        generation_provider: "template",
        generation_error: "",
      } as Partial<Prospect>);

      await addActivity(prospect.id, {
        type: "Demo",
        note: `Demo generated (${data.template} template). Preview: ${data.preview_url}`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      await patch({
        demo_status: "not_started" as DemoStatus,
        generation_error: message,
      } as Partial<Prospect>);
    } finally {
      setDemoGenerating(false);
    }
  }

  function getDemoLink(p: Prospect): string {
    if (p.preview_url) return p.preview_url;
    const slug = p.slug || p.id;
    return `/demo/${slug}`;
  }

  function handleCopyDemoLink() {
    if (!prospect) return;
    const fullUrl = `${window.location.origin}${getDemoLink(prospect)}`;
    navigator.clipboard.writeText(fullUrl).then(() => {
      setDemoCopied(true);
      setTimeout(() => setDemoCopied(false), 2000);
    });
  }

  async function handleMarkProposalSent() {
    const result = await patch({
      proposal_status: "sent" as ProposalStatus,
      proposal_sent_at: new Date().toISOString(),
      status: "proposal" as ProspectStatus,
      next_follow_up: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    } as Partial<Prospect>);
    if (!result.error) {
      await addActivity(prospect!.id, { type: "Proposal", note: "Marked proposal as sent. Follow-up in 3 days." });
    }
  }

  async function handleConvertToClient() {
    const result = await patch({
      status: "won" as ProspectStatus,
      demo_status: "live" as DemoStatus,
      converted_at: new Date().toISOString(),
    } as Partial<Prospect>);
    if (!result.error) {
      await addActivity(prospect!.id, { type: "Client", note: "Converted prospect to client." });
    }
  }

  function CollapsibleHeader({
    section,
    title,
    icon: Icon,
    description,
  }: {
    section: string;
    title: string;
    icon: React.ComponentType<{ size?: number }>;
    description: string;
  }) {
    const isCollapsed = collapsedSections[section as keyof typeof collapsedSections];
    return (
      <button
        className="collapsible-panel-header"
        type="button"
        onClick={() => toggleSection(section)}
        aria-expanded={!isCollapsed}
      >
        <span className="collapsible-title-wrap">
          <span className="workspace-section-icon">
            <Icon size={18} />
          </span>
          <span>
            <h2>{title}</h2>
            <small>{description}</small>
          </span>
        </span>
        <ChevronDown className={isCollapsed ? "chevron collapsed" : "chevron"} size={18} />
      </button>
    );
  }

  const pipelineStages: ProspectStatus[] = ["research", "demo_ready", "contacted", "proposal", "won", "lost"];

  return (
    <div className="page-stack prospect-workspace-page">
      {/* Header */}
      <header className="page-header workspace-page-header">
        <div>
          <button className="back-link button-link" type="button" onClick={handleBack}>
            <ArrowLeft size={16} /> Back to prospects
          </button>
          <p className="eyebrow">Prospect Workspace</p>
          <h1>{prospect.business_name}</h1>
          <div className="workspace-meta-row">
            <span>{prospect.category || "No category"}</span>
            <span>{labelFor(prospectStatuses, prospect.status)}</span>
            <span>
              {prospect.next_follow_up
                ? `Follow up ${prospect.next_follow_up}`
                : "No follow-up set"}
            </span>
          </div>
        </div>
        <div className="workspace-header-pills">
          {hasUnsavedChanges && <span className="unsaved-pill">Unsaved changes</span>}
          {saved && (
            <span className="save-pill">
              <Save size={15} /> Saved
            </span>
          )}
        </div>
      </header>

      {/* Pipeline stage strip */}
      <div className="workspace-stage-strip">
        {pipelineStages.map((stage) => (
          <span
            key={stage}
            className={`workspace-stage ${prospect.status === stage ? "active" : ""}`}
          >
            {labelFor(prospectStatuses, stage)}
          </span>
        ))}
      </div>

      <div className="prospect-workspace-layout">
        {/* Overview Panel */}
        <section className="panel workspace-panel overview-panel">
          <div className="workspace-panel-header-static">
            <span className="workspace-section-icon">
              <UserRound size={18} />
            </span>
            <div>
              <h2>Overview</h2>
              <p>Core prospect details, pipeline stage, follow-up, and main notes.</p>
            </div>
          </div>

          <div className="workspace-section-body">
            <div className="form-grid compact workspace-form-grid">
              <label>
                Owner name
                <input
                  value={overviewDraft.owner_name}
                  onChange={(e) => setOverviewDraft({ ...overviewDraft, owner_name: e.target.value })}
                />
              </label>
              <label>
                Category
                <input
                  value={overviewDraft.category}
                  onChange={(e) => setOverviewDraft({ ...overviewDraft, category: e.target.value })}
                />
              </label>
              <label>
                Status
                <select
                  value={overviewDraft.status}
                  onChange={(e) => setOverviewDraft({ ...overviewDraft, status: e.target.value as ProspectStatus })}
                >
                  {prospectStatuses.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </label>
              <label>
                Next follow-up
                <input
                  type="date"
                  value={overviewDraft.next_follow_up}
                  onChange={(e) => setOverviewDraft({ ...overviewDraft, next_follow_up: e.target.value })}
                />
              </label>

              <div className="overview-subsection span-2">
                <h3>Location</h3>
                <p>Add the business address for local context and Google Maps lookup.</p>
              </div>
              <label className="span-2">
                <span className="field-label-row"><MapPin size={15} /> Business address</span>
                <span className="social-input-row">
                  <input
                    value={overviewDraft.address}
                    onChange={(e) => setOverviewDraft({ ...overviewDraft, address: e.target.value })}
                    placeholder="Street address, city, state"
                  />
                  {overviewDraft.address && (
                    <a className="inline-visit-button" href={mapsUrl(overviewDraft.address)} target="_blank" rel="noreferrer">
                      <ExternalLink size={14} /> Maps
                    </a>
                  )}
                </span>
              </label>

              <div className="overview-subsection span-2">
                <h3>Contact & Online Presence</h3>
                <p>Links used for research, demo inspiration, and client outreach.</p>
              </div>
              <label>
                Phone
                <input
                  value={overviewDraft.phone}
                  onChange={(e) => setOverviewDraft({ ...overviewDraft, phone: e.target.value })}
                />
              </label>
              <label>
                Email
                <input
                  value={overviewDraft.email}
                  onChange={(e) => setOverviewDraft({ ...overviewDraft, email: e.target.value })}
                />
              </label>
              <label>
                <span className="field-label-row"><Globe2 size={15} /> Website</span>
                <span className="social-input-row">
                  <input
                    value={overviewDraft.website}
                    onChange={(e) => setOverviewDraft({ ...overviewDraft, website: e.target.value })}
                    placeholder="https://business.com"
                  />
                  {overviewDraft.website && (
                    <a className="inline-visit-button" href={externalUrl(overviewDraft.website)} target="_blank" rel="noreferrer">
                      <ExternalLink size={14} /> Visit
                    </a>
                  )}
                </span>
              </label>
              <label>
                Instagram
                <input
                  value={overviewDraft.instagram}
                  onChange={(e) => setOverviewDraft({ ...overviewDraft, instagram: e.target.value })}
                  placeholder="https://instagram.com/business"
                />
              </label>
              <label>
                Facebook
                <input
                  value={overviewDraft.facebook}
                  onChange={(e) => setOverviewDraft({ ...overviewDraft, facebook: e.target.value })}
                  placeholder="https://facebook.com/business"
                />
              </label>

              <label className="span-2">
                Main notes
                <textarea
                  value={overviewDraft.notes}
                  onChange={(e) => setOverviewDraft({ ...overviewDraft, notes: e.target.value })}
                />
              </label>

              <div className="workspace-card-footer span-2">
                {overviewDirty && (
                  <button className="secondary-button" type="button" onClick={() => setOverviewDraft(createOverviewDraft(prospect))}>
                    Discard changes
                  </button>
                )}
                <button className="primary-button" type="button" onClick={saveOverview} disabled={!overviewDirty}>
                  Save changes
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Demo Tracker */}
        <section className="panel collapsible-panel workspace-panel">
          <CollapsibleHeader section="demoTracker" title="Demo Tracker" icon={Sparkles} description="Preview URL, demo copy, and follow-up actions." />
          {!collapsedSections.demoTracker && (
            <div className="workspace-section-body demo-tracker-grid">
              <div className="form-stack">
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <label style={{ margin: 0, flex: 1 }}>
                    Demo status
                    <select
                      value={demoDraft.demo_status}
                      onChange={(e) => setDemoDraft({ ...demoDraft, demo_status: e.target.value as DemoStatus })}
                    >
                      {demoStatuses.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </label>
                  <span className={`badge ${prospect.demo_status === "ready" || prospect.demo_status === "sent" || prospect.demo_status === "live" ? "" : "muted"}`} style={{ marginTop: 20 }}>
                    {labelFor(demoStatuses, prospect.demo_status)}
                  </span>
                </div>
                <label>
                  Preview URL
                  <div style={{ display: "flex", gap: 6 }}>
                    <input
                      value={demoDraft.preview_url}
                      onChange={(e) => setDemoDraft({ ...demoDraft, preview_url: e.target.value })}
                      placeholder="/demo/slug or https://..."
                      style={{ flex: 1 }}
                    />
                    {demoDraft.preview_url && (
                      <a
                        className="inline-visit-button"
                        href={demoDraft.preview_url.startsWith("/") ? demoDraft.preview_url : externalUrl(demoDraft.preview_url)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink size={14} /> Open
                      </a>
                    )}
                  </div>
                </label>
                <label>
                  Demo brief
                  <textarea
                    value={demoDraft.demo_brief}
                    onChange={(e) => setDemoDraft({ ...demoDraft, demo_brief: e.target.value })}
                    placeholder="Brief description of the demo..."
                  />
                </label>
                <label>
                  Demo copy
                  <textarea
                    value={demoDraft.demo_copy}
                    onChange={(e) => setDemoDraft({ ...demoDraft, demo_copy: e.target.value })}
                    placeholder="Hero text, sections, CTAs..."
                  />
                </label>
                <label>
                  Demo notes
                  <textarea
                    value={demoDraft.demo_notes}
                    onChange={(e) => setDemoDraft({ ...demoDraft, demo_notes: e.target.value })}
                    placeholder="Design notes, photo ideas..."
                  />
                </label>
                {prospect.generation_error && (
                  <div className="discovery-error">
                    <AlertTriangle size={16} />
                    <div>
                      <strong>Generation error</strong>
                      <p>{prospect.generation_error}</p>
                    </div>
                  </div>
                )}
                {prospect.generation_provider && (
                  <p className="text-sm text-gray-500">
                    Generated with: {prospect.generation_provider}
                    {prospect.demo_design_summary && ` — ${prospect.demo_design_summary.slice(0, 80)}`}
                  </p>
                )}
              </div>
              <div className="workspace-action-card">
                <h3>Demo actions</h3>
                <p>Generate, preview, copy, and send the demo website.</p>
                <div className="workspace-card-footer stacked">
                  {/* Generate Demo button */}
                  {(!prospect.demo_site_html || prospect.demo_status === "not_started") && (
                    <button
                      className="primary-button full-width"
                      type="button"
                      disabled={demoGenerating}
                      onClick={handleGenerateDemo}
                    >
                      {demoGenerating ? (
                        <><Loader2 size={16} className="spin" /> Generating demo…</>
                      ) : (
                        <><Hammer size={16} /> Generate Demo</>
                      )}
                    </button>
                  )}

                  {/* Preview demo */}
                  {prospect.demo_site_html && (
                    <>
                      <a
                        className="secondary-button full-width"
                        href={getDemoLink(prospect)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink size={16} /> Preview Demo
                      </a>
                      <button
                        className="secondary-button full-width"
                        type="button"
                        onClick={handleCopyDemoLink}
                      >
                        <Copy size={16} /> {demoCopied ? "Link Copied!" : "Copy Demo Link"}
                      </button>
                      {prospect.demo_status === "ready" && (
                        <button
                          className="secondary-button full-width"
                          type="button"
                          onClick={() =>
                            patch({
                              demo_status: "ready" as DemoStatus,
                            } as Partial<Prospect>)
                          }
                        >
                          <CheckCircle size={16} /> Mark Ready
                        </button>
                      )}
                    </>
                  )}

                  {/* Regenerate */}
                  {prospect.demo_site_html && prospect.demo_status !== "building" && (
                    <button
                      className="secondary-button full-width"
                      type="button"
                      disabled={demoGenerating}
                      onClick={handleGenerateDemo}
                    >
                      {demoGenerating ? (
                        <><Loader2 size={16} className="spin" /> Regenerating…</>
                      ) : (
                        <><Hammer size={16} /> Regenerate Demo</>
                      )}
                    </button>
                  )}

                  <button className="primary-button full-width" type="button" onClick={saveDemo} disabled={!demoDirty}>
                    Save demo tracker
                  </button>
                  <button className="secondary-button full-width" type="button" onClick={handleMarkDemoSent}>
                    <Send size={16} /> Mark Sent + Follow Up
                  </button>
                  {demoDirty && (
                    <button className="secondary-button full-width" type="button" onClick={() => setDemoDraft(createDemoDraft(prospect))}>
                      Discard unsaved changes
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Outreach */}
        <section className="panel collapsible-panel workspace-panel">
          <CollapsibleHeader section="outreach" title="Outreach" icon={Send} description="Generate and send a personalized outreach message." />
          {!collapsedSections.outreach && (
            <div className="workspace-section-body form-stack">
              {!outreachState.body ? (
                <div className="workspace-action-card">
                  <h3>Generate outreach message</h3>
                  <p>Creates a personalized email using the business name, owner, and demo preview URL.</p>
                  <div className="workspace-card-footer">
                    <button
                      className="primary-button full-width"
                      type="button"
                      disabled={outreachState.generating}
                      onClick={handleGenerateOutreach}
                    >
                      {outreachState.generating ? (
                        <><Loader2 size={16} className="spin" /> Generating…</>
                      ) : (
                        <><Send size={16} /> Generate Outreach Message</>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <label>
                    Subject
                    <input
                      value={outreachState.subject}
                      onChange={(e) => setOutreachState((s) => ({ ...s, subject: e.target.value }))}
                    />
                  </label>
                  <label>
                    Message
                    <textarea
                      value={outreachState.body}
                      onChange={(e) => setOutreachState((s) => ({ ...s, body: e.target.value }))}
                      style={{ minHeight: 140 }}
                    />
                  </label>
                  {outreachState.error && (
                    <div className="discovery-error">
                      <AlertTriangle size={16} />
                      <div>
                        <strong>Error</strong>
                        <p>{outreachState.error}</p>
                      </div>
                    </div>
                  )}
                  <div className="workspace-card-footer">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={handleCopyOutreach}
                    >
                      <Copy size={16} /> {outreachState.copied ? "Copied!" : "Copy to Clipboard"}
                    </button>
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={handleGenerateOutreach}
                    >
                      <Send size={16} /> Regenerate
                    </button>
                    <button
                      className="primary-button"
                      type="button"
                      onClick={handleSendOutreach}
                      disabled={!outreachState.body.trim()}
                    >
                      <Send size={16} /> Send & Mark Sent
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </section>

        {/* Client Details + Proposal pair */}
        <div className="workspace-card-pair">
          {/* Client Details */}
          <section className="panel collapsible-panel workspace-panel equal-panel">
            <CollapsibleHeader section="clientDetails" title="Client Details" icon={BriefcaseBusiness} description="Package, pricing, dual pricing model." />
            {!collapsedSections.clientDetails && (
              <div className="workspace-section-body form-stack">
                {prospect.status !== "won" && (
                  <button className="primary-button full-width" type="button" onClick={handleConvertToClient}>
                    <BriefcaseBusiness size={16} /> Convert to Client
                  </button>
                )}

                {/* Dual pricing model toggle */}
                <div className="pricing-toggle">
                  <label className={`pricing-option ${clientDraft.package_type === "Website, Handled" ? "active" : ""}`}>
                    <input
                      type="radio"
                      name="package_type"
                      value="Website, Handled"
                      checked={clientDraft.package_type === "Website, Handled"}
                      onChange={(e) => {
                        setClientDraft({
                          ...clientDraft,
                          package_type: e.target.value,
                          setup_fee: "99",
                          monthly_price: "99",
                        });
                      }}
                    />
                    <div>
                      <strong>Website, Handled</strong>
                      <span>$99 setup + $99/mo</span>
                    </div>
                  </label>
                  <label className={`pricing-option ${clientDraft.package_type === "Website, Owned" ? "active" : ""}`}>
                    <input
                      type="radio"
                      name="package_type"
                      value="Website, Owned"
                      checked={clientDraft.package_type === "Website, Owned"}
                      onChange={(e) => {
                        setClientDraft({
                          ...clientDraft,
                          package_type: e.target.value,
                          setup_fee: "1500",
                          monthly_price: "",
                        });
                      }}
                    />
                    <div>
                      <strong>Website, Owned</strong>
                      <span>$1,500–$2,500 one-time</span>
                    </div>
                  </label>
                </div>

                {clientDraft.package_type === "Website, Handled" && (
                  <div className="workspace-mini-grid">
                    <label>
                      Setup fee
                      <input
                        type="number"
                        min="0"
                        value={clientDraft.setup_fee}
                        onChange={(e) => setClientDraft({ ...clientDraft, setup_fee: e.target.value })}
                      />
                    </label>
                    <label>
                      Monthly price
                      <input
                        type="number"
                        min="0"
                        value={clientDraft.monthly_price}
                        onChange={(e) => setClientDraft({ ...clientDraft, monthly_price: e.target.value })}
                      />
                    </label>
                  </div>
                )}

                {clientDraft.package_type === "Website, Owned" && (
                  <label>
                    One-time price ($1,500–$2,500)
                    <input
                      type="number"
                      min="0"
                      value={clientDraft.setup_fee}
                      onChange={(e) => setClientDraft({ ...clientDraft, setup_fee: e.target.value })}
                    />
                  </label>
                )}

                <label>
                  Add-ons
                  <input
                    value={clientDraft.add_ons}
                    onChange={(e) => setClientDraft({ ...clientDraft, add_ons: e.target.value })}
                    placeholder="Booking, contact form, online store"
                  />
                </label>
                <label>
                  Live URL
                  <input
                    value={clientDraft.live_url}
                    onChange={(e) => setClientDraft({ ...clientDraft, live_url: e.target.value })}
                    placeholder="https://clientsite.com"
                  />
                </label>
                <label>
                  Client notes
                  <textarea
                    value={clientDraft.client_notes}
                    onChange={(e) => setClientDraft({ ...clientDraft, client_notes: e.target.value })}
                    placeholder="Billing notes, launch notes..."
                  />
                </label>
                <div className="workspace-card-footer">
                  {clientDirty && (
                    <button className="secondary-button" type="button" onClick={() => setClientDraft(createClientDraft(prospect))}>
                      Discard changes
                    </button>
                  )}
                  <button className="primary-button" type="button" onClick={saveClient} disabled={!clientDirty}>
                    Save client details
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Proposal */}
          <section className="panel collapsible-panel workspace-panel equal-panel">
            <CollapsibleHeader section="proposal" title="Proposal" icon={FileText} description="Draft, send, and track proposals." />
            {!collapsedSections.proposal && (
              <div className="workspace-section-body form-stack">
                <label>
                  Proposal status
                  <select
                    value={proposalDraft.proposal_status}
                    onChange={(e) => setProposalDraft({ ...proposalDraft, proposal_status: e.target.value as ProposalStatus })}
                  >
                    {proposalStatuses.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Proposal notes
                  <textarea
                    value={proposalDraft.proposal_notes}
                    onChange={(e) => setProposalDraft({ ...proposalDraft, proposal_notes: e.target.value })}
                    placeholder="Proposal details, terms, timeline..."
                  />
                </label>
                <div className="workspace-card-footer stacked">
                  {proposalDirty && (
                    <button className="secondary-button full-width" type="button" onClick={() => setProposalDraft(createProposalDraft(prospect))}>
                      Discard proposal changes
                    </button>
                  )}
                  <button className="primary-button full-width" type="button" onClick={saveProposal} disabled={!proposalDirty}>
                    Save proposal status
                  </button>
                  <button className="secondary-button full-width" type="button" onClick={handleMarkProposalSent}>
                    <Send size={16} /> Mark Sent + Follow Up
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Activity & Notes */}
        <section className="panel collapsible-panel workspace-panel">
          <CollapsibleHeader section="activityNotes" title="Activity & Notes" icon={MessageSquareText} description="Log calls, DMs, emails, and follow-up notes." />
          {!collapsedSections.activityNotes && (
            <div className="workspace-section-body">
              <form className="activity-form workspace-activity-form" onSubmit={handleAddActivity}>
                <select value={activityType} onChange={(e) => setActivityType(e.target.value)}>
                  {["Note", "Call", "Email", "DM", "Meeting", "Demo", "Follow-up", "Proposal", "Client"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a quick note..."
                />
                <button className="primary-button" type="submit" disabled={!note.trim()}>
                  Add Note
                </button>
              </form>

              <div className="timeline workspace-timeline">
                {prospectActivities.length === 0 ? (
                  <p className="text-gray-500">No activity yet.</p>
                ) : (
                  prospectActivities.map((activity) => (
                    <article className="timeline-item" key={activity.id}>
                      <div>
                        <strong>{activity.type}</strong>
                        <span>{new Date(activity.created_at).toLocaleString()}</span>
                        <button
                          className="icon-danger-button"
                          type="button"
                          onClick={() =>
                            setConfirmDialog({
                              title: "Delete note?",
                              message: "This removes the activity from the timeline.",
                              confirmLabel: "Delete note",
                              onConfirm: async () => {
                                setConfirmDialog(null);
                                await deleteActivity(activity.id);
                              },
                            })
                          }
                          aria-label={`Delete ${activity.type} activity`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <p>{activity.note}</p>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}
        </section>

        {/* Danger Zone */}
        <section className="panel danger-zone workspace-danger-zone">
          <div className="workspace-panel-header-static">
            <span className="workspace-section-icon danger">
              <AlertTriangle size={18} />
            </span>
            <div>
              <p className="eyebrow">Danger zone</p>
              <h2>Delete prospect</h2>
              <p>Deletes this prospect and its saved activities from the OS.</p>
            </div>
          </div>
          <button
            className="danger-button"
            type="button"
            onClick={() =>
              setConfirmDialog({
                title: "Delete prospect?",
                message: `This permanently deletes ${prospect.business_name} and all saved notes and activities.`,
                confirmLabel: "Delete prospect",
                requireText: prospect.business_name,
                onConfirm: async () => {
                  setConfirmDialog(null);
                  await deleteProspect(prospect.id);
                  navigate("/prospects");
                },
              })
            }
          >
            <Trash2 size={16} /> Delete prospect
          </button>
        </section>
      </div>

      {/* Dialogs */}
      <ConfirmDialog
        open={Boolean(confirmDialog)}
        title={confirmDialog?.title || ""}
        message={confirmDialog?.message || ""}
        confirmLabel={confirmDialog?.confirmLabel}
        requireText={confirmDialog?.requireText}
        tone="danger"
        onCancel={() => setConfirmDialog(null)}
        onConfirm={confirmDialog?.onConfirm || (() => {})}
      />
      <ConfirmDialog
        open={Boolean(unsavedDialog)}
        title={unsavedDialog?.title || ""}
        message={unsavedDialog?.message || ""}
        confirmLabel={unsavedDialog?.confirmLabel || "Discard changes"}
        cancelLabel="Keep editing"
        tone="danger"
        onCancel={() => setUnsavedDialog(null)}
        onConfirm={unsavedDialog?.onConfirm || (() => {})}
      />
    </div>
  );
}
