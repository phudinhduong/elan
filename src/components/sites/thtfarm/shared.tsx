"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- plain anchors mirror the source site's full page loads */

import { createContext, useContext, useEffect, useRef, useState } from "react";
import "./styles.css";
import translations from "./data/translations.json";
import varietiesData from "./data/varieties.json";

export type Lang = "en" | "vi";
export type Variety = {
  id: string; color: string; name: string; name_vi: string; longDesc: string; longDesc_vi: string;
  species: string; image: string; photo?: boolean;
  pot: string; bloom: string; light: string; care: string; watering: string; temperature: string;
};
export const varieties: Variety[] = varietiesData;
export const COLORS = ["hong-trang", "vang-xanh", "cam", "tim-dot-bien", "mini"];
export const IMG = "/sites/thtfarm/images/";
const dict = translations as Record<Lang, Record<string, string>>;

export const ZALO_URL = "https://zalo.me/0922696969";

export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/\s/g, "").toLowerCase();

export const buildOrderMessage = (variety: string) =>
  `Xin chào Elan Orchid Farm!\n\nTôi muốn nhận báo giá giống: ${variety}`;

// Variety spec values are stored in English; Vietnamese shown when lang is "vi".
const VI_VALUES: Record<string, string> = {
  "Phalaenopsis hybrid": "Lan hồ điệp lai",
  '3.6"': "Chậu 9 cm (3,6 inch)",
  "3–4 months": "3–4 tháng",
  "Bright indirect": "Sáng, tránh nắng trực tiếp",
  "Beginner-friendly": "Dễ chăm, hợp người mới",
  "Every 7–10 days": "7–10 ngày tưới một lần",
};

type Ctx = { lang: Lang; t: (k: string) => string; tv: (s: string) => string; openZalo: (text: string) => void };
const SiteCtx = createContext<Ctx>(null as unknown as Ctx);
export const useSite = () => useContext(SiteCtx);

/** Re-observe `.fade-up` elements whenever `dep` changes. */
export function useFadeUp(dep: unknown) {
  const io = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    io.current ??= new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.current?.unobserve(e.target); }
    }), { threshold: 0.1 });
    document.querySelectorAll(".fade-up:not(.visible)").forEach((el) => io.current?.observe(el));
  }, [dep]);
}

/** Round arrow drawn after a link or button label. */
export function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg className="arrow" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="19" />
      <path d={back ? "M29 20H11m7-7-7 7 7 7" : "M11 20h18m-7-7 7 7-7 7"} />
    </svg>
  );
}

