// Salon/Barber template — sleek, clean, elegant
import type { TemplateInput } from "./restaurantCafe";

function esc(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getServices(input: TemplateInput): string[] {
  const cat = input.category.toLowerCase();
  if (cat.includes("barber") || cat.includes("barbershop")) {
    return [
      "Classic cuts & fades",
      "Hot towel shaves",
      "Beard grooming & styling",
      "Hair treatments & coloring",
    ];
  }
  return [
    "Haircuts & styling",
    "Color & highlights",
    "Nail care & manicures",
    "Skincare & facials",
  ];
}

export function generate(input: TemplateInput): { html: string; css: string; summary: string } {
  const name = esc(input.business_name || "Local Salon");
  const category = esc(input.category || "Salon");
  const phone = esc(input.phone || "");
  const address = esc(input.address || "");
  const services = getServices(input);
  const tagline = input.creative_direction
    ? esc(input.creative_direction.slice(0, 120))
    : `Look and feel your best at ${name}`;
  const about = input.business_context
    ? esc(input.business_context.slice(0, 300))
    : `${name} is a modern ${category.toLowerCase()} where style meets comfort. Our talented team brings out your best look in a relaxing, welcoming environment.`;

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
      <span class="logo-mark">✦</span>
      <span class="brand-name">${name}</span>
    </a>
    <nav aria-label="Main">
      <a href="#services">Services</a>
      <a href="#about">About</a>
      <a href="#contact">Book</a>
    </nav>
  </div>
</header>

<main id="top">
  <section class="hero">
    <div class="shell hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">${category}</p>
        <h1>${tagline}</h1>
        <p class="lede">${about.slice(0, 150)}</p>
        <div class="actions">
          ${phone ? `<a class="btn primary" href="tel:${phone}">📞 Book Now</a>` : `<a class="btn primary" href="#contact">Book Now</a>`}
          <a class="btn secondary" href="#services">Our Services</a>
        </div>
      </div>
      <div class="hero-visual">
        <span class="hero-kicker">${input.google_rating ? `★ ${input.google_rating} · ${input.google_review_count || 0} reviews` : "Premium service"}</span>
        <strong>Where your style story begins.</strong>
      </div>
    </div>
  </section>

  <section id="services" class="section shell">
    <div class="section-head">
      <p class="eyebrow">Our expertise</p>
      <h2>Signature Services</h2>
      <p>Every service is tailored to you — because great style is personal.</p>
    </div>
    <div class="services-grid">
      ${services.map((s, i) => `
      <article class="service-card">
        <span class="card-icon">${["✂", "💇", "✨", "🌿"][i] || "◆"}</span>
        <h3>${esc(s)}</h3>
        <p>Professional care and attention to detail in every appointment.</p>
      </article>`).join("")}
    </div>
    <div class="cta-bar">
      <a class="btn primary" href="#contact">Schedule Your Visit →</a>
    </div>
  </section>

  <section id="about" class="section dark">
    <div class="shell about-grid">
      <div class="about-text">
        <p class="eyebrow">About us</p>
        <h2>The ${name} experience</h2>
        <p>${about}</p>
        ${address ? `<p class="address-line">📍 ${esc(address)}</p>` : ""}
      </div>
      <div class="about-highlights">
        <div class="highlight"><span class="hl-num">5+</span><span>Years of excellence</span></div>
        <div class="highlight"><span class="hl-num">1K+</span><span>Happy clients</span></div>
        <div class="highlight"><span class="hl-num">4</span><span>Master stylists</span></div>
        <div class="highlight"><span class="hl-num">100%</span><span>Satisfaction</span></div>
      </div>
    </div>
  </section>

  <section id="contact" class="section shell">
    <div class="contact-card">
      <div>
        <p class="eyebrow">Get in touch</p>
        <h2>Ready for a new look?</h2>
        <p class="lede">Book an appointment or drop by. We can't wait to meet you.</p>
      </div>
      <div class="contact-details">
        ${phone ? `<a href="tel:${phone}" class="contact-link">📞 ${phone}</a>` : ""}
        ${input.email ? `<a href="mailto:${esc(input.email)}" class="contact-link">✉️ ${esc(input.email)}</a>` : ""}
        ${address ? `<span class="contact-link">📍 ${esc(address)}</span>` : ""}
        ${input.instagram ? `<a href="https://instagram.com/${esc(input.instagram.replace("@", ""))}" target="_blank" rel="noreferrer" class="contact-link">📷 @${esc(input.instagram.replace("@", ""))}</a>` : ""}
      </div>
    </div>
  </section>
</main>

<footer class="shell">
  <p>Demo generated by Crafted Digital · ${name} preview site</p>
</footer>
</body>
</html>`;

  return { html, css: cssText, summary: `Salon/Barber demo for ${input.business_name} — sleek dark theme, services grid, booking CTA, stylist highlights.` };
}

const cssText = `:root {
  --bg: #f9f6f4; --card: #ffffff; --panel: #2b2024;
  --text: #2b2024; --muted: #7a6c73; --accent: #c08497;
  --accent2: #b68b5f; --dark: #1a1418;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  color: var(--text); background: var(--bg);
  scroll-behavior: smooth;
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; line-height: 1.65; }
a { color: inherit; text-decoration: none; }
.preview-bar {
  background: linear-gradient(90deg, var(--accent), var(--accent2));
  color: #fff; text-align: center; padding: 10px 18px;
  font-size: 13px; font-weight: 700; letter-spacing: .03em;
}
.shell { width: min(1100px, calc(100% - 36px)); margin: 0 auto; }
.site-header { position: sticky; top: 0; z-index: 10; background: rgba(249,246,244,.94); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(192,132,151,.15); }
.site-header .shell { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; }
.brand { display: flex; align-items: center; gap: 10px; }
.logo-mark { font-size: 26px; color: var(--accent); }
.brand-name { font-weight: 800; font-size: 22px; letter-spacing: -.03em; }
nav { display: flex; gap: 22px; font-weight: 600; font-size: 15px; color: var(--muted); }
nav a:hover { color: var(--accent); }
.hero { padding: 60px 0 80px; position: relative; overflow: hidden; }
.hero:before { content: ""; position: absolute; top: -60px; right: -60px; width: 400px; height: 400px; border-radius: 50%; background: radial-gradient(circle, rgba(192,132,151,.15), transparent 70%); }
.hero-grid { position: relative; display: grid; grid-template-columns: 1.1fr .9fr; gap: 36px; align-items: center; }
.eyebrow { text-transform: uppercase; letter-spacing: .18em; font-size: 11px; font-weight: 800; color: var(--accent); margin: 0 0 10px; }
.hero h1 { font-size: clamp(38px, 6vw, 68px); line-height: .94; letter-spacing: -.05em; margin: 0 0 16px; font-weight: 300; }
.lede { font-size: 18px; color: var(--muted); max-width: 520px; margin: 0 0 24px; }
.actions { display: flex; gap: 12px; flex-wrap: wrap; }
.btn { display: inline-flex; align-items: center; gap: 6px; border-radius: 8px; padding: 14px 24px; font-weight: 700; font-size: 15px; transition: all .15s; }
.btn.primary { background: var(--accent); color: #fff; border: 0; }
.btn.primary:hover { background: #a86d80; }
.btn.secondary { background: transparent; color: var(--text); border: 2px solid var(--accent); }
.btn.secondary:hover { background: var(--accent); color: #fff; }
.hero-visual { min-height: 360px; border-radius: 24px; background: linear-gradient(135deg, var(--dark), var(--panel) 50%, var(--accent)); box-shadow: 0 30px 70px rgba(43,32,36,.18); padding: 28px; display: flex; flex-direction: column; justify-content: flex-end; gap: 14px; color: #fff; }
.hero-kicker { align-self: flex-start; background: rgba(255,255,255,.15); backdrop-filter: blur(8px); border-radius: 8px; padding: 8px 14px; font-weight: 700; font-size: 13px; }
.hero-visual strong { font-size: clamp(24px, 3.5vw, 38px); line-height: 1.05; max-width: 440px; font-weight: 300; }
.section { padding: 70px 0; }
.section.dark { background: var(--dark); color: #fff; }
.section.dark .eyebrow { color: var(--accent); }
.section.dark .lede, .section.dark .address-line { color: rgba(255,255,255,.65); }
.section-head { text-align: center; margin-bottom: 36px; }
.section-head h2 { font-size: clamp(30px, 4.5vw, 52px); letter-spacing: -.04em; margin: 8px 0; font-weight: 300; }
.section-head p { color: var(--muted); font-size: 17px; max-width: 540px; margin: 0 auto; }
.services-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.service-card { background: var(--card); border: 1px solid rgba(192,132,151,.12); border-radius: 20px; padding: 24px; text-align: center; transition: transform .15s, box-shadow .15s; }
.service-card:hover { transform: translateY(-4px); box-shadow: 0 20px 48px rgba(192,132,151,.1); }
.card-icon { font-size: 32px; display: block; margin-bottom: 12px; }
.service-card h3 { font-size: 17px; margin: 0 0 6px; }
.service-card p { color: var(--muted); font-size: 14px; margin: 0; }
.cta-bar { text-align: center; margin-top: 28px; }
.about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; align-items: center; }
.about-text h2 { font-size: clamp(30px, 4.5vw, 52px); letter-spacing: -.04em; margin: 8px 0; font-weight: 300; }
.about-text p { font-size: 17px; }
.address-line { margin-top: 14px; font-weight: 700; color: var(--accent); }
.about-highlights { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.highlight { background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.1); border-radius: 16px; padding: 20px; display: grid; gap: 4px; }
.hl-num { font-size: 28px; font-weight: 300; color: var(--accent); }
.highlight span:last-child { font-size: 14px; color: rgba(255,255,255,.6); }
.contact-card { background: var(--card); border: 1px solid rgba(192,132,151,.12); border-radius: 28px; padding: 34px; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: center; }
.contact-card h2 { font-size: clamp(30px, 4.5vw, 52px); letter-spacing: -.04em; margin: 8px 0; font-weight: 300; }
.contact-details { display: grid; gap: 10px; }
.contact-link { display: flex; align-items: center; gap: 8px; background: var(--bg); border: 1px solid rgba(192,132,151,.1); border-radius: 12px; padding: 14px 16px; font-weight: 600; font-size: 15px; color: var(--accent); word-break: break-all; }
footer { text-align: center; padding: 30px 0 40px; color: var(--muted); font-size: 14px; }
@media (max-width: 900px) {
  .hero-grid, .about-grid, .contact-card { grid-template-columns: 1fr; }
  .services-grid { grid-template-columns: repeat(2, 1fr); }
  .about-highlights { grid-template-columns: repeat(2, 1fr); }
  nav { display: none; }
  .hero-visual { min-height: 260px; }
}
@media (max-width: 600px) {
  .services-grid { grid-template-columns: 1fr; }
  .hero { padding: 40px 0 50px; }
  .shell { width: min(100% - 24px, 1100px); }
}`;
