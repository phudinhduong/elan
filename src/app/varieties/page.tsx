import { Suspense } from "react";
import { VarietiesPage } from "@/components/sites/thtfarm/VarietiesPage";

export const metadata = { title: "Bộ sưu tập lan — Elan Orchid Farm" };

export default function Page() {
  return <Suspense><VarietiesPage /></Suspense>;
}