/** Thin leaf outline used as page decoration. */
export function LeafLine({ className }: { className: string }) {
  return (
    <svg className={`leaf-line ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 1C35 -4 75 12 100 37C75 70 40 98 0 99" />
    </svg>
  );
}

/** Links to the variety page, or holds `children` (order controls) instead. */
export function VarietyCard({ v, children }: { v: Variety; children?: React.ReactNode }) {
  const { t } = useSite();
  const body = (
    <>
      <div className={`v-card-img${v.photo ? " photo" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={v.image} alt="" loading="lazy" />
      </div>
      <h3>{v.id}</h3>
      <p>{t(`color.${v.color}`)}</p>
    </>
  );
  return children
    ? <div className="v-card fade-up">{body}{children}</div>
    : <a href={`/variety.html?id=${encodeURIComponent(v.id)}`} className="v-card fade-up">{body}</a>;
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("vi");
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [zalo, setZalo] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const t = (k: string) => dict[lang][k] ?? k;
  const tv = (s: string) => (lang === "vi" ? VI_VALUES[s] ?? s : s);

  useEffect(() => {
    const saved = localStorage.getItem("lang");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore saved language after hydration
    if (saved === "en" || saved === "vi") setLang(saved);
    const onScroll = () => setScrolled(window.scrollY > 60);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); setZalo(null); } };
    window.addEventListener("scroll", onScroll);
    document.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); document.removeEventListener("keydown", onKey); };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.body.classList.toggle("menu-open", menu);
  }, [lang, menu]);

  const pickLang = (l: Lang) => { setLang(l); localStorage.setItem("lang", l); };
  const openZalo = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => setCopied(true)).catch(() => setCopied(false));
    window.open(ZALO_URL, "_blank", "noopener");
    setZalo(text);
  };

  const links = (
    <>
      <a href="/dat-hoa-tet">{t("tet.title")}</a>
      <a href="/varieties">{t("nav.varieties")}</a>
      <a href="/#about">{t("nav.ourFarm")}</a>
      <a href="/#care">{t("nav.careGuide")}</a>
      <a href="/#contact">{t("nav.contact")}</a>
    </>
  );

  return (
    <SiteCtx.Provider value={{ lang, t, tv, openZalo }}>
      <svg className="defs" aria-hidden="true">
        <clipPath id="leaf" clipPathUnits="objectBoundingBox">
          <path d="M0 .01C.35 -.04 .75 .12 1 .37C.75 .7 .4 .98 0 1Z" />
        </clipPath>
      </svg>

      <header className={`site-header${scrolled || menu ? " solid" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <a className="logo" href="/"><img src="/sites/thtfarm/logo.webp" alt="E'lan – The Essence of Dalat" width={640} height={282} /></a>
        <div className="header-tools">
          <div className="lang-toggle">
            {(["vi", "en"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => pickLang(l)}>{l.toUpperCase()}</button>
            ))}
          </div>
          <a className="icon-btn" href="/varieties#search" aria-label={t("catalog.search.placeholder")}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
          </a>
          <button type="button" className="icon-btn burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={menu ? "M6 6l12 12M18 6 6 18" : "M5 7h14M5 12h14M5 17h14"} /></svg>
          </button>
        </div>
      </header>
      <nav className={`site-menu${menu ? " open" : ""}`} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); }}>
        {links}
        <a className="menu-zalo" href={ZALO_URL} target="_blank" rel="noopener">{t("contact.form.send")}<Arrow /></a>
      </nav>

      <main>{children}</main>

      <footer>
        <LeafLine className="footer-line" />
        <h2>{t("footer.title")}</h2>
        <div className="footer-grid">
          <div>
            <a className="footer-phone" href="tel:+84922696969">0922 696 969</a>
            <a className="footer-phone" href={ZALO_URL} target="_blank" rel="noopener">Zalo</a>
            <a className="footer-mail" href="mailto:elanorchids@gmail.com">elanorchids@gmail.com</a>
          </div>
          <div className="footer-links">{links}</div>
          {["cold", "hot"].map((k) => (
            <address key={k}><strong>{t(`about.${k}.title`)}</strong>{t(`about.${k}.address`)}</address>
          ))}
        </div>
        <p className="footer-copy"><span>{t("footer.copy")}</span><span>{t("about.tax")}</span></p>
      </footer>

      <div className={`zalo-modal${zalo !== null ? " open" : ""}`} onClick={(e) => { if (e.target === e.currentTarget) setZalo(null); }}>
        <div className="zalo-card" role="dialog" aria-modal="true" aria-labelledby="zalo-title">
          <h2 id="zalo-title">{t("zalo.modal.title")}</h2>
          <p>{t("zalo.modal.steps")}</p>
          <textarea readOnly value={zalo ?? ""} aria-label={t("zalo.modal.title")} />
          <div className="zalo-actions">
            <button type="button" className="btn btn-line"
              onClick={() => navigator.clipboard?.writeText(zalo ?? "").then(() => setCopied(true))}>
              {copied ? t("zalo.modal.copied") : t("zalo.modal.copy")}
            </button>
            <a className="btn" target="_blank" rel="noopener" href={ZALO_URL}>{t("zalo.modal.open")}</a>
          </div>
          <button type="button" className="zalo-close" onClick={() => setZalo(null)}>{t("zalo.modal.close")}</button>
        </div>
      </div>
    </SiteCtx.Provider>
  );
}
