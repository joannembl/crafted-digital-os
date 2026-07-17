import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Send,
  Mail,
  Copy,
  CheckCircle,
  ExternalLink,
  Loader2,
  Clock,
  Edit3,
} from "lucide-react";
import { useProspects } from "../prospects/ProspectsContext";
import { labelFor, demoStatuses } from "../prospects/prospectOptions";
import type { Prospect, DemoStatus } from "../../lib/types";
import { generateOutreachHybrid } from "../../lib/outreachGenerator";
import { previewDemoHybrid } from "../../lib/previewDemo";

type Tab = "ready" | "sent";

interface ProspectMessage {
  prospectId: string;
  subject: string;
  body: string;
  generating: boolean;
  sending: boolean;
  sent: boolean;
  queued: boolean;
  error: string;
}

export function OutreachPage() {
  const { prospects, updateProspect, addActivity, slugForProspect } = useProspects();
  const [activeTab, setActiveTab] = useState<Tab>("ready");
  const [messages, setMessages] = useState<Record<string, ProspectMessage>>({});

  const readyProspects = prospects.filter(
    (p) => p.demo_status === "ready" || (p.demo_status === "sent" && activeTab === "sent")
  );

  const sentProspects = prospects.filter((p) => p.demo_status === "sent");

  const displayedProspects = activeTab === "ready"
    ? readyProspects.filter((p) => p.demo_status === "ready")
    : sentProspects;

  function getMessage(prospectId: string): ProspectMessage {
    return messages[prospectId] || {
      prospectId,
      subject: "",
      body: "",
      generating: false,
      sending: false,
      sent: false,
      queued: false,
      error: "",
    };
  }

  function setMessage(prospectId: string, update: Partial<ProspectMessage>) {
    setMessages((prev) => ({
      ...prev,
      [prospectId]: { ...getMessage(prospectId), ...update },
    }));
  }

  async function handleGenerateMessage(prospect: Prospect) {
    setMessage(prospect.id, { generating: true, error: "" });

    try {
      const previewUrl = prospect.preview_url
        ? prospect.preview_url.startsWith("/")
          ? `${window.location.origin}${prospect.preview_url}`
          : prospect.preview_url
        : "";

      const data = await generateOutreachHybrid({
        business_name: prospect.business_name,
        owner_name: prospect.owner_name,
        preview_url: previewUrl,
        package_type: prospect.package_type,
        monthly_price: prospect.monthly_price ?? undefined,
        setup_fee: prospect.setup_fee ?? undefined,
        category: prospect.category,
      });

      setMessage(prospect.id, {
        generating: false,
        subject: data.subject,
        body: data.body,
        error: "",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setMessage(prospect.id, { generating: false, error: message });
    }
  }

  async function handleSend(prospect: Prospect) {
    const msg = getMessage(prospect.id);
    if (!msg.body || msg.sending) return;

    setMessage(prospect.id, { sending: true, error: "" });

    try {
      const res = await fetch("/api/send-outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: prospect.email || `${prospect.slug || prospect.id}@outreach.local`,
          subject: msg.subject,
          body: msg.body,
          prospect_slug: prospect.slug || prospect.id,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to queue outreach");
      }

      // Mark demo as sent in prospect
      await updateProspect(prospect.id, {
        demo_status: "sent" as DemoStatus,
        status: "contacted",
        demo_last_sent: new Date().toISOString(),
        next_follow_up: new Date(Date.now() + 2 * 86400000)
          .toISOString()
          .slice(0, 10),
      } as Partial<Prospect>);

      await addActivity(prospect.id, {
        type: "Outreach",
        note: `Outreach message sent and queued for ${prospect.business_name}. Follow-up in 2 days.`,
      });

      setMessage(prospect.id, {
        sending: false,
        sent: true,
        queued: true,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setMessage(prospect.id, { sending: false, error: message });
    }
  }

  function handleCopy(prospectId: string) {
    const msg = getMessage(prospectId);
    const fullText = `Subject: ${msg.subject}\n\n${msg.body}`;
    navigator.clipboard.writeText(fullText);
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Outreach</p>
          <h1>Outreach Center</h1>
          <p className="text-gray-400">
            Generate and send personalized outreach messages to prospects with
            ready demos.
          </p>
        </div>
      </header>

      {/* Tabs */}
      <div className="discovery-tab-bar">
        <button
          className={`discovery-tab ${activeTab === "ready" ? "active" : ""}`}
          onClick={() => setActiveTab("ready")}
        >
          <Mail size={16} />
          Ready to Send
          <span className="badge">{readyProspects.filter((p) => p.demo_status === "ready").length}</span>
        </button>
        <button
          className={`discovery-tab ${activeTab === "sent" ? "active" : ""}`}
          onClick={() => setActiveTab("sent")}
        >
          <CheckCircle size={16} />
          Sent
          <span className="badge muted">{sentProspects.length}</span>
        </button>
      </div>

      {displayedProspects.length === 0 ? (
        <section className="panel">
          <div className="empty-state">
            <Mail size={40} className="text-gray-500" />
            <h2>
              {activeTab === "ready"
                ? "No prospects ready for outreach"
                : "No messages sent yet"}
            </h2>
            <p className="text-gray-400">
              {activeTab === "ready"
                ? "Generate demos for prospects first, then they'll appear here ready for outreach."
                : "Messages you send will appear here with their sent date."}
            </p>
            {activeTab === "ready" && (
              <Link to="/demo-builder" className="primary-button mt-4">
                Go to Demo Builder
              </Link>
            )}
          </div>
        </section>
      ) : (
        <div className="outreach-list">
          {displayedProspects.map((prospect) => {
            const msg = getMessage(prospect.id);
            const hasMessage = Boolean(msg.body);
            const isSent = prospect.demo_status === "sent";

            return (
              <section key={prospect.id} className="panel outreach-card">
                <div className="outreach-card-header">
                  <div className="outreach-prospect-info">
                    <Link
                      to={`/prospects/${slugForProspect(prospect)}`}
                      className="outreach-prospect-name"
                    >
                      <strong>{prospect.business_name}</strong>
                    </Link>
                    <div className="outreach-meta">
                      <span className="badge">
                        {labelFor(demoStatuses, prospect.demo_status)}
                      </span>
                      <span>{prospect.category || "No category"}</span>
                      {prospect.owner_name && (
                        <span>{prospect.owner_name}</span>
                      )}
                      {prospect.email && (
                        <span>{prospect.email}</span>
                      )}
                      {prospect.demo_last_sent && (
                        <span className="outreach-sent-date">
                          <Clock size={13} />
                          Sent {new Date(prospect.demo_last_sent).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="outreach-card-actions">
                    {prospect.preview_url && (
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => {
                          const slug = slugForProspect(prospect);
                          if (!previewDemoHybrid(slug)) {
                            window.open(
                              prospect.preview_url.startsWith("/")
                                ? prospect.preview_url
                                : prospect.preview_url,
                              "_blank",
                              "noopener,noreferrer"
                            );
                          }
                        }}
                      >
                        <ExternalLink size={14} /> Preview Demo
                      </button>
                    )}
                    {!hasMessage && !isSent && (
                      <button
                        className="primary-button"
                        type="button"
                        disabled={msg.generating}
                        onClick={() => handleGenerateMessage(prospect)}
                      >
                        {msg.generating ? (
                          <>
                            <Loader2 size={14} className="spin" /> Generating…
                          </>
                        ) : (
                          <>
                            <Edit3 size={14} /> Generate Message
                          </>
                        )}
                      </button>
                    )}
                    {hasMessage && !isSent && (
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => handleGenerateMessage(prospect)}
                      >
                        <Edit3 size={14} /> Regenerate
                      </button>
                    )}
                  </div>
                </div>

                {msg.error && (
                  <div className="discovery-error" style={{ marginTop: 10 }}>
                    <span style={{ fontSize: 14 }}>⚠</span>
                    <div>
                      <strong>Error</strong>
                      <p>{msg.error}</p>
                    </div>
                  </div>
                )}

                {hasMessage && (
                  <div className="outreach-message-area">
                    <label className="outreach-field">
                      Subject
                      <input
                        value={msg.subject}
                        onChange={(e) =>
                          setMessage(prospect.id, { subject: e.target.value })
                        }
                        disabled={isSent}
                      />
                    </label>
                    <label className="outreach-field">
                      Message
                      <textarea
                        className="outreach-body-textarea"
                        value={msg.body}
                        onChange={(e) =>
                          setMessage(prospect.id, { body: e.target.value })
                        }
                        disabled={isSent}
                      />
                    </label>
                    <div className="outreach-message-actions">
                      <button
                        className="secondary-button"
                        type="button"
                        onClick={() => handleCopy(prospect.id)}
                      >
                        <Copy size={14} /> Copy to Clipboard
                      </button>
                      {!isSent && (
                        <button
                          className="primary-button"
                          type="button"
                          disabled={msg.sending || msg.queued}
                          onClick={() => handleSend(prospect)}
                        >
                          {msg.sending ? (
                            <>
                              <Loader2 size={14} className="spin" /> Sending…
                            </>
                          ) : msg.queued ? (
                            <>
                              <CheckCircle size={14} /> Queued
                            </>
                          ) : (
                            <>
                              <Send size={14} /> Send & Mark Sent
                            </>
                          )}
                        </button>
                      )}
                      {isSent && (
                        <span className="badge" style={{ background: "rgba(34,197,94,0.15)", color: "var(--success)" }}>
                          <CheckCircle size={14} /> Sent
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {!hasMessage && isSent && (
                  <div className="outreach-sent-info">
                    <CheckCircle size={18} style={{ color: "var(--success)" }} />
                    <span>Outreach was sent on {new Date(prospect.demo_last_sent!).toLocaleDateString()}</span>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
