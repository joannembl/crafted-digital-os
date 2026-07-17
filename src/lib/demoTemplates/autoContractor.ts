// Auto Shop / Contractor / Landscaper template — bold, trustworthy, industrial
import type { TemplateInput } from "./restaurantCafe";

function esc(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getServices(input: TemplateInput): string[] {
  const cat = input.category.toLowerCase();
  if (cat.includes("auto") || cat.includes("car") || cat.includes("mechanic") || cat.includes("repair") || cat.includes("tire")) {
    return [
      "Complete diagnostics & repair",
      "Oil changes & routine maintenance",
      "Brake & transmission service",
      "A/C service & inspections",
    ];
  }
  if (cat.includes("landscap") || cat.includes("lawn") || cat.includes("garden")) {
    return [
      "Custom landscape design",
      "Lawn care & maintenance",
      "Hardscaping & patios",
      "Irrigation & drainage",
    ];
  }
  return [
    "Residential & commercial projects",
    "Free estimates & consultations",
    "Licensed & insured work",
    "Quality materials & craftsmanship",
  ];
}

function getCertBadges(input: TemplateInput): string {
  const cat = input.category.toLowerCase();
  if (cat.includes("auto") || cat.includes("car")) {
    return `<span class="cert">🔧 ASE Certified</span><span class="cert">🛡️ Licensed & Insured</span><span class="cert">⭐ Warranty</span>`;
  }
  return `<span class="cert">📋 Licensed</span><span class="cert">🛡️ Fully Insured</span><span class="cert">⭐ Satisfaction Guaranteed</span>`;
}

export function generate(input: TemplateInput): { html: string; css: string; summary: string } {
  const name = esc(input.business_name || "Local Business");
  const category = esc(input.category || "Auto Shop");
  const phone = esc(input.phone || "");
  const address = esc(input.address || "");
  const services = getServices(input);
  const tagline = input.creative_direction
    ? esc(input.creative_direction.slice(0, 120))
    : `Quality work you can trust — every time`;
  const about = input.business_context
    ? esc(input.business_context.slice(0, 300))
    : `${name} is a trusted ${category.toLowerCase()} built on honesty, expertise, and getting the job done right. We treat every project like it's our own.`;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${name} | Demo Website</title>
<style>${cssText}</style>
</head>
<body>
<div class="preview-bar">Preview site designed for ${name} · demo content is placeholder · not yet live</div>

<header class="site-header">
  <div class="shell">
    <a class="brand" href="#top">
      <span class="logo-mark">⚙</span>
      <span class="brand-name">${name}</span>
    </a>
    <nav aria-label="Main">
      <a href="#services">Services</a>
      <a href="#about">About</a>
      <a href="#contact">Contact</a>
    </nav>
    ${phone ? `<a class="header-phone" href="tel:${phone}">📞 ${phone}</a>` : ""}
  </div>
</header>

<main id="top">
  <section class="hero">
    <div class="shell hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">${category}</p>
        <h1>${tagline}</h1>
        <p class="lede">${about.slice(0, 150)}</p>
        <div class="cert-badges">${getCertBadges(input)}</div>
        <div class="actions">
          ${phone ? `<a class="btn primary" href="tel:${phone}">📞 Get Estimate</a>` : `<a class="btn primary" href="#contact">Get Estimate</a>`}
          <a class="btn secondary" href="#services">Our Services</a>
        </div>
      </div>
      <div class="hero-visual">
        <span class="hero-kicker">${input.google_rating ? `★ ${input.google_rating} · ${input.google_review_count || 0} reviews` : "Trusted locally"}</span>
        <strong>Reliable. Professional. Done right.</strong>
      </div>
    </div>
  </section>

  <section id="services" class="section shell">
    <div class="section-head">
      <p class="eyebrow">What we do</p>
      <h2>Services &amp; Expertise</h2>
      <p>From routine work to major projects, we bring the same commitment to every job.</p>
    </div>
    <div class="services-grid">
      ${services.map((s, i) => `
      <article class="service-card">
        <span class="card-num">0${i + 1}</span>
        <h3>${esc(s)}</h3>
        <p>Fast, reliable, and backed by experience.</p>
      </article>`).join("")}
    </div>
    <div class="cta-bar">
      <a class="btn primary" href="#contact">Request a Free Estimate →</a>
    </div>
  </section>

  <section id="about" class="section dark">
    <div class="shell about-grid">
      <div class="about-text">
        <p class="eyebrow">Our story</p>
        <h2>Why ${name}</h2>
        <p>${about}</p>
        ${address ? `<p class="address-line">📍 ${esc(address)}</p>` : ""}
      </div>
      <div class="about-stats">
        <div class="stat"><span class="stat-num">15+</span><span>Years experience</span></div>
        <div class="stat"><span class="stat-num">2K+</span><span>Jobs completed</span></div>
        <div class="stat"><span class="stat-num">24/7</span><span>Emergency service</span></div>
        <div class="stat"><span class="stat-num">100%</span><span>Client satisfaction</span></div>
      </div>
    </div>
  </section>

  <section id="contact" class="section shell">
    <div class="contact-card">
      <div>
        <p class="eyebrow">Let's talk</p>
        <h2>Ready to get started?</h2>
        <p class="lede">Call us today for a free estimate or to schedule your service.</p>
      </div>
      <div class="contact-details">
        ${phone ? `<a href="tel:${phone}" class="contact-link">📞 ${phone}</a>` : ""}
        ${input.email ? `<a href="mailto:${esc(input.email)}" class="contact-link">✉️ ${esc(input.email)}</a>` : ""}
        ${address ? `<span class="contact-link">📍 ${esc(address)}</span>` : ""}
      </div>
    </div>
  </section>
</main>

<footer class="shell">
  <p>Demo generated by Crafted Digital · ${name} preview site</p>
</footer>
</body>
</html>`;

  return { html, css: cssText, summary: `Auto/Contractor demo for ${input.business_name} — bold dark theme, certifications, estimate CTA, trust signals.` };
}

const cssText = `:root {
  --bg: #f5f5f2; --card: #ffffff; --panel: #111827;
  --text: #111827; --muted: #5f6b7a; --accent: #e11d48;
  --accent2: #f59e0b; --dark: #0a0d14;
  font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
  color: var(--text); background: var(--bg);
  scroll-behavior: smooth;
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; line-height: 1.6; }
a { color: inherit; text-decoration: none; }
.preview-bar {
  background: linear-gradient(90deg, var(--accent), var(--accent2));
  color: #fff; text-align: center; padding: 10px 18px;
  font-size: 13px; font-weight: 800; letter-spacing: .03em;
}
.shell { width: min(1100px, calc(100% - 36px)); margin: 0 auto; }
.site-header { position: sticky; top: 0; z-index: 10; background: rgba(245,245,242,.94); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(17,24,39,.08); }
.site-header .shell { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; gap: 16px; }
.brand { display: flex; align-items: center; gap: 10px; }
.logo-mark { font-size: 26px; }
.brand-name { font-weight: 900; font-size: 22px; letter-spacing: -.03em; color: var(--text); }
nav { display: flex; gap: 22px; font-weight: 700; font-size: 15px; color: var(--muted); }
nav a:hover { color: var(--accent); }
.header-phone { font-weight: 800; font-size: 15px; color: var(--accent); white-space: nowrap; }
.hero { padding: 56px 0 80px; position: relative; overflow: hidden; }
.hero:before { content: ""; position: absolute; top: 0; right: 0; width: 50%; height: 100%; background: var(--dark); z-index: -1; }
.hero-grid { position: relative; display: grid; grid-template-columns: 1.1fr .9fr; gap: 36px; align-items: center; }
.eyebrow { text-transform: uppercase; letter-spacing: .14em; font-size: 12px; font-weight: 900; color: var(--accent); margin: 0 0 10px; }
.hero h1 { font-size: clamp(38px, 6.5vw, 74px); line-height: .9; letter-spacing: -.06em; margin: 0 0 16px; font-weight: 900; }
.lede { font-size: 18px; color: var(--muted); max-width: 520px; margin: 0 0 20px; }
.cert-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
.cert { display: inline-flex; align-items: center; gap: 4px; background: #fff; border: 1px solid rgba(17,24,39,.1); border-radius: 8px; padding: 6px 12px; font-weight: 700; font-size: 13px; }
.actions { display: flex; gap: 12px; flex-wrap: wrap; }
.btn { display: inline-flex; align-items: center; gap: 6px; border-radius: 6px; padding: 14px 24px; font-weight: 800; font-size: 15px; transition: all .15s; }
.btn.primary { background: var(--accent); color: #fff; border: 0; }
.btn.primary:hover { background: #c0153b; }
.btn.secondary { background: #fff; color: var(--text); border: 2px solid var(--text); }
.btn.secondary:hover { background: var(--text); color: #fff; }
.hero-visual { min-height: 360px; border-radius: 12px; background: linear-gradient(135deg, var(--accent) 0%, var(--accent2) 100%); box-shadow: 0 30px 70px rgba(225,29,72,.2); padding: 28px; display: flex; flex-direction: column; justify-content: flex-end; gap: 14px; color: #fff; }
.hero-kicker { align-self: flex-start; background: rgba(0,0,0,.2); backdrop-filter: blur(8px); border-radius: 6px; padding: 8px 14px; font-weight: 800; font-size: 13px; }
.hero-visual strong { font-size: clamp(24px, 3.5vw, 38px); line-height: 1.05; max-width: 420px; font-weight: 900; }
.section { padding: 70px 0; }
.section.dark { background: var(--dark); color: #fff; }
.section.dark .eyebrow { color: var(--accent2); }
.section.dark .lede, .section.dark .address-line { color: rgba(255,255,255,.6); }
.section-head { text-align: center; margin-bottom: 36px; }
.section-head h2 { font-size: clamp(30px, 4.5vw, 52px); letter-spacing: -.04em; margin: 8px 0; font-weight: 900; }
.section-head p { color: var(--muted); font-size: 17px; max-width: 540px; margin: 0 auto; }
.services-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.service-card { background: var(--card); border: 1px solid rgba(17,24,39,.08); border-radius: 16px; padding: 24px; transition: transform .15s; }
.service-card:hover { transform: translateY(-4px); }
.card-num { font-size: 38px; font-weight: 900; color: var(--accent); line-height: 1; }
.service-card h3 { font-size: 18px; margin: 14px 0 8px; font-weight: 800; }
.service-card p { color: var(--muted); font-size: 14px; margin: 0; }
.cta-bar { text-align: center; margin-top: 30px; }
.about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; align-items: center; }
.about-text h2 { font-size: clamp(30px, 4.5vw, 52px); letter-spacing: -.04em; margin: 8px 0; font-weight: 900; }
.about-text p { font-size: 17px; }
.address-line { margin-top: 14px; font-weight: 700; color: var(--accent2); }
.about-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.stat { background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08); border-radius: 14px; padding: 20px; display: grid; gap: 4px; }
.stat-num { font-size: 28px; font-weight: 900; color: var(--accent2); }
.stat span:last-child { font-size: 14px; color: rgba(255,255,255,.55); }
.contact-card { background: var(--card); border: 1px solid rgba(17,24,39,.08); border-radius: 24px; padding: 34px; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: center; }
.contact-card h2 { font-size: clamp(30px, 4.5vw, 52px); letter-spacing: -.04em; margin: 8px 0; font-weight: 900; }
.contact-details { display: grid; gap: 10px; }
.contact-link { display: flex; align-items: center; gap: 8px; background: var(--bg); border: 1px solid rgba(17,24,39,.08); border-radius: 12px; padding: 14px 16px; font-weight: 700; font-size: 15px; color: var(--accent); word-break: break-all; }
footer { text-align: center; padding: 30px 0 40px; color: var(--muted); font-size: 14px; }
@media (max-width: 900px) {
  .hero-grid, .about-grid, .contact-card { grid-template-columns: 1fr; }
  .services-grid { grid-template-columns: repeat(2, 1fr); }
  .hero:before { width: 100%; height: 40%; top: auto; bottom: 0; }
  nav { display: none; }
  .hero-visual { min-height: 260px; }
  .about-stats { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 600px) {
  .services-grid { grid-template-columns: 1fr; }
  .hero { padding: 40px 0 50px; }
  .shell { width: min(100% - 24px, 1100px); }
  .cert-badges { flex-direction: column; }
  .cert { justify-content: center; }
}`;
