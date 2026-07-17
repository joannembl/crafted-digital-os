export const prospectStatuses = [
  { value: "research", label: "Research" },
  { value: "demo_ready", label: "Demo Ready" },
  { value: "contacted", label: "Contacted" },
  { value: "proposal", label: "Proposal" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
] as const;

export const demoStatuses = [
  { value: "not_started", label: "Not Started" },
  { value: "building", label: "Building" },
  { value: "ready", label: "Ready" },
  { value: "sent", label: "Sent" },
  { value: "live", label: "Live" },
] as const;

export const proposalStatuses = [
  { value: "not_started", label: "Not Started" },
  { value: "drafted", label: "Drafted" },
  { value: "sent", label: "Sent" },
  { value: "accepted", label: "Accepted" },
  { value: "declined", label: "Declined" },
] as const;

export function labelFor(
  options: readonly { value: string; label: string }[],
  value: string
): string {
  return options.find((o) => o.value === value)?.label || value || "—";
}
