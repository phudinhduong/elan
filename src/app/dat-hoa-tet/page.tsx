import { Suspense } from "react";
import { OrderPage } from "@/components/sites/thtfarm/OrderPage";

export const metadata = { title: "Đặt hoa Tết 2027 — Elan Orchid Farm" };

export default function Page() {
  return <Suspense><OrderPage /></Suspense>;
}
