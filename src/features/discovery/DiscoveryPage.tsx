import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Store,
  Star,
  Globe,
  Phone,
  ExternalLink,
  Loader2,
  AlertCircle,
  Info,
  FileDown,
  Check,
  X,
} from "lucide-react";
import { useProspects } from "../prospects/ProspectsContext";

// ---- Types ----

interface GooglePlaceResult {
  business_name: string;
  address: string;
  phone: string;
  website: string;
  category: string;
  google_place_id: string;
  google_maps_url: string;
  google_rating: number | null;
  google_review_count: number | null;
  google_types: string[];
}

interface DiscoveryResponse {
  without_website: GooglePlaceResult[];
  with_website: GooglePlaceResult[];
  demo?: boolean;
  message?: string;
  error?: string;
}

// ---- Constants ----

const CATEGORIES = [
  "Restaurant",
  "Cafe",
  "Salon",
  "Auto Shop",
  "Contractor",
  "Landscaper",
  "Retail",
  "Other",
] as const;

// ---- Helpers ----

function renderStars(rating: number | null): string {
  if (rating === null) return "—";
  const full = Math.floor(rating);
  return "★".repeat(full) + "☆".repeat(5 - full) + ` ${rating.toFixed(1)}`;
}

// ---- Component ----

export function DiscoveryPage() {
  const navigate = useNavigate();
  const { createProspect } = useProspects();

  // Form state
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Restaurant");
  const [customCategory, setCustomCategory] = useState("");

  // Results state
  const [results, setResults] = useState<DiscoveryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [demoMessage, setDemoMessage] = useState<string | null>(null);

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<"without" | "with">("without");

  // Import state
  const [importing, setImporting] = useState(false);
  const [importResults, setImportResults] = useState<{
    success: number;
    errors: string[];
  } | null>(null);

  // Search handler
  const handleSearch = useCallback(async () => {
    const loc = location.trim();
    const cat = customCategory.trim() || category;

    if (!loc) return;

    setLoading(true);
    setError(null);
    setResults(null);
    setDemoMode(false);
    setDemoMessage(null);
    setSelectedIds(new Set());
    setImportResults(null);

    try {
      const res = await fetch("/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location: loc, category: cat }),
      });

      // If the server isn't running (e.g., GitHub Pages), the fetch may return
      // a 404 HTML page or fail. Handle both cases gracefully.
      if (res.status === 404) {
        setError("server_unavailable");
        return;
      }

      const data = (await res.json()) as DiscoveryResponse & {
        demo?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Search failed");
        return;
      }

      if (data.demo) {
        setDemoMode(true);
        setDemoMessage(data.message || null);
      }

      setResults(data);
    } catch (e) {
      // Network error or JSON parse error — likely server unavailable
      setError("server_unavailable");
    } finally {
      setLoading(false);
    }
  }, [location, category, customCategory]);

  // Toggle selection
  const toggleSelect = useCallback((placeId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(placeId)) {
        next.delete(placeId);
      } else {
        next.add(placeId);
      }
      return next;
    });
  }, []);

  // Select all / none
  const selectAll = useCallback(() => {
    const list = activeTab === "without" ? results?.without_website : results?.with_website;
    if (!list) return;
    const noWebsite = activeTab === "without";
    const ids = list
      .filter((r) => noWebsite || r.website)
      .map((r) => r.google_place_id);
    setSelectedIds(new Set(ids));
  }, [activeTab, results]);

  const selectNone = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  // Import selected
  const handleImport = useCallback(async () => {
    const list = results?.without_website || [];
    const toImport = list.filter((r) => selectedIds.has(r.google_place_id));

    if (toImport.length === 0) return;

    setImporting(true);
    setImportResults(null);

    const errors: string[] = [];
    let success = 0;

    for (const biz of toImport) {
      const result = await createProspect({
        business_name: biz.business_name,
        category: biz.category,
        phone: biz.phone,
        address: biz.address,
        google_place_id: biz.google_place_id,
        google_maps_url: biz.google_maps_url,
        google_rating: biz.google_rating,
        google_review_count: biz.google_review_count,
        google_types: biz.google_types,
        google_imported_at: new Date().toISOString(),
        status: "research",
      });

      if (result.error) {
        errors.push(`${biz.business_name}: ${result.error.message}`);
      } else {
        success++;
      }
    }

    setImportResults({ success, errors });
    setImporting(false);
  }, [results, selectedIds, createProspect]);

  // Get current list based on active tab
  const currentList =
    activeTab === "without"
      ? results?.without_website || []
      : results?.with_website || [];

  const isAllSelected =
    currentList.length > 0 &&
    currentList.every((r) => selectedIds.has(r.google_place_id));

  const viewProspects = useCallback(() => {
    navigate("/prospects");
  }, [navigate]);

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Prospect Discovery</p>
          <h1>Discover Prospects</h1>
          <p className="text-gray-400">
            Find local businesses without websites — your next clients.
          </p>
        </div>
      </header>

      {/* Search Form */}
      <section className="panel">
        <h2>Search Criteria</h2>
        <div className="discovery-search-grid">
          <label>
            <MapPin size={14} />
            Location
            <input
              type="text"
              placeholder="e.g. Phoenix, AZ or 85001"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </label>

          <label>
            <Store size={14} />
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          {category === "Other" && (
            <label className="discovery-custom-cat">
              Custom Category
              <input
                type="text"
                placeholder="e.g. Gym, Bakery, Pet Store"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
              />
            </label>
          )}

          <div className="discovery-search-action">
            <button
              className="primary-button full-width"
              type="button"
              onClick={handleSearch}
              disabled={loading || !location.trim()}
            >
              {loading ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <Search size={16} />
              )}
              {loading ? "Searching..." : "Search"}
            </button>
          </div>
        </div>
      </section>

      {/* Demo mode notice */}
      {demoMode && (
        <div className="discovery-notice">
          <Info size={18} />
          <div>
            <strong>Demo Mode</strong>
            <p>
              {demoMessage ||
                "Google Places API key not configured. Showing sample data for testing."}
            </p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error === "server_unavailable" && (
        <section className="panel">
          <div className="discovery-notice" style={{ background: "rgba(245,158,11,0.08)", borderColor: "rgba(245,158,11,0.3)" }}>
            <AlertCircle size={18} style={{ color: "var(--warning)" }} />
            <div>
              <strong>Server Not Available</strong>
              <p>
                Prospect Discovery requires the server to be running. In GitHub
                Pages mode, use the local development server or add prospects
                manually.
              </p>
            </div>
          </div>
          <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
            <Link className="primary-button" to="/prospects">
              <Store size={16} /> Add Prospect Manually
            </Link>
          </div>
        </section>
      )}

      {/* General error state */}
      {error && error !== "server_unavailable" && (
        <div className="discovery-error">
          <AlertCircle size={18} />
          <div>
            <strong>Search Error</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <section className="panel discovery-loading">
          <Loader2 size={32} className="spin" />
          <p>Searching for {category} businesses in {location}...</p>
        </section>
      )}

      {/* Results */}
      {results && !loading && (
        <>
          {/* Tabs */}
          <section className="panel">
            <div className="discovery-tab-bar">
              <button
                type="button"
                className={`discovery-tab ${activeTab === "without" ? "active" : ""}`}
                onClick={() => setActiveTab("without")}
              >
                Without Website
                <span className="badge">{results.without_website.length}</span>
              </button>
              <button
                type="button"
                className={`discovery-tab ${activeTab === "with" ? "active" : ""}`}
                onClick={() => setActiveTab("with")}
              >
                With Website
                <span className="badge">{results.with_website.length}</span>
              </button>
            </div>

            {/* Import actions (only for "without" tab) */}
            {activeTab === "without" && currentList.length > 0 && (
              <div className="discovery-import-bar">
                <div className="discovery-select-actions">
                  <button
                    type="button"
                    className="button-link"
                    onClick={isAllSelected ? selectNone : selectAll}
                  >
                    {isAllSelected ? "Deselect All" : "Select All"}
                  </button>
                  <span className="discovery-selected-count">
                    {selectedIds.size} of {results.without_website.length} selected
                  </span>
                </div>
                <button
                  type="button"
                  className="primary-button"
                  disabled={selectedIds.size === 0 || importing}
                  onClick={handleImport}
                >
                  {importing ? (
                    <Loader2 size={16} className="spin" />
                  ) : (
                    <FileDown size={16} />
                  )}
                  {importing
                    ? "Importing..."
                    : `Import Selected (${selectedIds.size})`}
                </button>
              </div>
            )}

            {/* Import results */}
            {importResults && (
              <div
                className={`discovery-import-result ${
                  importResults.errors.length > 0 ? "has-errors" : "success"
                }`}
              >
                {importResults.errors.length === 0 ? (
                  <>
                    <Check size={18} />
                    <span>
                      Successfully imported {importResults.success} prospect
                      {importResults.success !== 1 ? "s" : ""}.
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={18} />
                    <div>
                      <span>
                        Imported {importResults.success} prospect
                        {importResults.success !== 1 ? "s" : ""} with{" "}
                        {importResults.errors.length} error
                        {importResults.errors.length !== 1 ? "s" : ""}.
                      </span>
                      {importResults.errors.map((err, i) => (
                        <p key={i} className="text-sm text-red-400">
                          {err}
                        </p>
                      ))}
                    </div>
                  </>
                )}
                <button
                  type="button"
                  className="secondary-button"
                  onClick={viewProspects}
                >
                  View Prospects
                </button>
              </div>
            )}

            {/* Results list */}
            {currentList.length === 0 ? (
              <div className="empty-state discovery-empty">
                <Store size={40} />
                <p>No businesses found{activeTab === "without" ? " without websites" : ""}.</p>
              </div>
            ) : (
              <div className="discovery-results">
                {currentList.map((biz) => {
                  const isSelected = selectedIds.has(biz.google_place_id);
                  const isImportable = activeTab === "without";

                  return (
                    <div
                      key={biz.google_place_id}
                      className={`discovery-card ${
                        isImportable && isSelected ? "selected" : ""
                      }`}
                    >
                      {isImportable && (
                        <label className="discovery-checkbox">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(biz.google_place_id)}
                          />
                        </label>
                      )}

                      <div className="discovery-card-body">
                        <div className="discovery-card-header">
                          <strong>{biz.business_name}</strong>
                          <span className="badge">{biz.category}</span>
                        </div>

                        <div className="discovery-card-meta">
                          {biz.address && (
                            <span>
                              <MapPin size={13} />
                              {biz.address}
                            </span>
                          )}
                          {biz.phone && (
                            <span>
                              <Phone size={13} />
                              {biz.phone}
                            </span>
                          )}
                          {biz.google_rating !== null && (
                            <span className="discovery-rating">
                              <Star size={13} />
                              {renderStars(biz.google_rating)}
                              {biz.google_review_count !== null && (
                                <>({biz.google_review_count})</>
                              )}
                            </span>
                          )}
                        </div>

                        {biz.website ? (
                          <span className="discovery-has-website">
                            <Globe size={13} />
                            {biz.website}
                          </span>
                        ) : (
                          <span className="discovery-no-website">
                            <X size={13} />
                            No website
                          </span>
                        )}

                        {biz.google_maps_url && (
                          <a
                            href={biz.google_maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="discovery-maps-link"
                          >
                            <ExternalLink size={13} />
                            View on Google Maps
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      {/* Initial state when no search has been done */}
      {!results && !loading && !error && (
        <section className="panel">
          <div className="empty-state discovery-empty">
            <Search size={48} />
            <h2>Search for Prospects</h2>
            <p>
              Enter a location and category to find local businesses without
              websites. These are your next potential clients.
            </p>
            <p className="text-sm text-gray-500">
              Powered by Google Places API. Results are temporary until imported.
            </p>
            <div style={{ marginTop: 16 }}>
              <Link className="secondary-button" to="/prospects">
                <Store size={16} /> Add Prospect Manually
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
