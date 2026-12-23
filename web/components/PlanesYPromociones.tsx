"use client";
import { useState } from "react";
import ConfigPlanes from "./ConfigPlanes";
import ConfigPromociones from "./ConfigPromociones";

export default function PlanesYPromociones() {
  const [tab, setTab] = useState<"planes" | "promos">("planes");
  const t = (id: "planes" | "promos", txt: string) => (
    <button role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
      className={`rounded-lg px-5 py-2.5 font-semibold ${tab === id ? "bg-brand-navy text-white" : "border border-outline-variant text-on-surface-variant hover:bg-surface-container-low"}`}>{txt}</button>
  );
  return (
    <div className="space-y-6">
      <div className="flex gap-2" role="tablist" aria-label="Planes y promociones">{t("planes", "Planes")}{t("promos", "Promociones")}</div>
      {tab === "planes" ? <ConfigPlanes /> : <ConfigPromociones />}
    </div>
  );
}
