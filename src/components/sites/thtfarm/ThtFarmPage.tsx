/* eslint-disable @next/next/no-img-element -- plain images, as elsewhere in this site */
"use client";

import { useRef } from "react";
import { Arrow, COLORS, IMG, LeafLine, SiteShell, ZALO_URL, useFadeUp, useSite, varieties } from "./shared";

// Greenhouse photos standing for each colour group.
const TILES: Record<string, string> = {
  "hong-trang": "MF3011.jpg", "vang-xanh": "MF412.jpg", cam: "MF511.jpg", "tim-dot-bien": "MF820.jpg", mini: "CL62.jpg",
};
const USPS = {
  since: "M24 42V22M24 28C12 28 8 20 8 12c10 0 16 5 16 16Zm0-6c0-10 6-15 16-15 0 9-5 15-16 15",
  origin: "M24 5l15 6v12c0 10-6 16-15 20C15 39 9 33 9 23V11zM17 23l5 5 10-10",
  area: "M5 42V22a9 9 0 0 1 18 0v20M23 22a10 10 0 0 1 20 0v20M3 42h42M14 13v29M33 12v30",
  output: "M14 30h20l-3 13H17zM24 30V16M24 16c-7 0-9-4-9-9 6 0 9 3 9 9Zm0 0c7 0 9-4 9-9-6 0-9 3-9 9Zm0 10c-6 0-9-2-11-6 6-1 10 1 11 6Z",
};
const CARE = {
  light: "M24 15a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM24 4v5M24 39v5M4 24h5M39 24h5M10 10l3 3M35 35l3 3M38 10l-3 3M13 35l-3 3",
  watering: "M24 5c8 11 13 17 13 24a13 13 0 0 1-26 0c0-7 5-13 13-24ZM18 30a6 6 0 0 0 6 6",
  temperature: "M19 28V10a5 5 0 0 1 10 0v18a9 9 0 1 1-10 0ZM24 18v17",
  feeding: "M8 40C8 18 20 8 40 8c0 22-10 32-28 28M8 40c4-10 11-17 20-21",
};

const Icon = ({ d }: { d: string }) => <svg className="line-icon" viewBox="0 0 48 48" aria-hidden="true"><path d={d} /></svg>;

export function ThtFarmPage() {
  return <SiteShell><Home /></SiteShell>;
}

function Home() {
  const { t } = useSite();
  useFadeUp(null);
  const cards = useRef<HTMLDivElement>(null);
  /** Move one card left or right, wrapping round at either end. */
  const slide = (dir: 1 | -1) => {
    const el = cards.current!;
    const [a, b] = el.children as unknown as HTMLElement[];
    const end = el.scrollWidth - el.clientWidth;
    const left = el.scrollLeft + dir * (b.offsetLeft - a.offsetLeft);
    el.scrollTo({ left: left > end + 5 ? 0 : left < -5 ? end : left });
  };

  return (
    <>
      <section className="hero">
        <img className="hero-img" src={IMG + "Queen.webp"} alt="" fetchPriority="high" />
        <div className="hero-leaf leaf" />
        <LeafLine className="hero-line" />
        <div className="hero-text">
          <h1>{t("hero.title")}<br />{t("hero.title.em")}</h1>
          <p>{t("hero.eyebrow")}</p>
          <a className="btn" href="/dat-hoa-tet">{t("tet.title")}</a>
        </div>
        <div className="hero-slider">
          <button type="button" aria-label={t("slider.prev")} onClick={() => slide(-1)}><Arrow back /></button>
          <div className="hero-cards" ref={cards}>
            {COLORS.map((c) => (
              <a key={c} href={`/varieties?color=${c}`}>
                <img src={varieties.find((v) => v.color === c)?.image} alt="" />
                {t(`color.${c}`)}
              </a>
            ))}
          </div>
          <button type="button" aria-label={t("slider.next")} onClick={() => slide(1)}><Arrow /></button>
        </div>
      </section>

      <section className="intro wrap">
        <p className="intro-text fade-up">{t("hero.desc")}</p>
        <ul className="usps fade-up">
          {Object.entries(USPS).map(([k, d]) => <li key={k}><Icon d={d} />{t(`usp.${k}`)}</li>)}
        </ul>
        <a className="more" href="#about">{t("intro.more")}<Arrow /></a>
      </section>

      <section className="breeds" id="varieties">
        <div className="wrap">
          <div className="section-head">
            <h2>{t("varieties.title")} {t("varieties.title.em")}</h2>
            <a className="more" href="/varieties">{t("varieties.all")}<Arrow /></a>
          </div>
          <div className="tiles">
            {COLORS.map((c) => (
              <a key={c} className="tile fade-up" href={`/varieties?color=${c}`}>
                <img src={IMG + TILES[c]} alt="" loading="lazy" />
                <span className="tile-leaf leaf"><span>{t(`color.${c}`)}<small>{varieties.filter((v) => v.color === c).length} {t("varieties.count")}</small></span><Arrow /></span>
              </a>
            ))}
            <a className="tile fade-up" href="/varieties">
              <img src={IMG + "MF3012b.jpg"} alt="" loading="lazy" />
              <span className="tile-leaf leaf"><span>{t("varieties.all")}<small>{varieties.length} {t("varieties.count")}</small></span><Arrow /></span>
            </a>
          </div>
        </div>
      </section>

      <section className="about" id="about">
        <div className="about-photo">
          <img className="leaf" src={IMG + "Farm.webp"} alt={t("about.photo")} loading="lazy" />
          <LeafLine className="about-line" />
        </div>
        <div className="about-text fade-up">
          <h2>{t("about.title")} {t("about.title.em")}</h2>
          <p>{t("about.company.value")}</p>
          <dl>
            {["cold", "hot"].map((k) => (
              <div key={k}>
                <dt>{t(`about.${k}.title`)}</dt>
                <dd><strong>{t(`about.${k}.value`)}</strong>{t(`about.${k}.output`)}<br />{t(`about.${k}.address`)}</dd>
              </div>
            ))}
          </dl>
          <a className="more" href="#contact">{t("nav.contact")}<Arrow /></a>
        </div>
      </section>

      <section className="care wrap" id="care">
        <div className="section-head"><h2>{t("care.title")} {t("care.title.em")}</h2></div>
        <div className="care-grid">
          {Object.entries(CARE).map(([k, d]) => (
            <div className="care-card fade-up" key={k}>
              <Icon d={d} />
              <h3>{t(`care.${k}.title`)}</h3>
              <p>{t(`care.${k}.desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap" id="contact">
        <div className="cta">
          <div className="cta-text">
            <h2>{t("contact.title")} {t("contact.title.em")}</h2>
            <p>{t("contact.intro")}</p>
            <a className="btn" href={ZALO_URL} target="_blank" rel="noopener">{t("contact.form.send")}</a>
            <dl>
              {["visits", "shipping"].map((k) => <div key={k}><dt>{t(`map.${k}.label`)}</dt><dd>{t(`map.${k}.value`)}</dd></div>)}
            </dl>
          </div>
          <img src={IMG + "MF310b.jpg"} alt="" loading="lazy" />
        </div>
      </section>
    </>
  );
}
