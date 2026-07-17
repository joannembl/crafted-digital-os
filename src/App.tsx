import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { ProspectsPage } from "./features/prospects/ProspectsPage";
import { ProspectWorkspacePage } from "./features/prospects/ProspectWorkspacePage";
import { DemoBuilderPage } from "./features/demos/DemoBuilderPage";
import { DiscoveryPage } from "./features/discovery/DiscoveryPage";
import { ProposalCenterPage } from "./features/proposals/ProposalCenterPage";
import { OutreachPage } from "./features/outreach/OutreachPage";
import { ClientsPage } from "./features/clients/ClientsPage";
import { RemindersPage } from "./features/reminders/RemindersPage";
import { SettingsPage } from "./features/settings/SettingsPage";

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="prospects" element={<ProspectsPage />} />
        <Route path="prospects/:slug" element={<ProspectWorkspacePage />} />
        <Route path="discover" element={<DiscoveryPage />} />
        <Route path="demo-builder" element={<DemoBuilderPage />} />
        <Route path="proposals" element={<ProposalCenterPage />} />
        <Route path="outreach" element={<OutreachPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="reminders" element={<RemindersPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
