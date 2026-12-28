"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Catalog } from "./VarietiesPage";
import { SiteShell, VarietyCard, useSite, varieties } from "./shared";

// Web app URL of apps-script/dat-hoa-tet.gs, deployed in the elanorchids Google account.
const ORDER_URL = "https://script.google.com/macros/s/AKfycbyt4LlWYnq_ErRe7p08dBaEYM3_wmEubmDrYFgpEjU5QcBViur92RJkEgBgdy6moppymg/exec";
const DRAFT = "dat-hoa-tet-2";
const STEP = 20;
const MAX = 100000;
const BLOOM = "5-6";

type Pick = { qty: number; bloom: string };
type Item = Pick & { code: string; color: string };

export function OrderPage() {
  return <SiteShell><Order /></SiteShell>;
}

function Order() {
  const { t } = useSite();
  const code = useSearchParams().get("ma");
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [done, setDone] = useState("");
  const last = useRef({ body: "", id: "" });

  // The picks survive a visit to another page of the site.
  const save = (p: Record<string, Pick>) => { setPicks(p); sessionStorage.setItem(DRAFT, JSON.stringify(p)); };
  useEffect(() => {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? "{}");
    if (varieties.some((v) => v.id === code)) draft[code!] ||= { qty: STEP, bloom: BLOOM };
     
    save(draft);
  }, [code]);

  const pick = (id: string, n: number) => {
    const { [id]: old, ...rest } = picks;
    // An emptied box gives NaN: the row stays, so a new number can be typed.
    save(n <= 0 ? rest : { ...rest, [id]: { bloom: old?.bloom ?? BLOOM, qty: Math.min(MAX, Math.trunc(n) || 0) } });
  };
  const items: Item[] = varieties.filter((v) => picks[v.id]).map((v) => ({ code: v.id, color: v.color, ...picks[v.id] }));
  const total = items.reduce((sum, i) => sum + i.qty, 0);

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const order = { ...Object.fromEntries(new FormData(e.currentTarget)), items };
    // Same content keeps its id, so sending again after a lost reply does not make a second order.
    const body = JSON.stringify(order);
    if (last.current.body !== body) last.current = { body, id: `TET-${crypto.randomUUID().slice(0, 8).toUpperCase()}` };
    const { id } = last.current;
    setState("sending");
    try {
      const res = await fetch(ORDER_URL, { method: "POST", body: JSON.stringify({ id, ...order }), signal: AbortSignal.timeout(60000) });
      if (!(await res.json()).ok) throw new Error("rejected");
      sessionStorage.removeItem(DRAFT);
      setDone(id);
      window.scrollTo(0, 0);
    } catch {
      setState("error");
    }
  };

  if (done) {
    return (
      <div className="page-top order-done">
        <div className="wrap" role="status">
          <h1>{t("tet.done")}</h1>
          <p>{t("tet.done.code")} <strong>{done}</strong></p>
          <p>{t("tet.done.next")}</p>
          <OrderList items={items} row={(i) => <>{i.qty} {t("tet.plants")} · {t("tet.bloom")}: {i.bloom}</>} />
          <p><strong>{total} {t("tet.plants")}</strong></p>
          <Link className="btn" href="/">{t("tet.done.home")}</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Catalog
        base="/dat-hoa-tet"
        sticky
        intro={<><h1>{t("tet.title")}</h1><p>{t("tet.desc")}</p></>}
        card={(v) => (
          <VarietyCard key={v.id} v={v}>
            <Qty id={v.id} qty={picks[v.id]?.qty ?? 0} pick={pick} />
          </VarietyCard>
        )}
      />
      <section className="order wrap" id="picked">
        <div>
          <h2>{t("tet.picked")}</h2>
          {items.length === 0 && <p>{t("tet.empty")}</p>}
          <OrderList items={items} row={(i) => (
            <>
              <Qty id={i.code} qty={i.qty} pick={pick} inForm />
              <label>{t("tet.bloom")}
                <input form="order-form" required maxLength={60} value={i.bloom}
                  onChange={(e) => save({ ...picks, [i.code]: { qty: i.qty, bloom: e.target.value } })} />
              </label>
              <button type="button" className="remove" aria-label={`${t("tet.remove")} ${i.code}`} onClick={() => pick(i.code, 0)}>{t("tet.remove")}</button>
            </>
          )} />
        </div>
        <form id="order-form" onSubmit={send}>
          <h2>{t("tet.form")}</h2>
          <label>{t("tet.shop")}<input name="shop" required maxLength={120} autoComplete="organization" /></label>
          <label>{t("tet.name")}<input name="name" required maxLength={80} autoComplete="name" /></label>
          <label>{t("tet.phone")}<input name="phone" type="tel" required pattern="[0-9+ .\-]{9,16}" title={t("tet.phone.hint")} autoComplete="tel" /></label>
          <label>{t("tet.date")}<input name="date" type="date" required min={new Date().toLocaleDateString("en-CA")} /></label>
          <label>{t("tet.email")}<input name="email" type="email" maxLength={120} placeholder="ten@gmail.com" autoComplete="email" /></label>
          <label>{t("tet.address")}<input name="address" required maxLength={250} autoComplete="street-address" /></label>
          <label className="wide">{t("tet.note")}<textarea name="note" rows={3} maxLength={900} /></label>
          {/* Bots fill this hidden box; people never see it. */}
          <input name="website" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <p className="wide">{t("tet.terms")}</p>
        </form>
      </section>
      <div className="order-bar">
        {state === "error" && <p role="alert">{t("tet.error")} <a href="tel:+84922696969">0922 696 969</a></p>}
        <a href="#picked" role="status">{total ? `${items.length} ${t("tet.codes")} · ${total} ${t("tet.plants")}` : t("tet.empty")}</a>
        <button type="submit" form="order-form" className="btn" disabled={!total || state === "sending"}>
          {t(state === "sending" ? "tet.sending" : "tet.send")}
        </button>
      </div>
    </>
  );
}

function Qty({ id, qty, pick, inForm = false }: { id: string; qty: number; pick: (id: string, n: number) => void; inForm?: boolean }) {
  const { t } = useSite();
  return (
    <div className="qty">
      <button type="button" aria-label={`${t("tet.less")} ${id}`} onClick={() => pick(id, qty - STEP)}>−</button>
      <input type="number" inputMode="numeric" min={inForm ? 1 : 0} max={MAX} placeholder="0" aria-label={`${t("tet.qty")} ${id}`}
        form={inForm ? "order-form" : undefined} required={inForm} value={qty || ""} onChange={(e) => pick(id, e.target.valueAsNumber)} />
      <button type="button" aria-label={`${t("tet.more")} ${id}`} onClick={() => pick(id, qty + STEP)}>+</button>
    </div>
  );
}

function OrderList({ items, row }: { items: Item[]; row: (i: Item) => React.ReactNode }) {
  return (
    <ul className="order-list">
      {items.map((i) => (
        <li key={i.code}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={varieties.find((v) => v.id === i.code)?.image} alt="" />
          <strong>{i.code}</strong>
          {row(i)}
        </li>
      ))}
    </ul>
  );
}
