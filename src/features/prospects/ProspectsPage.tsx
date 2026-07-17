import { Link } from "react-router-dom";
import { FilterX, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { useProspects } from "./ProspectsContext";
import {
  demoStatuses,
  labelFor,
  prospectStatuses,
} from "./prospectOptions";
import type { Prospect, ProspectStatus } from "../../lib/types";

function emptyForm(): Partial<Prospect> {
  return {
    business_name: "",
    owner_name: "",
    category: "",
    phone: "",
    email: "",
    address: "",
    website: "",
    instagram: "",
    facebook: "",
    status: "research",
    demo_status: "not_started",
    next_follow_up: null,
    notes: "",
    package_type: "",
    monthly_price: null,
    setup_fee: null,
  };
}

function hasFormChanges(form: Partial<Prospect>): boolean {
  return JSON.stringify(form) !== JSON.stringify(emptyForm());
}

export function ProspectsPage() {
  const { prospects, createProspect, loading, slugForProspect } = useProspects();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [demoStatusFilter, setDemoStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Prospect>>(emptyForm);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const businessNameRef = useRef<HTMLInputElement>(null);
  const formHasChanges = hasFormChanges(form);

  useEffect(() => {
    if (!showForm) return;
    const timer = setTimeout(() => businessNameRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [showForm]);

  useEffect(() => {
    if (!showForm) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      handleCancel();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showForm, formHasChanges]);

  function resetForm() {
    setForm(emptyForm());
    setShowDiscardDialog(false);
  }

  function openForm() {
    resetForm();
    setShowForm(true);
  }

  function closeForm() {
    resetForm();
    setShowForm(false);
  }

  function handleCancel() {
    if (formHasChanges) {
      setShowDiscardDialog(true);
      return;
    }
    closeForm();
  }

  const categoryOptions = useMemo(() => {
    const cats = prospects
      .map((p) => p.category?.trim())
      .filter(Boolean)
      .filter((c, i, arr) => arr.findIndex((x) => x.toLowerCase() === c.toLowerCase()) === i)
      .sort((a, b) => a.localeCompare(b));
    return cats;
  }, [prospects]);

  const hasActiveFilters =
    query || statusFilter !== "all" || demoStatusFilter !== "all" || categoryFilter !== "all";

  function clearFilters() {
    setQuery("");
    setStatusFilter("all");
    setDemoStatusFilter("all");
    setCategoryFilter("all");
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return prospects.filter((p) => {
      const searchable = [
        p.business_name,
        p.owner_name,
        p.category,
        p.address,
        p.phone,
        p.email,
        p.website,
        p.instagram,
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !q || searchable.includes(q);
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      const matchesDemoStatus = demoStatusFilter === "all" || p.demo_status === demoStatusFilter;
      const matchesCategory = categoryFilter === "all" || p.category?.toLowerCase() === categoryFilter.toLowerCase();
      return matchesSearch && matchesStatus && matchesDemoStatus && matchesCategory;
    });
  }, [prospects, query, statusFilter, demoStatusFilter, categoryFilter]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.business_name?.trim()) return;
    setSaving(true);
    const result = await createProspect(form);
    setSaving(false);
    if (!result.error) {
      closeForm();
    }
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Prospects</p>
          <h1>Your Lead List</h1>
          <p className="text-gray-400">
            Add businesses, track their demo status, and keep the next follow-up visible.
          </p>
        </div>
        <button className="primary-button" type="button" onClick={openForm}>
          <Plus size={18} /> Add Prospect
        </button>
      </header>

      {/* Add prospect form */}
      {showForm && (
        <section className="panel">
          <h2>Add a Prospect</h2>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Business name *
              <input
                ref={businessNameRef}
                required
                value={form.business_name || ""}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              />
            </label>
            <label>
              Owner name
              <input
                value={form.owner_name || ""}
                onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
              />
            </label>
            <label>
              Category
              <input
                value={form.category || ""}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Cafe, auto shop, salon..."
              />
            </label>
            <label>
              Address
              <input
                value={form.address || ""}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street address, city, state"
              />
            </label>
            <label>
              Website
              <input
                value={form.website || ""}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </label>
            <label>
              Instagram
              <input
                value={form.instagram || ""}
                onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              />
            </label>
            <label>
              Phone
              <input
                value={form.phone || ""}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={form.email || ""}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label>
              Status
              <select
                value={form.status || "research"}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProspectStatus })}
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
                value={form.next_follow_up || ""}
                onChange={(e) => setForm({ ...form, next_follow_up: e.target.value || null })}
              />
            </label>
            <label className="span-2">
              Notes
              <textarea
                value={form.notes || ""}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Why this business is a good fit..."
              />
            </label>
            <div className="form-actions span-2">
              <button className="secondary-button" type="button" onClick={handleCancel}>
                Cancel
              </button>
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Prospect"}
              </button>
            </div>
          </form>
        </section>
      )}

      <ConfirmDialog
        open={showDiscardDialog}
        title="Discard this prospect?"
        message="You have unsaved prospect details. Discarding will clear the form."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        tone="danger"
        onCancel={() => setShowDiscardDialog(false)}
        onConfirm={() => {
          setShowDiscardDialog(false);
          closeForm();
        }}
      />

      {/* Filters + Table */}
      <section className="panel">
        <div className="toolbar prospect-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search prospects..."
            />
          </div>
          <span className="text-gray-400 text-sm">
            {filtered.length} of {prospects.length} prospects
          </span>
        </div>

        <div className="filter-grid">
          <label>
            Status
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              {prospectStatuses.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
          <label>
            Demo Status
            <select value={demoStatusFilter} onChange={(e) => setDemoStatusFilter(e.target.value)}>
              <option value="all">All demo statuses</option>
              {demoStatuses.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
          <label>
            Category
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All categories</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="filter-actions">
          <button
            className="secondary-button"
            type="button"
            onClick={clearFilters}
            disabled={!hasActiveFilters}
          >
            <FilterX size={16} /> Clear filters
          </button>
        </div>

        {loading ? (
          <p className="text-gray-400 py-4">Loading prospects…</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <h2>No prospects yet</h2>
            <p>Add your first business to start the demo-first workflow.</p>
          </div>
        ) : (
          <div className="table-list">
            {filtered.map((prospect) => (
              <Link
                className="prospect-row"
                to={`/prospects/${slugForProspect(prospect)}`}
                key={prospect.id}
              >
                <div>
                  <strong>{prospect.business_name}</strong>
                  <span>{prospect.category || prospect.owner_name || "No category yet"}</span>
                </div>
                <span className="badge">{labelFor(prospectStatuses, prospect.status)}</span>
                <span className="badge muted">Demo: {labelFor(demoStatuses, prospect.demo_status)}</span>
                <span>
                  {prospect.package_type
                    ? `${prospect.package_type}${prospect.monthly_price ? ` · $${prospect.monthly_price}/mo` : ""}`
                    : prospect.next_follow_up
                      ? `Follow up ${prospect.next_follow_up}`
                      : "No follow-up set"}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
