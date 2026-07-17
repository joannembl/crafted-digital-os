import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Rocket,
  Trophy,
  DollarSign,
  Plus,
  Search,
  TrendingUp,
} from "lucide-react";
import { useProspects } from "../prospects/ProspectsContext";
import { prospectStatuses } from "../prospects/prospectOptions";

function isDue(date: string | null): boolean {
  if (!date) return false;
  return new Date(`${date}T23:59:59`) <= new Date();
}

function isOverdue(date: string | null): boolean {
  if (!date) return false;
  return new Date(`${date}T23:59:59`) < new Date();
}

export function DashboardPage() {
  const { prospects, activities, slugForProspect } = useProspects();

  const totalProspects = prospects.length;
  const demosSent = prospects.filter(
    (p) => p.demo_status === "sent" || p.demo_status === "live"
  ).length;
  const clientsWon = prospects.filter((p) => p.status === "won").length;
  const mrr = prospects
    .filter((p) => p.status === "won" && p.package_type === "Website, Handled")
    .reduce((sum, p) => sum + (p.monthly_price || 0), 0);

  const statsCards = [
    { label: "Total Prospects", value: totalProspects, icon: Users, color: "text-blue-400", bg: "bg-blue-500/10" },
    { label: "Demos Sent", value: demosSent, icon: Rocket, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "Clients Won", value: clientsWon, icon: Trophy, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "MRR", value: `$${mrr}`, icon: DollarSign, color: "text-violet-400", bg: "bg-violet-500/10" },
  ];

  const pipelineCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const status of prospectStatuses) {
      counts[status.value] = prospects.filter((p) => p.status === status.value).length;
    }
    return counts;
  }, [prospects]);

  const followUpsDue = useMemo(
    () =>
      prospects.filter(
        (p) => isDue(p.next_follow_up) && !["won", "lost"].includes(p.status)
      ),
    [prospects]
  );

  const recentActivities = useMemo(() => activities.slice(0, 5), [activities]);

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Crafted Digital OS</h1>
          <p className="text-gray-400">
            Your agency command center — find prospects, build demos, and close deals.
          </p>
        </div>
        <div className="header-actions">
          <Link className="secondary-button" to="/reminders">
            <TrendingUp size={16} /> Reminders
          </Link>
          <Link className="primary-button" to="/prospects">
            <Plus size={16} /> Add Prospect
          </Link>
        </div>
      </header>

      {/* Stats cards */}
      <section className="card-grid">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <article className="metric-card" key={card.label}>
              <div className={`metric-icon ${card.bg} ${card.color}`}>
                <Icon size={22} />
              </div>
              <strong className="metric-value">{card.value}</strong>
              <span className="metric-label">{card.label}</span>
            </article>
          );
        })}
      </section>

      {/* Pipeline summary */}
      <section className="panel">
        <h2>Pipeline Summary</h2>
        <div className="pipeline-bar">
          {prospectStatuses.map((status) => {
            const count = pipelineCounts[status.value] || 0;
            const pct = totalProspects ? Math.round((count / totalProspects) * 100) : 0;
            return (
              <div key={status.value} className="pipeline-stage">
                <div className="pipeline-stage-header">
                  <span className="badge">{status.label}</span>
                  <strong>{count}</strong>
                </div>
                <div className="pipeline-track">
                  <div
                    className={`pipeline-fill pipeline-${status.value}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Follow-ups + Recent Activity */}
      <div className="dashboard-grid">
        <section className="panel">
          <div className="section-title-row">
            <h2>Follow-ups Due</h2>
            <Link to="/reminders">View all</Link>
          </div>
          <div className="mini-list">
            {followUpsDue.length === 0 ? (
              <p className="text-gray-500">No follow-ups due today.</p>
            ) : (
              followUpsDue.map((prospect) => (
                <Link
                  to={`/prospects/${slugForProspect(prospect)}`}
                  key={prospect.id}
                  className="mini-list-item"
                >
                  <strong>{prospect.business_name}</strong>
                  <span className={isOverdue(prospect.next_follow_up) ? "text-red-400" : ""}>
                    {prospect.next_follow_up}
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="panel">
          <h2>Recent Activity</h2>
          <div className="mini-list">
            {recentActivities.length === 0 ? (
              <p className="text-gray-500">No recent activity.</p>
            ) : (
              recentActivities.map((activity) => {
                const prospect = prospects.find((p) => p.id === activity.prospect_id);
                return (
                  <Link
                    to={`/prospects/${prospect ? slugForProspect(prospect) : activity.prospect_id}`}
                    key={activity.id}
                    className="mini-list-item"
                  >
                    <strong>
                      {activity.type} · {prospect?.business_name || "Prospect"}
                    </strong>
                    <span>{activity.note}</span>
                  </Link>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Quick Actions */}
      <section className="panel">
        <h2>Quick Actions</h2>
        <div className="quick-actions">
          <Link className="action-card" to="/prospects">
            <Plus size={22} />
            <span>Add Prospect</span>
          </Link>
          <Link className="action-card" to="/discover">
            <Search size={22} />
            <span>Discover Prospects</span>
          </Link>
          <Link className="action-card" to="/demo-builder">
            <Rocket size={22} />
            <span>Build Demo</span>
          </Link>
          <Link className="action-card" to="/clients">
            <Trophy size={22} />
            <span>View Clients</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
