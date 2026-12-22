/* eslint-disable @next/next/no-html-link-for-pages -- plain anchors mirror the source site's full page loads */
"use client";

import { useMemo, useState } from "react";
import { SiteShell, StockBadge, normalize, useFadeUp, useSite, varieties } from "./shared";

export function VarietiesPage() {
  return <SiteShell><Catalog /></SiteShell>;
}

function Catalog() {
  const { lang, t, tv } = useSite();
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const q = normalize(query.trim());
    return q ? varieties.filter((v) => [v.id, v.name, v.name_vi].some((s) => normalize(s).includes(q))) : varieties;
  }, [query]);
  useFadeUp(shown);

  return (
    <>
      <div className="page-hero">
        <p className="section-eyebrow">{t("catalog.eyebrow")}</p>
        <h1 className="section-title"><span>{t("catalog.title")}</span> <em>{t("catalog.title.em")}</em></h1>
        <p className="page-hero-desc">{t("catalog.desc")}</p>
        <div className="catalog-search">
          <input type="search" className="catalog-search-input" autoComplete="off" value={query}
            onChange={(e) => setQuery(e.target.value)} placeholder={t("catalog.search.placeholder")}
            aria-label={t("catalog.search.placeholder")} />
        </div>
      </div>
      <section className="catalog">
        <div className="catalog-grid">
          {shown.length === 0 && <p className="catalog-empty">{t("catalog.search.noresults")}</p>}
          {shown.map((v) => {
            const badge = lang === "vi" && v.badge_vi ? v.badge_vi : v.badge;
            return (
              <a key={v.id} href={`/variety.html?id=${v.id}`} className="product-card fade-up">
                <div className="product-swatch">
                  {v.image
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={v.image} alt={v.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
                    : <div className={`card-image-fill ${v.fill}`} />}
                  {badge && <span className="card-badge">{badge}</span>}
                </div>
                <div className="product-info">
                  <p className="product-species">{tv(v.species)}</p>
                  <h2 className="product-name">{lang === "vi" ? v.name_vi : v.name}</h2>
                  <p className="product-desc">{lang === "vi" ? v.shortDesc_vi : v.shortDesc}</p>
                  <div className="product-meta">
                    {([["pot", v.pot], ["bloom", v.bloom], ["light", v.light], ["care", v.care]] as const).map(([k, val]) => (
                      <div className="meta-row" key={k}><span className="meta-label">{t(`detail.spec.${k}`)}</span><span className="meta-value">{tv(val)}</span></div>
                    ))}
                  </div>
                  <div className="product-actions"><span className="btn-primary">{t("varieties.viewDetails")}</span><StockBadge id={v.id} /></div>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    </>
  );
}
