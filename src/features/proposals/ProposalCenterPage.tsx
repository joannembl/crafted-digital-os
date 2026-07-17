import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Send,
  CheckCircle,
  XCircle,
  Loader2,
  ExternalLink,
  Edit3,
  Clock,
} from "lucide-react";
import { useProspects } from "../prospects/ProspectsContext";
import {
  labelFor,
  proposalStatuses,
  prospectStatuses,
} from "../prospects/prospectOptions";
import type { Prospect, ProposalStatus } from "../../lib/types";
import { generateProposalHybrid } from "../../lib/proposalGenerator";
import { previewDemoHybrid } from "../../lib/previewDemo";

interface ProposalState {
  prospectId: string;
  generating: boolean;
  error: string;
}

const statusBadgeClass: Record<string, string> = {
  not_started: "badge muted",
  drafted: "badge",
  sent: "",
  accepted: "",
  declined: "",
};

function statusBadgeStyle(status: string): React.CSSProperties | undefined {
  if (status === "sent") {
    return { background: "rgba(245,158,11,0.15)", color: "var(--warning)", borderRadius: "999px", padding: "5px 10px", fontSize: "0.78rem", fontWeight: 800, textTransform: "capitalize" };
  }
  if (status === "accepted") {
    return { background: "rgba(34,197,94,0.15)", color: "var(--success)", borderRadius: "999px", padding: "5px 10px", fontSize: "0.78rem", fontWeight: 800, textTransform: "capitalize" };
  }
  if (status === "declined") {
    return { background: "rgba(239,68,68,0.15)", color: "var(--danger)", borderRadius: "999px", padding: "5px 10px", fontSize: "0.78rem", fontWeight: 800, textTransform: "capitalize" };
  }
  return undefined;
}

