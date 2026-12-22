/* eslint-disable @next/next/no-html-link-for-pages -- plain anchors mirror the source site's full page loads */
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SiteShell, StockBadge, buildOrderMessage, useSite, varieties, type Variety } from "./shared";

export function VarietyDetailPage() {
  return <SiteShell solidNav><Detail /></SiteShell>;
}

function Detail() {
  const { lang, t, tv, openZalo } = useSite();
  const id = useSearchParams().get("id");
  const v = varieties.find((x) => x.id === id);
  const [photo, setPhoto] = useState(0);
  const [ordered, setOrdered] = useState(false);

  useEffect(() => {
    document.title = v ? `${lang === "vi" ? v.name_vi : v.name} — Elan Orchid Farm` : `${t("detail.notfound")} — Elan Orchid Farm`;
  }, [v, lang, t]);

  if (!v) {
    return (
      <div className="detail-hero" id="detailHero">
        <div style={{ padding: "10rem 3rem", textAlign: "center", gridColumn: "1/-1" }}>
          <p style={{ fontSize: "1rem", color: "#9b5e6a", marginBottom: "1rem" }}>{t("detail.notfound")}</p>
          <a href="/varieties" style={{ fontSize: "0.85rem", color: "#2d2418" }}>{t("detail.backAll")}</a>
        </div>
      </div>
    );
  }

  const name = lang === "vi" ? v.name_vi : v.name;
  const badge = lang === "vi" && v.badge_vi ? v.badge_vi : v.badge;
  const photos = v.images?.length ? v.images : v.image ? [v.image] : [];
  const specs = (["pot", "bloom", "light", "care", "watering", "temperature"] as const);
  const related = varieties.filter((x) => x.id !== v.id).slice(0, 3);

  return (
    <>
      <div className="detail-hero" id="detailHero">
        <div className="detail-swatch">
          <div className="swatch-main">
            {photos[photo]
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={photos[photo]} alt={name} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
              : <div className={`card-image-fill ${v.fill}`} />}
            {badge && <span className="card-badge">{badge}</span>}
          </div>
          {photos.length > 1 && (
            <div className="swatch-thumbs">
              {photos.map((src, i) => (
                <button key={src} type="button" className={`swatch-thumb${i === photo ? " active" : ""}`} onClick={() => setPhoto(i)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${name} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-info">
          <a className="detail-back" href="/varieties">{t("detail.back")}</a>
          <p className="detail-species">{tv(v.species)}</p>
          <h1 className="detail-name">{name}</h1>
          <p className="detail-desc">{lang === "vi" ? v.longDesc_vi : v.longDesc}</p>
          <div className="detail-specs">
            {specs.map((k) => (
              <div className="spec" key={k}><span className="spec-label">{t(`detail.spec.${k}`)}</span><span className="spec-value">{tv(v[k])}</span></div>
            ))}
          </div>
          <div className="detail-stock"><StockBadge id={v.id} /></div>
          <div className="detail-actions">
            <button type="button" className="btn-primary" onClick={() => { openZalo(buildOrderMessage(name)); setOrdered(true); }}>
              {ordered ? t("detail.ordered") : t("detail.order")}
            </button>
            <a className="btn-ghost" href="/#contact">{t("detail.enquire")}</a>
          </div>
        </div>
      </div>

      <section className="detail-related">
        <h2 className="section-title"><span>{t("detail.related.title")}</span> <em>{t("detail.related.title.em")}</em></h2>
        <div className="related-grid">
          {related.map((r: Variety) => (
            <a key={r.id} href={`/variety.html?id=${r.id}`} className="related-card">
              <div className="related-swatch">
                {r.image
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={r.image} alt={r.name} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
                  : <div className={`card-image-fill ${r.fill}`} />}
              </div>
              <div className="related-body">
                <div className="related-name">{lang === "vi" ? r.name_vi : r.name}</div>
                <div className="related-species">{tv(r.species)}</div>
              </div>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
