// Client-side proposal generation.
// Same logic as the /api/generate-proposal server endpoint — runs entirely
// in the browser so it works on GitHub Pages.

export interface ProposalResult {
  title: string;
  body: string;
}

export interface ProposalParams {
  business_name: string;
  package_type?: string;
  monthly_price?: number;
  setup_fee?: number;
  add_ons?: string;
  demo_preview_url?: string;
}

export function generateProposal(params: ProposalParams): ProposalResult {
  const { business_name, package_type, monthly_price, setup_fee, add_ons, demo_preview_url } = params;

  const pkg = package_type || 'Website, Handled';
  const monthly = monthly_price ?? 99;
  const setup = setup_fee ?? 99;
  const addOns = add_ons?.trim() ? add_ons : 'None for now';

  const title = `${business_name} Website Proposal`;

  const bodyLines = [
    `## ${business_name} Website Proposal`,
    '',
    `**Recommended package:** ${pkg}`,
  ];

  if (pkg === 'Website, Handled') {
    bodyLines.push(`**Setup fee:** $${setup}`);
    bodyLines.push(`**Monthly service:** $${monthly}/month`);
  } else {
    bodyLines.push(`**One-time price:** $${setup}`);
  }

  bodyLines.push(`**Add-ons:** ${addOns}`);

  if (demo_preview_url?.trim()) {
    bodyLines.push('');
    bodyLines.push(`Demo preview: ${demo_preview_url.trim()}`);
  }

  bodyLines.push('');
  bodyLines.push('### What\'s Included');
  bodyLines.push(`- Clean, mobile-ready website for ${business_name}`);
  bodyLines.push('- Hosting and basic maintenance');
  bodyLines.push('- Small edits and updates');
  bodyLines.push('- Contact-focused layout built to turn visitors into calls or messages');

  if (pkg === 'Website, Handled') {
    bodyLines.push('- Monthly performance check-in');
  }

  bodyLines.push('');
  bodyLines.push('### Next Steps');
  bodyLines.push('1. Confirm the package');
  bodyLines.push('2. Collect final business details and photos');
  bodyLines.push('3. Move the demo toward launch');

  return { title, body: bodyLines.join('\n') };
}

/**
 * Try the server API first, fall back to client-side generation.
 */
export async function generateProposalHybrid(params: ProposalParams): Promise<ProposalResult> {
  try {
    const res = await fetch('/api/generate-proposal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (res.ok) {
      const data = await res.json();
      if (!data.error) {
        return { title: data.title, body: data.body };
      }
    }
  } catch {
    // Server unavailable — fall back to client-side (expected on GitHub Pages)
  }

  return generateProposal(params);
}
