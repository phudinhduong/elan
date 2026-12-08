/* eslint-disable @next/next/no-html-link-for-pages -- plain anchors mirror the source site's full page loads */
"use client";

import { useMemo, useState } from "react";
import { SiteShell, StockBadge, buildOrderMessage, normalize, useFadeUp, useSite, varieties, type Variety } from "./shared";

const IMG = "/sites/thtfarm/images/";

export function ThtFarmPage() {
  return <SiteShell><Home /></SiteShell>;
}

function Home() {
  const { lang, t, openZalo } = useSite();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ name: "", email: "", interest: "", quantity: "", message: "" });
  const [sent, setSent] = useState(false);
  const vname = (v: Variety) => (lang === "vi" ? v.name_vi : v.name);

  const shown = useMemo(() => {
    const q = normalize(query.trim());
    return q ? varieties.filter((v) => [v.id, v.name, v.name_vi].some((s) => normalize(s).includes(q))) : varieties;
  }, [query]);
  useFadeUp(shown);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    openZalo(buildOrderMessage(form));
    setSent(true);
  };

  const field = (k: keyof typeof form) => ({
    value: form[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm({ ...form, [k]: e.target.value }),
  });

  return (
    <>
      <section id="hero">
        <div className="hero-bg">{/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMG + "Queen.jpg"} alt="Pink Queen phalaenopsis orchid in bloom" />
        </div>
        <div className="hero-text-overlay" />
        <div className="hero-right-vignette" />
        <div className="hero-text fade-up">
          <p className="hero-eyebrow">{t("hero.eyebrow")}</p>
          <h1 className="hero-title"><span>{t("hero.title")}</span><br /><em>{t("hero.title.em")}</em></h1>
          <p className="hero-desc">{t("hero.desc")}</p>
          <div className="hero-actions">
            <a className="btn-primary" href="/varieties">{t("hero.browseVarieties")}</a>
            <a href="#care" className="btn-ghost">{t("hero.careGuide")}</a>
          </div>
        </div>
        <div className="hero-image-col"><div className="orchid-label">Elan</div></div>
        <div className="scroll-hint"><div className="scroll-hint-line" />Scroll</div>
      </section>

      <section id="varieties">
        <div className="varieties-header fade-up">
          <div>
            <p className="section-eyebrow">{t("varieties.eyebrow")}</p>
            <h2 className="section-title"><span>{t("varieties.title")}</span> <em>{t("varieties.title.em")}</em></h2>
          </div>
          <a href="#contact" className="btn-ghost" style={{ color: "var(--bark)", borderColor: "rgba(45,36,24,0.3)" }}>{t("varieties.requestCustom")}</a>
        </div>
        <div className="varieties-search fade-up">
          <input type="search" className="varieties-search-input" autoComplete="off" value={query}
            onChange={(e) => setQuery(e.target.value)} placeholder={t("catalog.search.placeholder")}
            aria-label="Search varieties by code or name" />
        </div>
        <div className="varieties-grid">
          {shown.length === 0 && <p className="catalog-empty">{t("catalog.search.noresults")}</p>}
          {shown.map((v) => {
            const badge = lang === "vi" && v.badge_vi ? v.badge_vi : v.badge;
            return (
              <a key={v.id} href={`/variety.html?id=${v.id}`} className="variety-card fade-up">
                <div className="card-image">
                  {v.image
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={v.image} alt={v.name} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} loading="lazy" />
                    : <div className={`card-image-fill ${v.fill}`} />}
                  {badge && <span className="card-badge">{badge}</span>}
                </div>
                <div className="card-body">
                  <p className="card-variety">{v.species}</p>
                  <h3 className="card-name">{vname(v)}</h3>
                  <p className="card-desc">{lang === "vi" ? v.shortDesc_vi : v.shortDesc}</p>
                  <div className="card-footer">
                    <span className="card-btn">{t("varieties.viewDetails")}</span>
                    <StockBadge id={v.id} />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      <section id="about">
        <div className="about-image-wrap fade-up">
          <div className="about-img-block">{/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={IMG + "Farm.jpg"} alt="Our greenhouse" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 4 }} />
          </div>
          <div className="about-stat">
            <div className="stat-number">{t("about.stat.number")}</div>
            <div className="stat-label">{t("about.stat.label")}</div>
          </div>
        </div>
        <div className="about-text fade-up">
          <p className="section-eyebrow">{t("about.eyebrow")}</p>
          <h2 className="section-title"><span>{t("about.title")}</span> <em>{t("about.title.em")}</em></h2>
          <p className="about-body">{t("about.body1")}</p>
          <p className="about-body">{t("about.body2")}</p>
          <p className="about-body">{t("about.body3")}</p>
          <div className="about-highlights">
            {[1, 2, 3].map((i) => (
              <div className="highlight" key={i}>
                <div className="highlight-title">{t(`about.highlight${i}.title`)}</div>
                <div className="highlight-value">{t(`about.highlight${i}.value`)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="care">
        <p className="section-eyebrow">{t("care.eyebrow")}</p>
        <h2 className="section-title"><span>{t("care.title")}</span> <em>{t("care.title.em")}</em></h2>
        <div className="care-grid">
          {([["☀", "light"], ["💧", "watering"], ["🌡", "temperature"], ["🌿", "feeding"]] as const).map(([icon, k]) => (
            <div className="care-item fade-up" key={k}>
              <div className="care-icon">{icon}</div>
              <h3 className="care-item-title">{t(`care.${k}.title`)}</h3>
              <p className="care-item-desc">{t(`care.${k}.desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="contact">
        <div className="contact-grid fade-up">
          <div>
            <div className="contact-header">
              <p className="section-eyebrow">{t("contact.eyebrow")}</p>
              <h2 className="section-title"><span>{t("contact.title")}</span> <em>{t("contact.title.em")}</em></h2>
              <p className="contact-intro">{t("contact.intro")}</p>
            </div>
            <form className="contact-form" onSubmit={submit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">{t("contact.form.name")}</label>
                  <input type="text" id="name" required placeholder={t("contact.form.name.placeholder")} {...field("name")} />
                </div>
                <div className="form-group">
                  <label htmlFor="email">{t("contact.form.email")}</label>
                  <input type="email" id="email" required placeholder={t("contact.form.email.placeholder")} {...field("email")} />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="interest">{t("contact.form.interest")}</label>
                <select id="interest" {...field("interest")}>
                  <option value="">{t("contact.form.interest.placeholder")}</option>
                  {varieties.map((v) => <option key={v.id} value={vname(v)}>{vname(v)}</option>)}
                  <option value={t("contact.form.interest.wedding")}>{t("contact.form.interest.wedding")}</option>
                  <option value={t("contact.form.interest.wholesale")}>{t("contact.form.interest.wholesale")}</option>
                  <option value={t("contact.form.interest.general")}>{t("contact.form.interest.general")}</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="quantity">{t("contact.form.quantity")}</label>
                <input type="text" id="quantity" placeholder={t("contact.form.quantity.placeholder")} {...field("quantity")} />
              </div>
              <div className="form-group">
                <label htmlFor="message">{t("contact.form.message")}</label>
                <textarea id="message" placeholder={t("contact.form.message.placeholder")} {...field("message")} />
              </div>
              <button type="submit" className="form-submit" style={sent ? { background: "#4a6741" } : undefined}>
                {sent ? t("contact.form.sent") : t("contact.form.send")}
              </button>
              <p className="form-note">{t("contact.form.zaloNote")}</p>
            </form>
          </div>
          <div className="map-panel">
            <div>
              <p className="map-eyebrow">{t("map.eyebrow")}</p>
              <h2 className="map-title"><span>{t("map.title")}</span> <em>{t("map.title.em")}</em></h2>
            </div>
            {/* Hidden: map/address/email still point to THT — restore once Elan's are known.
            <div className="map-frame">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3906.715437005614!2d108.43386467692076!3d11.714555888497113!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317139ad03a9c611%3A0x3d310cb5cbf9f7ec!2sTHT%20FARM%20JSC!5e0!3m2!1sen!2sus!4v1776192802085!5m2!1sen!2sus"
                allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Elan Orchid Farm location map" />
            </div>
            <Row icon="📍" label={t("map.address.label")}><span dangerouslySetInnerHTML={{ __html: t("map.address.value") }} /></Row>
            */}
            <div className="map-details">
              <Row icon="📞" label={t("map.hotline.label")}><a href="tel:+84922696969">0922 696 969</a></Row>
              <Row icon="🕐" label={t("map.visits.label")}>{t("map.visits.value")}</Row>
              <Row icon="🌿" label={t("map.shipping.label")}>{t("map.shipping.value")}</Row>
              {/* <Row icon="✉️" label={t("map.email.label")}><a href="mailto:info@thtfarm.com">info@thtfarm.com</a></Row>
              <a className="map-directions" target="_blank" rel="noopener"
                href="https://www.google.com/maps/search/?api=1&query=Thôn+Lạc+Thạnh,+Đơn+Dương,+Lâm+Đồng,+Vietnam">{t("map.directions")}</a> */}
            </div>
          </div>
        </div>
      </section>

    </>
  );
}

function Row({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className="map-detail-row">
      <div className="map-detail-icon">{icon}</div>
      <div>
        <div className="map-detail-label">{label}</div>
        <div className="map-detail-value">{children}</div>
      </div>
    </div>
  );
}
