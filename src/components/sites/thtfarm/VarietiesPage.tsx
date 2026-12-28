"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Arrow, COLORS, LeafLine, SiteShell, VarietyCard, normalize, useFadeUp, useSite, varieties, type Variety } from "./shared";

const PAGE = 25;

export function VarietiesPage() {
  return <SiteShell><Varieties /></SiteShell>;
}

function Varieties() {
  const { t } = useSite();
  return (
    <Catalog
      base="/varieties"
      intro={<><h1>{t("catalog.title")} {t("catalog.title.em")}</h1><p>{t("catalog.desc")}</p></>}
      card={(v) => <VarietyCard key={v.id} v={v} />}
    />
  );
}

/** Colour chips, search and card grid; `base` is the path of the page showing it, `sticky` pins the chips and search. */
export function Catalog({ base, intro, card, sticky = false }: {
  base: string; intro: React.ReactNode; card: (v: Variety) => React.ReactNode; sticky?: boolean;
}) {
  const { t } = useSite();
  const param = useSearchParams().get("color");
  const color = param && COLORS.includes(param) ? param : null;
  const [query, setQuery] = useState("");
  // The order page opens short so the order form stays close.
  const first = sticky ? 5 : PAGE;
  const [limit, setLimit] = useState(first);
  const list = useRef<HTMLElement>(null);
  const found = useMemo(() => {
    const q = normalize(query);
    return varieties.filter((v) => (!color || v.color === color)
      && (!q || [v.id, v.name, v.name_vi].some((s) => normalize(s).includes(q))));
  }, [query, color]);
  const shown = useMemo(() => found.slice(0, limit), [found, limit]);
  useFadeUp(shown);

  /** Bring the first result back into view when the pinned tools are used further down. */
  const toTop = () => { if (sticky && list.current!.getBoundingClientRect().top < 0) list.current!.scrollIntoView(); };
  const tools = (
    <>
      <div className="chips">
        {[null, ...COLORS].map((c) => (
          <Link key={c ?? "all"} href={c ? `${base}?color=${c}` : base} scroll={false} replace
            aria-current={c === color ? "true" : undefined} onClick={() => { setLimit(first); toTop(); }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={varieties.find((v) => (c ? v.color === c : v.id === "M242"))?.image} alt="" />
            <span>{c ? t(`color.${c}`) : t("catalog.all")}</span>
          </Link>
        ))}
      </div>
      <input type="search" className="search" autoComplete="off" value={query}
        onChange={(e) => { setQuery(e.target.value); setLimit(first); toTop(); }} placeholder={t("catalog.search.placeholder")}
        aria-label={t("catalog.search.placeholder")} />
      <span className="count" role="status">{found.length} {t("varieties.count")}</span>
    </>
  );

  return (
    <>
      <div className="page-top">
        <LeafLine className="page-line" />
        <div className="wrap page-intro">{intro}</div>
        {!sticky && <div className="wrap" id="search">{tools}</div>}
      </div>
      <section className="wrap catalog" ref={list}>
        {sticky && <div className="tools">{tools}</div>}
        {found.length === 0 && (
          <p>{t("catalog.search.noresults")} {color && <Link className="more" href={base} scroll={false} replace>{t("catalog.search.all")}<Arrow /></Link>}</p>
        )}
        <div className="v-grid">{shown.map(card)}</div>
        {found.length > limit && (
          <button type="button" className="more" onClick={() => setLimit(limit + PAGE)}>{t("catalog.more")} ({found.length - limit})<Arrow /></button>
        )}
      </section>
    </>
  );
}
