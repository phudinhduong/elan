"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Arrow, LeafLine, SiteShell, VarietyCard, buildOrderMessage, useFadeUp, useSite, varieties } from "./shared";

export function VarietyDetailPage() {
  return <SiteShell><Detail /></SiteShell>;
}

function Detail() {
  const { lang, t, tv, openZalo } = useSite();
  const id = useSearchParams().get("id");
  const v = varieties.find((x) => x.id === id);
  const [ordered, setOrdered] = useState(false);
  useFadeUp(v);

  const name = v && (lang === "vi" ? v.name_vi : v.name);
  const title = name ?? t("detail.notfound");
  useEffect(() => { document.title = `${title} — Elan Orchid Farm`; }, [title]);

  if (!v || !name) {
    return (
      <div className="page-top not-found">
        <div className="wrap">
          <h1>{t("detail.notfound")}</h1>
          <a className="more" href="/varieties"><Arrow back />{t("detail.backAll")}</a>
        </div>
      </div>
    );
  }

  const group = varieties.filter((x) => x.color === v.color);
  const at = group.indexOf(v);
  const related = [...group.slice(at + 1), ...group.slice(0, at)].slice(0, 5);

  return (
    <>
      <div className="page-top">
        <LeafLine className="page-line" />
        <div className="wrap">
          <a className="more" href={`/varieties?color=${v.color}`}><Arrow back />{t("detail.back")}</a>
          <div className="detail">
            <div className={`detail-img${v.photo ? " photo" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={v.image} alt={name} />
            </div>
            <div>
              <p className="detail-group">{t(`color.${v.color}`)}</p>
              <h1>{v.id}</h1>
              <p>{lang === "vi" ? v.longDesc_vi : v.longDesc}</p>
              <h2>{t("detail.features")}</h2>
              <table>
                <tbody>
                  <tr><th scope="row">{t("detail.spec.code")}</th><td>{v.id}</td></tr>
                  <tr><th scope="row">{t("detail.spec.group")}</th><td>{t(`color.${v.color}`)}</td></tr>
                  <tr><th scope="row">{t("detail.spec.species")}</th><td>{tv(v.species)}</td></tr>
                  {(["pot", "bloom", "light", "care", "watering", "temperature"] as const).map((k) => (
                    <tr key={k}><th scope="row">{t(`detail.spec.${k}`)}</th><td>{tv(v[k])}</td></tr>
                  ))}
                </tbody>
              </table>
              <a className="btn" href={`/dat-hoa-tet?ma=${encodeURIComponent(v.id)}`}>{t("tet.title")}</a>{" "}
              <button type="button" className="btn btn-line" onClick={() => { openZalo(buildOrderMessage(name)); setOrdered(true); }}>
                {ordered ? t("detail.ordered") : t("detail.order")}
              </button>
            </div>
          </div>
        </div>
      </div>
      <section className="wrap catalog">
        <div className="section-head"><h2>{t("detail.related.title")} {t("detail.related.title.em")}</h2></div>
        <div className="v-grid">{related.map((r) => <VarietyCard key={r.id} v={r} />)}</div>
      </section>
    </>
  );
}
