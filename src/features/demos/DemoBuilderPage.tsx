import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Hammer,
  ExternalLink,
  CheckCircle,
  Send,
  Loader2,
  Eye,
  Copy,
  Clock,
} from "lucide-react";
import { useProspects } from "../prospects/ProspectsContext";
import type { Prospect, DemoStatus } from "../../lib/types";
import { labelFor } from "../prospects/prospectOptions";
import { generateDemoHybrid } from "../../lib/demoGenerator";
import { previewDemoHybrid, copyDemoBlobUrl, getDemoBlobUrl } from "../../lib/previewDemo";

const demoStatuses = [
  { value: "not_started", label: "Not Started" },
  { value: "building", label: "Building" },
  { value: "ready", label: "Ready" },
  { value: "sent", label: "Sent" },
  { value: "live", label: "Live" },
] as const;

type Tab = "queue" | "ready";

export function DemoBuilderPage() {
  const { prospects, updateProspect, addActivity, slugForProspect } =
    useProspects();
  const [activeTab, setActiveTab] = useState<Tab>("queue");
  const [generating, setGenerating] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState<string | null>(null);

  const queueProspects = useMemo(
    () =>
      prospects.filter(
        (p) =>
          p.demo_status === "not_started" || p.demo_status === "building"
      ),
    [prospects]
  );

  const readyProspects = useMemo(
    () =>
      prospects.filter(
        (p) => p.demo_status === "ready" || p.demo_status === "sent"
      ),
    [prospects]
  );

  async function generateDemo(prospect: Prospect) {
    setGenerating((prev) => new Set(prev).add(prospect.id));

    try {
      // Set status to building
      await updateProspect(prospect.id, {
        demo_status: "building" as DemoStatus,
      } as Partial<Prospect>);

      // Generate client-side (with server fallback via hybrid)
      const data = await generateDemoHybrid(prospect);

      // Update prospect with generated demo
      await updateProspect(prospect.id, {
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
      const message =
        err instanceof Error ? err.message : "Unknown generation error";
      await updateProspect(prospect.id, {
        demo_status: "not_started" as DemoStatus,
        generation_error: message,
      } as Partial<Prospect>);
    } finally {
      setGenerating((prev) => {
        const next = new Set(prev);
        next.delete(prospect.id);
        return next;
      });
    }
  }

  async function markReady(prospect: Prospect) {
    await updateProspect(prospect.id, {
      demo_status: "ready" as DemoStatus,
    } as Partial<Prospect>);
    await addActivity(prospect.id, {
      type: "Demo",
      note: "Demo marked as ready.",
    });
  }

  async function markSent(prospect: Prospect) {
    await updateProspect(prospect.id, {
      demo_status: "sent" as DemoStatus,
      demo_last_sent: new Date().toISOString(),
      status: "contacted",
      next_follow_up: new Date(Date.now() + 2 * 86400000)
        .toISOString()
        .slice(0, 10),
    } as Partial<Prospect>);
    await addActivity(prospect.id, {
      type: "Demo",
      note: "Demo marked as sent. Follow-up in 2 days.",
    });
  }

  function getDemoLink(prospect: Prospect): string {
    if (prospect.preview_url) return prospect.preview_url;
    const slug = slugForProspect(prospect);
    return `/demo/${slug}`;
  }

  function handleOpenPreview(prospect: Prospect) {
    const slug = slugForProspect(prospect);
    if (!previewDemoHybrid(slug)) {
      // Fallback: open server-side route (works when server is running)
      window.open(getDemoLink(prospect), "_blank", "noopener,noreferrer");
    }
  }

  function handleCopyDemoLink(prospect: Prospect) {
    const slug = slugForProspect(prospect);
    // Try Blob URL first, fall back to the server-style URL
    const blobUrl = getDemoBlobUrl(slug);
    (blobUrl
      ? navigator.clipboard.writeText(blobUrl)
      : copyDemoBlobUrl(slug)
    ).then(() => {
      setCopied(slug);
      setTimeout(() => setCopied(null), 2000);
    }).catch(() => {
      // Clipboard API may fail — copy the server route as fallback
      const url = `${window.location.origin}${getDemoLink(prospect)}`;
      navigator.clipboard.writeText(url).then(() => {
        setCopied(slug);
        setTimeout(() => setCopied(null), 2000);
      });
    });
  }

  function statusBadge(status: string) {
    const colors: Record<string, string> = {
      not_started: "muted",
      building: "muted",
      ready: "",
      sent: "",
      live: "",
    };
    return (
      <span className={`badge ${colors[status] || ""}`}>
        {labelFor(demoStatuses as unknown as { value: string; label: string }[], status)}
      </span>
    );
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Demo Builder</p>
          <h1>Demo Studio</h1>
          <p className="text-gray-400">
            Generate, preview, and send professional demo websites for your
            prospects.
          </p>
        </div>
      </header>

      {/* Tab bar */}
      <div className="discovery-tab-bar">
        <button
          className={`discovery-tab ${activeTab === "queue" ? "active" : ""}`}
          onClick={() => setActiveTab("queue")}
        >
          <Clock size={15} />
          Demo Queue
          <span className="badge muted">{queueProspects.length}</span>
        </button>
        <button
          className={`discovery-tab ${activeTab === "ready" ? "active" : ""}`}
          onClick={() => setActiveTab("ready")}
        >
          <CheckCircle size={15} />
          Ready Demos
          <span className="badge muted">{readyProspects.length}</span>
        </button>
      </div>

      {/* Queue Tab */}
      {activeTab === "queue" && (
        <section className="panel">
          <h2>Demo Queue</h2>
          <p className="text-gray-400 mb-4">
            Prospects waiting for a demo. Click "Generate Demo" to build a
            professional preview site from a template.
          </p>
          {queueProspects.length === 0 ? (
            <div className="empty-state py-4">
              <p className="text-gray-500">
                No prospects in the demo queue. Add prospects first.
              </p>
              <Link className="primary-button mt-4" to="/prospects">
                Go to Prospects
              </Link>
            </div>
          ) : (
            <div className="table-list mt-4">
              {queueProspects.map((prospect) => {
                const isGenerating = generating.has(prospect.id);
                const slug = slugForProspect(prospect);
                return (
                  <div className="prospect-row" key={prospect.id}>
                    <div>
                      <strong>{prospect.business_name}</strong>
                      <span>{prospect.category || "No category"}</span>
                    </div>
                    <span className="badge muted">
                      {labelFor(demoStatuses as unknown as { value: string; label: string }[], prospect.demo_status)}
                    </span>
                    <span className="text-sm text-gray-500">
                      {prospect.generation_error ? (
                        <span className="text-red-400">
                          {prospect.generation_error.slice(0, 40)}
                        </span>
                      ) : prospect.demo_site_html ? (
                        "Has HTML stored"
                      ) : (
                        "No demo yet"
                      )}
                    </span>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                      {prospect.demo_site_html && (
                        <>
                          <Link
                            className="secondary-button"
                            to={`/prospects/${slug}`}
                            style={{ fontSize: "0.82rem", padding: "8px 12px" }}
                          >
                            <Eye size={14} /> Preview
                          </Link>
                          <button
                            className="secondary-button"
                            type="button"
                            style={{ fontSize: "0.82rem", padding: "8px 12px" }}
                            onClick={() => markReady(prospect)}
                          >
                            <CheckCircle size={14} /> Ready
                          </button>
                        </>
                      )}
                      <button
                        className="primary-button"
                        type="button"
                        style={{ fontSize: "0.82rem", padding: "8px 12px" }}
                        disabled={isGenerating}
                        onClick={() => generateDemo(prospect)}
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 size={14} className="spin" /> Building…
                          </>
                        ) : (
                          <>
                            <Hammer size={14} /> Generate Demo
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Ready Tab */}
      {activeTab === "ready" && (
        <section className="panel">
          <h2>Ready Demos</h2>
          <p className="text-gray-400 mb-4">
            Demos that are ready to preview or send to prospects.
          </p>
          {readyProspects.length === 0 ? (
            <div className="empty-state py-4">
              <p className="text-gray-500">No ready demos yet.</p>
            </div>
          ) : (
            <div className="table-list mt-4">
              {readyProspects.map((prospect) => {
                const slug = slugForProspect(prospect);
                return (
                  <div className="prospect-row" key={prospect.id}>
                    <div>
                      <strong>{prospect.business_name}</strong>
                      <span>{prospect.category || "No category"}</span>
                    </div>
                    {statusBadge(prospect.demo_status)}
                    <span className="text-sm text-gray-500">
                      {prospect.demo_last_sent
                        ? `Sent ${new Date(prospect.demo_last_sent).toLocaleDateString()}`
                        : "Not yet sent"}
                    </span>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                      <button
                        className="secondary-button"
                        type="button"
                        style={{ fontSize: "0.82rem", padding: "8px 12px" }}
                        onClick={() => handleOpenPreview(prospect)}
                      >
                        <ExternalLink size={14} /> Open
                      </button>
                      <button
                        className="secondary-button"
                        type="button"
                        style={{ fontSize: "0.82rem", padding: "8px 12px" }}
                        onClick={() => handleCopyDemoLink(prospect)}
                      >
                        <Copy size={14} />{" "}
                        {copied === slug ? "Copied!" : "Copy Link"}
                      </button>
                      {prospect.demo_status !== "sent" && (
                        <button
                          className="primary-button"
                          type="button"
                          style={{ fontSize: "0.82rem", padding: "8px 12px" }}
                          onClick={() => markSent(prospect)}
                        >
                          <Send size={14} /> Mark Sent
                        </button>
                      )}
                      <Link
                        className="secondary-button"
                        to={`/prospects/${slug}`}
                        style={{ fontSize: "0.82rem", padding: "8px 12px" }}
                      >
                        <Eye size={14} /> Workspace
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Info panel */}
      <section className="panel">
        <h2>How it works</h2>
        <div className="quick-actions" style={{ marginTop: 12 }}>
          <div className="action-card" style={{ cursor: "default" }}>
            <span style={{ fontSize: 24 }}>1</span>
            <span>Add a prospect with business name, category, and contact info</span>
          </div>
          <div className="action-card" style={{ cursor: "default" }}>
            <span style={{ fontSize: 24 }}>2</span>
            <span>
              Click "Generate Demo" — the OS picks the right template
              automatically
            </span>
          </div>
          <div className="action-card" style={{ cursor: "default" }}>
            <span style={{ fontSize: 24 }}>3</span>
            <span>
              Preview the demo, copy the link, and send to the prospect
            </span>
          </div>
          <div className="action-card" style={{ cursor: "default" }}>
            <span style={{ fontSize: 24 }}>4</span>
            <span>
              Mark as sent when the prospect has the link, and follow up
            </span>
          </div>
        </div>
        <p className="text-gray-400 text-sm mt-4">
          Templates are selected based on category: Restaurant/Café, Salon/Barber, Auto/Contractor, or Default. Each demo is a complete, standalone HTML page with the prospect's actual business info.
        </p>
      </section>
    </div>
  );
}
