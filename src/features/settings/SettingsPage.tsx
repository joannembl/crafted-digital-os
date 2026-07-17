import { useProspects } from "../prospects/ProspectsContext";

export function SettingsPage() {
  const { prospects, activities } = useProspects();

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Settings</p>
          <h1>Workspace Settings</h1>
          <p className="text-gray-400">
            Manage your Crafted Digital OS workspace. Data is stored locally in your browser.
          </p>
        </div>
      </header>

      <section className="panel">
        <h2>Workspace</h2>
        <div className="settings-list">
          <div>
            <span>Business name</span>
            <strong>Crafted Digital</strong>
          </div>
          <div>
            <span>Storage mode</span>
            <strong>Local (browser localStorage)</strong>
          </div>
          <div>
            <span>Total prospects</span>
            <strong>{prospects.length}</strong>
          </div>
          <div>
            <span>Total activities</span>
            <strong>{activities.length}</strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Coming Soon</h2>
        <p className="text-gray-400">
          Cloud sync with Supabase, team invitations, and advanced workspace settings are coming in future updates.
        </p>
      </section>

      <section className="panel">
        <h2>Data Management</h2>
        <p className="text-gray-400 mb-4">
          All data is stored locally in your browser's localStorage under the key{" "}
          <code>crafted-digital-os-data</code>. Clear your browser data to reset the OS.
        </p>
        <button
          className="danger-button"
          type="button"
          onClick={() => {
            if (confirm("This will delete ALL prospects, activities, and settings. This cannot be undone. Continue?")) {
              localStorage.removeItem("crafted-digital-os-data");
              window.location.reload();
            }
          }}
        >
          Reset all data
        </button>
      </section>
    </div>
  );
}
