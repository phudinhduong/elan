"use client";
/* eslint-disable @next/next/no-html-link-for-pages -- plain anchors mirror the source site's full page loads */

import { createContext, useContext, useEffect, useRef, useState } from "react";
import "./styles.css";
import translations from "./data/translations.json";
import varietiesData from "./data/varieties.json";

export type Lang = "en" | "vi";
export type Variety = {
  id: string; name: string; name_vi: string; shortDesc: string; shortDesc_vi: string;
  longDesc: string; longDesc_vi: string; species: string; fill: string;
  badge: string | null; badge_vi: string | null; image?: string | null; images?: string[];
  pot: string; bloom: string; light: string; care: string; watering: string; temperature: string;
};
export const varieties = varietiesData as unknown as Variety[];
const dict = translations as Record<Lang, Record<string, string>>;

const SUPABASE_URL = "https://hzdevyyfpfximwlycnui.supabase.co";
// public anon key, shipped client-side by the source site as well
const SUPABASE_ANON_KEY = "sb_publishable_fMvTRik9L-d-YvK1HIeXJA_6CPOEuVP";
const ZALO_URL = "https://zalo.me/0922696969";

export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

export function buildOrderMessage(f: Record<string, string | undefined> = {}) {
  const lines = ["Hello Elan Orchid Farm! / Xin chào Elan Orchid Farm!", ""];
  if (f.variety) lines.push("Variety / Giống: " + f.variety);
  if (f.interest) lines.push("Interested in / Quan tâm: " + f.interest);
  if (f.quantity) lines.push("Quantity / Số lượng: " + f.quantity);
  if (f.name) lines.push("Name / Tên: " + f.name);
  if (f.email) lines.push("Email: " + f.email);
  if (f.message) lines.push("Message / Nội dung: " + f.message);
  return lines.join("\n");
}

type Ctx = {
  lang: Lang; t: (k: string) => string; avail: Record<string, number>;
  openZalo: (text: string) => void;
};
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

export function StockBadge({ id }: { id: string }) {
  const { avail, t } = useSite();
  const n = avail[id];
  if (typeof n !== "number") return null;
  return <span className={`stock-badge stock-${n <= 0 ? "out" : "in"}`}>{t(n <= 0 ? "stock.soldout" : "stock.available")}</span>;
}

export function SiteShell({ children, solidNav = false }: { children: React.ReactNode; solidNav?: boolean }) {
  const [lang, setLang] = useState<Lang>("vi");
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [avail, setAvail] = useState<Record<string, number>>({});
  const [zalo, setZalo] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const t = (k: string) => dict[lang][k] ?? k;

  useEffect(() => {
    const saved = localStorage.getItem("lang");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore saved language after hydration
    if (saved === "en" || saved === "vi") setLang(saved);
    const onScroll = () => setScrolled(window.scrollY > 60);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); setZalo(null); } };
    window.addEventListener("scroll", onScroll);
    document.addEventListener("keydown", onKey);
    fetch(`${SUPABASE_URL}/functions/v1/availability`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: { id: string; available_now: number }[]) =>
        setAvail(Object.fromEntries(rows.map((r) => [r.id, r.available_now]))))
      .catch(() => {});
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

  const langBtns = (
    <>
      <button className={`lang-btn${lang === "en" ? " active" : ""}`} onClick={() => pickLang("en")}>EN</button>
      <span className="lang-sep">|</span>
      <button className={`lang-btn${lang === "vi" ? " active" : ""}`} onClick={() => pickLang("vi")}>VI</button>
    </>
  );

  return (
    <SiteCtx.Provider value={{ lang, t, avail, openZalo }}>
      <nav id="nav" className={scrolled || solidNav ? "scrolled" : ""}>
        <a className="nav-logo" href="/">Elan Orchid Farm</a>
        <ul className="nav-links">
          <li><a href="/varieties">{t("nav.varieties")}</a></li>
          <li><a href="/#about">{t("nav.ourFarm")}</a></li>
          <li><a href="/#care">{t("nav.careGuide")}</a></li>
          <li><a href="/#contact">{t("nav.contact")}</a></li>
          <li><a href="/#contact" className="nav-cta">{t("nav.orderNow")}</a></li>
        </ul>
        <div className="lang-toggle">{langBtns}</div>
        <button className={`hamburger${menu ? " open" : ""}`} aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <span /><span /><span />
        </button>
      </nav>

      <div className={`mobile-menu${menu ? " open" : ""}`} aria-hidden={!menu} onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setMenu(false); }}>
        <a className="mobile-link" href="/varieties">{t("nav.varieties")}</a>
        <div className="mobile-divider" />
        <a className="mobile-link" href="/#about">{t("nav.ourFarm")}</a>
        <div className="mobile-divider" />
        <a className="mobile-link" href="/#care">{t("nav.careGuide")}</a>
        <div className="mobile-divider" />
        <a className="mobile-link" href="/#contact">{t("nav.contact")}</a>
        <a className="mobile-link mobile-cta" href="/#contact">{t("nav.orderNow")}</a>
        <div className="mobile-lang-toggle">{langBtns}</div>
      </div>

      {children}

      <footer>
        <div className="footer-logo">Elan Orchid Farm</div>
        <p className="footer-copy">{t("footer.copy")}</p>
        <div className="footer-links">
          <a href="/varieties">{t("nav.varieties")}</a>
          <a href="/#about">{t("nav.ourFarm")}</a>
          <a href="/#care">{t("nav.careGuide")}</a>
          <a href="/#contact">{t("nav.contact")}</a>
          <a href="tel:+84922696969">0922 696 969</a>
          {/* <a href="mailto:info@thtfarm.com">info@thtfarm.com</a> */}
        </div>
      </footer>

      <div className={`zalo-modal${zalo !== null ? " open" : ""}`} onClick={(e) => { if (e.target === e.currentTarget) setZalo(null); }}>
        <div className="zalo-card" role="dialog" aria-modal="true">
          <h3 className="zalo-title">{t("zalo.modal.title")}</h3>
          <p className="zalo-steps">{t("zalo.modal.steps")}</p>
          <textarea className="zalo-text" readOnly value={zalo ?? ""} />
          <div className="zalo-actions">
            <button type="button" className="zalo-btn zalo-copy"
              onClick={() => navigator.clipboard?.writeText(zalo ?? "").then(() => setCopied(true))}>
              {copied ? t("zalo.modal.copied") : t("zalo.modal.copy")}
            </button>
            <a className="zalo-btn zalo-open" target="_blank" rel="noopener" href={ZALO_URL}>{t("zalo.modal.open")}</a>
          </div>
          <button type="button" className="zalo-close" onClick={() => setZalo(null)}>{t("zalo.modal.close")}</button>
        </div>
      </div>
    </SiteCtx.Provider>
  );
}
