import { Link } from "react-router-dom";
import { Trophy, DollarSign, ExternalLink } from "lucide-react";
import { useProspects } from "../prospects/ProspectsContext";

export function ClientsPage() {
  const { prospects, slugForProspect } = useProspects();
  const clients = prospects.filter((p) => p.status === "won");

  const totalMRR = clients
    .filter((p) => p.package_type === "Website, Handled")
    .reduce((sum, p) => sum + (p.monthly_price || 0), 0);

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Clients</p>
          <h1>Your Clients</h1>
          <p className="text-gray-400">
            All won prospects with active websites and recurring revenue.
          </p>
        </div>
      </header>

      <section className="card-grid">
        <article className="metric-card">
          <Trophy size={22} />
          <strong className="metric-value">{clients.length}</strong>
          <span className="metric-label">Total Clients</span>
        </article>
        <article className="metric-card">
          <DollarSign size={22} />
          <strong className="metric-value">${totalMRR}</strong>
          <span className="metric-label">Monthly Recurring Revenue</span>
        </article>
      </section>

      <section className="panel">
        <h2>Client list</h2>
        {clients.length === 0 ? (
          <div className="empty-state">
            <p className="text-gray-500">No clients yet. Convert prospects by marking them as "Won" in the workspace.</p>
          </div>
        ) : (
          <div className="client-list mt-4">
            {clients.map((client) => (
              <div className="client-card" key={client.id}>
                <div>
                  <Link to={`/prospects/${slugForProspect(client)}`}>
                    <strong>{client.business_name}</strong>
                  </Link>
                  <p className="text-gray-400 text-sm mt-1">
                    {client.package_type}
                    {client.monthly_price ? ` · $${client.monthly_price}/mo` : ""}
                    {client.setup_fee && client.package_type === "Website, Owned"
                      ? ` · $${client.setup_fee} one-time`
                      : ""}
                  </p>
                </div>
                <div className="client-actions">
                  {client.live_url && (
                    <a
                      className="secondary-button"
                      href={/^https?:\/\//i.test(client.live_url) ? client.live_url : `https://${client.live_url}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink size={16} /> Live site
                    </a>
                  )}
                  <Link className="primary-button" to={`/prospects/${slugForProspect(client)}`}>
                    View workspace
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