export function ProposalCenterPage() {
  const { prospects, updateProspect, addActivity, slugForProspect } =
    useProspects();
  const [states, setStates] = useState<Record<string, ProposalState>>({});
  const [sendingStates, setSendingStates] = useState<Record<string, boolean>>({});

  const proposalProspects = prospects.filter(
    (p) =>
      p.proposal_status !== "not_started" ||
      p.status === "proposal" ||
      p.status === "won" ||
      p.demo_status === "ready" ||
      p.demo_status === "sent"
  );

  function getState(prospectId: string): ProposalState {
    return (
      states[prospectId] || { prospectId, generating: false, error: "" }
    );
  }

  function setState(prospectId: string, update: Partial<ProposalState>) {
    setStates((prev) => ({
      ...prev,
      [prospectId]: { ...getState(prospectId), ...update },
    }));
  }

  async function handleGenerateProposal(prospect: Prospect) {
    setState(prospect.id, { generating: true, error: "" });

    try {
      const data = await generateProposalHybrid({
        business_name: prospect.business_name,
        package_type: prospect.package_type,
        monthly_price: prospect.monthly_price ?? undefined,
        setup_fee: prospect.setup_fee ?? undefined,
        add_ons: prospect.add_ons,
        demo_preview_url: prospect.preview_url || "",
      });

      await updateProspect(prospect.id, {
        proposal_status: "drafted" as ProposalStatus,
        proposal_notes: data.body,
      } as Partial<Prospect>);

      await addActivity(prospect.id, {
        type: "Proposal",
        note: `Generated proposal draft for ${prospect.business_name}.`,
      });

      setState(prospect.id, { generating: false, error: "" });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setState(prospect.id, { generating: false, error: message });
    }
  }

  async function handleMarkSent(prospect: Prospect) {
    setSendingStates((prev) => ({ ...prev, [prospect.id]: true }));

    try {
      await updateProspect(prospect.id, {
        proposal_status: "sent" as ProposalStatus,
        proposal_sent_at: new Date().toISOString(),
        status: "proposal",
        next_follow_up: new Date(Date.now() + 3 * 86400000)
          .toISOString()
          .slice(0, 10),
      } as Partial<Prospect>);

      await addActivity(prospect.id, {
        type: "Proposal",
        note: `Marked proposal as sent. Follow-up in 3 days.`,
      });
    } catch (err) {
      // Error handled silently
    } finally {
      setSendingStates((prev) => ({ ...prev, [prospect.id]: false }));
    }
  }

  async function handleMarkAccepted(prospect: Prospect) {
    await updateProspect(prospect.id, {
      proposal_status: "accepted" as ProposalStatus,
      status: "won",
      converted_at: new Date().toISOString(),
    } as Partial<Prospect>);

    await addActivity(prospect.id, {
      type: "Proposal",
      note: `Proposal accepted! ${prospect.business_name} converted to client.`,
    });
  }

  async function handleMarkDeclined(prospect: Prospect) {
    await updateProspect(prospect.id, {
      proposal_status: "declined" as ProposalStatus,
      status: "lost",
    } as Partial<Prospect>);

    await addActivity(prospect.id, {
      type: "Proposal",
      note: `Proposal declined by ${prospect.business_name}.`,
    });
  }

  const grouped: Record<string, Prospect[]> = {
    not_started: [],
    drafted: [],
    sent: [],
    accepted: [],
    declined: [],
  };

  for (const p of proposalProspects) {
    const key = p.proposal_status || "not_started";
    if (grouped[key]) grouped[key].push(p);
  }

  const sections: { key: string; label: string; icon: React.ReactNode }[] = [
    { key: "drafted", label: "Drafted", icon: <Edit3 size={16} /> },
    { key: "sent", label: "Sent", icon: <Send size={16} /> },
    { key: "accepted", label: "Accepted", icon: <CheckCircle size={16} /> },
    { key: "declined", label: "Declined", icon: <XCircle size={16} /> },
    { key: "not_started", label: "Not Started", icon: <FileText size={16} /> },
  ];

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Proposals</p>
          <h1>Proposal Center</h1>
          <p className="text-gray-400">
            Generate, send, and track proposals for prospects in the pipeline.
          </p>
        </div>
      </header>

      {proposalProspects.length === 0 ? (
        <section className="panel">
          <div className="empty-state">
            <FileText size={40} className="text-gray-500" />
            <h2>No proposals yet</h2>
            <p className="text-gray-400">
              Get demos ready for prospects first — then you can generate
              proposals here.
            </p>
            <Link to="/demo-builder" className="primary-button mt-4">
              Go to Demo Builder
            </Link>
          </div>
        </section>
      ) : (
        sections.map((section) => {
          const items = grouped[section.key];
          if (items.length === 0) return null;

          return (
            <section key={section.key} className="panel">
              <div className="section-title-row">
                <h2 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0 }}>
                  {section.icon}
                  {section.label}
                  <span className="badge muted" style={{ marginLeft: 4 }}>
                    {items.length}
                  </span>
                </h2>
              </div>

              <div className="proposal-grid">
                {items.map((prospect) => {
                  const state = getState(prospect.id);
                  const hasProposal = Boolean(prospect.proposal_notes);

                  return (
                    <div key={prospect.id} className="proposal-card">
                      <div className="proposal-card-header">
                        <div>
                          <Link
                            to={`/prospects/${slugForProspect(prospect)}`}
                            style={{ color: "var(--text-primary)", textDecoration: "none" }}
                          >
                            <strong>{prospect.business_name}</strong>
                          </Link>
                          <div className="proposal-card-meta">
                            <span>{prospect.category || "No category"}</span>
                            <span>
                              {prospect.package_type || "No package"}
                            </span>
                            <span>
                              {labelFor(prospectStatuses, prospect.status)}
                            </span>
                          </div>
                        </div>
                        <span
                          className={statusBadgeClass[prospect.proposal_status] || "badge"}
                          style={statusBadgeStyle(prospect.proposal_status)}
                        >
                          {labelFor(proposalStatuses, prospect.proposal_status)}
                        </span>
                      </div>

                      {prospect.proposal_sent_at && (
                        <p className="text-sm text-gray-500" style={{ marginTop: 4 }}>
                          <Clock size={13} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />
                          Sent: {new Date(prospect.proposal_sent_at).toLocaleDateString()}
                        </p>
                      )}

                      {hasProposal && (
                        <div className="proposal-preview">
                          <pre className="proposal-preview-text">
                            {prospect.proposal_notes}
                          </pre>
                        </div>
                      )}

                      {state.error && (
                        <div className="discovery-error" style={{ marginTop: 8 }}>
                          <span style={{ fontSize: 14 }}>⚠</span>
                          <div>
                            <strong>Error</strong>
                            <p>{state.error}</p>
                          </div>
                        </div>
                      )}

                      <div className="proposal-card-actions">
                        {!hasProposal && prospect.proposal_status === "not_started" && (
                          <button
                            className="primary-button"
                            type="button"
                            disabled={state.generating}
                            onClick={() => handleGenerateProposal(prospect)}
                          >
                            {state.generating ? (
                              <>
                                <Loader2 size={14} className="spin" /> Generating…
                              </>
                            ) : (
                              <>
                                <FileText size={14} /> Generate Proposal
                              </>
                            )}
                          </button>
                        )}

                        {hasProposal && prospect.proposal_status === "drafted" && (
                          <>
                            <button
                              className="secondary-button"
                              type="button"
                              onClick={() => handleGenerateProposal(prospect)}
                            >
                              <Edit3 size={14} /> Regenerate
                            </button>
                            <button
                              className="primary-button"
                              type="button"
                              disabled={sendingStates[prospect.id]}
                              onClick={() => handleMarkSent(prospect)}
                            >
                              {sendingStates[prospect.id] ? (
                                <>
                                  <Loader2 size={14} className="spin" /> Sending…
                                </>
                              ) : (
                                <>
                                  <Send size={14} /> Mark as Sent
                                </>
                              )}
                            </button>
                          </>
                        )}

                        {prospect.proposal_status === "sent" && (
                          <>
                            <button
                              className="secondary-button"
                              type="button"
                              style={{ borderColor: "rgba(34,197,94,0.3)", color: "var(--success)" }}
                              onClick={() => handleMarkAccepted(prospect)}
                            >
                              <CheckCircle size={14} /> Accepted
                            </button>
                            <button
                              className="secondary-button"
                              type="button"
                              style={{ borderColor: "rgba(239,68,68,0.3)", color: "var(--danger)" }}
                              onClick={() => handleMarkDeclined(prospect)}
                            >
                              <XCircle size={14} /> Declined
                            </button>
                          </>
                        )}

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
                            <ExternalLink size={14} /> View Demo
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
