// Restaurant/Cafe template — warm, inviting, cozy feel
export interface TemplateInput {
  business_name: string;
  category: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  instagram: string;
  facebook: string;
  owner_name: string;
  business_context: string;
  creative_direction: string;
  google_rating: number | null;
  google_review_count: number | null;
}

function esc(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getServices(input: TemplateInput): string[] {
  const cat = input.category.toLowerCase();
  if (cat.includes("cafe") || cat.includes("coffee") || cat.includes("tea") || cat.includes("bakery")) {
    return [
      "Handcrafted coffee & espresso drinks",
      "Fresh-baked pastries daily",
      "Seasonal specialty beverages",
      "Cozy dine-in & takeaway",
    ];
  }
  return [
    "Signature dishes & daily specials",
    "Full bar & craft cocktails",
    "Private dining & events",
    "Online ordering & catering",
  ];
}

export function generate(input: TemplateInput): { html: string; css: string; summary: string } {
  const name = esc(input.business_name || "Local Business");
  const category = esc(input.category || "Restaurant");
  const phone = esc(input.phone || "");
  const address = esc(input.address || "");
  const services = getServices(input);
  const tagline = input.creative_direction
    ? esc(input.creative_direction.slice(0, 120))
    : `A warm, welcoming ${category.toLowerCase()} in your neighborhood`;
  const about = input.business_context
    ? esc(input.business_context.slice(0, 300))
    : `${name} is a community-focused ${category.toLowerCase()} dedicated to quality, service, and creating a space where everyone feels at home.`;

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
      <span class="logo-mark">🍽</span>
      <span class="brand-name">${name}</span>
    </a>
    <nav aria-label="Main">
      <a href="#services">Menu</a>
      <a href="#about">About</a>
      <a href="#contact">Visit</a>
    </nav>
  </div>
</header>

<main id="top">
  <section class="hero">
    <div class="shell hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">${category}</p>
        <h1>${tagline}</h1>
        <p class="lede">${about.slice(0, 160)}</p>
        <div class="actions">
          ${phone ? `<a class="btn primary" href="tel:${phone}">📞 Call Now</a>` : `<a class="btn primary" href="#contact">Get in Touch</a>`}
          <a class="btn secondary" href="#services">View Menu</a>
        </div>
      </div>
      <div class="hero-visual">
        <span class="hero-kicker">${input.google_rating ? `★ ${input.google_rating} · ${input.google_review_count || 0} reviews` : "Locally loved"}</span>
        <strong>Fresh, handcrafted, and made with care.</strong>
      </div>
    </div>
  </section>

  <section id="services" class="section shell">
    <div class="section-head">
      <p class="eyebrow">What we offer</p>
      <h2>Our Menu &amp; Services</h2>
      <p>Everything we do is built around quality ingredients and a passion for hospitality.</p>
    </div>
    <div class="services-grid">
      ${services.map((s, i) => `
      <article class="service-card">
        <span class="card-num">0${i + 1}</span>
        <h3>${esc(s.split("&")[0])}</h3>
        <p>${esc(s)}</p>
      </article>`).join("")}
    </div>
  </section>

  <section id="about" class="section alt">
    <div class="shell about-grid">
      <div class="about-text">
        <p class="eyebrow">Our story</p>
        <h2>About ${name}</h2>
        <p>${about}</p>
        ${address ? `<p class="address-line">📍 ${esc(address)}</p>` : ""}
      </div>
      <div class="about-quote">
        <p>"A place where every visit feels like coming home."</p>
        <span>— The ${name} team</span>
      </div>
    </div>
  </section>

  <section id="contact" class="section shell">
    <div class="contact-card">
      <div>
        <p class="eyebrow">Visit us</p>
        <h2>Ready to stop by?</h2>
        <p class="lede">We'd love to welcome you. Find us below or give us a call.</p>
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

  return { html, css: cssText, summary: `Restaurant/Cafe demo for ${input.business_name} — warm palette, menu cards, hero image area, contact section.` };
}

const cssText = `:root {
  --bg: #fdf8f0; --card: #fffbf5; --panel: #f5e6d3;
  --text: #2d1b13; --muted: #7a6455; --accent: #c47f3f;
  --accent2: #8b4e2f; --warm: #e8c89e;
  font-family: Georgia, "Times New Roman", serif;
  color: var(--text); background: var(--bg);
  scroll-behavior: smooth;
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; line-height: 1.65; }
a { color: inherit; text-decoration: none; }
.preview-bar {
  background: linear-gradient(90deg, var(--accent2), var(--accent));
  color: #fff; text-align: center; padding: 10px 18px;
  font-size: 13px; font-weight: 700; letter-spacing: .03em;
}
.shell { width: min(1100px, calc(100% - 36px)); margin: 0 auto; }
.site-header { position: sticky; top: 0; z-index: 10; background: rgba(253,248,240,.92); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(139,78,47,.12); }
.site-header .shell { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; }
.brand { display: flex; align-items: center; gap: 10px; }
.logo-mark { font-size: 28px; }
.brand-name { font-weight: 900; font-size: 22px; letter-spacing: -.03em; color: var(--accent2); }
nav { display: flex; gap: 22px; font-weight: 700; font-size: 15px; color: var(--muted); }
nav a:hover { color: var(--accent2); }
.hero { padding: 60px 0 80px; position: relative; overflow: hidden; }
.hero:before { content: ""; position: absolute; top: -40px; right: -80px; width: 500px; height: 500px; border-radius: 50%; background: radial-gradient(circle, var(--warm) 0, transparent 70%); opacity: .5; }
.hero-grid { position: relative; display: grid; grid-template-columns: 1.1fr .9fr; gap: 36px; align-items: center; }
.eyebrow { text-transform: uppercase; letter-spacing: .15em; font-size: 12px; font-weight: 900; color: var(--accent2); margin: 0 0 10px; }
.hero h1 { font-size: clamp(38px, 6vw, 72px); line-height: .92; letter-spacing: -.05em; margin: 0 0 16px; font-family: Georgia, serif; }
.lede { font-size: 18px; color: var(--muted); max-width: 540px; margin: 0 0 24px; }
.actions { display: flex; gap: 12px; flex-wrap: wrap; }
.btn { display: inline-flex; align-items: center; gap: 6px; border-radius: 999px; padding: 14px 22px; font-weight: 800; font-size: 15px; transition: all .15s; }
.btn.primary { background: var(--accent2); color: #fff; border: 0; box-shadow: 0 12px 32px rgba(139,78,47,.25); }
.btn.primary:hover { background: #6d3b21; }
.btn.secondary { background: #fff; color: var(--accent2); border: 2px solid var(--accent2); }
.btn.secondary:hover { background: var(--accent2); color: #fff; }
.hero-visual { min-height: 360px; border-radius: 40px 40px 40px 12px; background: linear-gradient(135deg, var(--accent2), var(--accent) 60%, var(--warm)); box-shadow: 0 30px 70px rgba(139,78,47,.22); padding: 28px; display: flex; flex-direction: column; justify-content: flex-end; gap: 14px; color: #fff; position: relative; overflow: hidden; }
.hero-visual:after { content: ""; position: absolute; right: -40px; bottom: -60px; width: 200px; height: 200px; border: 2px solid rgba(255,255,255,.25); border-radius: 50%; }
.hero-kicker { align-self: flex-start; background: rgba(255,255,255,.2); backdrop-filter: blur(8px); border-radius: 999px; padding: 8px 14px; font-weight: 800; font-size: 13px; }
.hero-visual strong { font-size: clamp(28px, 4vw, 44px); line-height: .98; max-width: 480px; }
.section { padding: 70px 0; }
.section.alt { background: var(--panel); }
.section-head { text-align: center; margin-bottom: 32px; }
.section-head h2 { font-size: clamp(30px, 4.5vw, 52px); letter-spacing: -.04em; margin: 8px 0; font-family: Georgia, serif; }
.section-head p { color: var(--muted); font-size: 17px; max-width: 580px; margin: 0 auto; }
.services-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.service-card { background: var(--card); border: 1px solid rgba(139,78,47,.12); border-radius: 24px; padding: 22px; min-height: 200px; box-shadow: 0 18px 40px rgba(139,78,47,.06); transition: transform .15s; }
.service-card:hover { transform: translateY(-3px); }
.card-num { font-size: 36px; font-weight: 900; color: var(--accent); font-family: Georgia, serif; }
.service-card h3 { font-size: 18px; margin: 14px 0 8px; }
.service-card p { color: var(--muted); font-size: 14px; margin: 0; }
.about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; align-items: center; }
.about-text h2 { font-size: clamp(30px, 4.5vw, 52px); letter-spacing: -.04em; margin: 8px 0; font-family: Georgia, serif; }
.about-text p { color: var(--muted); font-size: 17px; }
.address-line { margin-top: 14px; font-weight: 700; color: var(--accent2) !important; }
.about-quote { background: linear-gradient(135deg, var(--accent2), var(--accent)); color: #fff; border-radius: 28px; padding: 30px; min-height: 280px; display: flex; flex-direction: column; justify-content: flex-end; }
.about-quote p { font-family: Georgia, serif; font-size: clamp(24px, 3.5vw, 40px); line-height: 1.02; margin: 0; color: #fff; }
.about-quote span { margin-top: 10px; font-size: 14px; opacity: .85; }
.contact-card { background: var(--card); border: 1px solid rgba(139,78,47,.12); border-radius: 32px; padding: 34px; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: center; }
.contact-card h2 { font-size: clamp(30px, 4.5vw, 52px); letter-spacing: -.04em; margin: 8px 0; font-family: Georgia, serif; }
.contact-details { display: grid; gap: 10px; }
.contact-link { display: flex; align-items: center; gap: 8px; background: var(--bg); border: 1px solid rgba(139,78,47,.1); border-radius: 14px; padding: 14px 16px; font-weight: 700; font-size: 15px; color: var(--accent2); word-break: break-all; }
footer { text-align: center; padding: 30px 0 40px; color: var(--muted); font-size: 14px; }
@media (max-width: 900px) {
  .hero-grid, .about-grid, .contact-card { grid-template-columns: 1fr; }
  .services-grid { grid-template-columns: repeat(2, 1fr); }
  nav { display: none; }
  .hero-visual { min-height: 260px; }
}
@media (max-width: 600px) {
  .services-grid { grid-template-columns: 1fr; }
  .service-card { min-height: auto; }
  .hero { padding: 40px 0 50px; }
  .shell { width: min(100% - 24px, 1100px); }
}`;
