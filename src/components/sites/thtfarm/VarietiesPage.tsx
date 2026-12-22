"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Arrow, COLORS, LeafLine, SiteShell, VarietyCard, normalize, useFadeUp, useSite, varieties } from "./shared";

const PAGE = 25;

export function VarietiesPage() {
  return <SiteShell><Catalog /></SiteShell>;
}

function Catalog() {
  const { t } = useSite();
  const param = useSearchParams().get("color");
  const color = param && COLORS.includes(param) ? param : null;
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const found = useMemo(() => {
    const q = normalize(query);
    return varieties.filter((v) => (!color || v.color === color)
      && (!q || [v.id, v.name, v.name_vi].some((s) => normalize(s).includes(q))));
  }, [query, color]);
  const shown = useMemo(() => found.slice(0, limit), [found, limit]);
  useFadeUp(shown);

  return (
    <>
      <div className="page-top">
        <LeafLine className="page-line" />
        <div className="wrap page-intro">
          <h1>{t("catalog.title")} {t("catalog.title.em")}</h1>
          <p>{t("catalog.desc")}</p>
        </div>
        <div className="wrap" id="search">
          <div className="chips">
            {[null, ...COLORS].map((c) => (
              <Link key={c ?? "all"} href={c ? `/varieties?color=${c}` : "/varieties"} scroll={false} replace
                aria-current={c === color ? "true" : undefined} onClick={() => setLimit(PAGE)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={varieties.find((v) => (c ? v.color === c : v.id === "M242"))?.image} alt="" />
                <span>{c ? t(`color.${c}`) : t("catalog.all")}</span>
              </Link>
            ))}
          </div>
          <input type="search" className="search" autoComplete="off" value={query}
            onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }} placeholder={t("catalog.search.placeholder")}
            aria-label={t("catalog.search.placeholder")} />
          <span className="count" role="status">{found.length} {t("varieties.count")}</span>
        </div>
      </div>
      <section className="wrap catalog">
        {found.length === 0 && <p>{t("catalog.search.noresults")}</p>}
        <div className="v-grid">{shown.map((v) => <VarietyCard key={v.id} v={v} />)}</div>
        {found.length > limit && (
          <button type="button" className="more" onClick={() => setLimit(limit + PAGE)}>{t("catalog.more")}<Arrow /></button>
        )}
      </section>
    </>
  );
}
