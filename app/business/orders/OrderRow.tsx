"use client";

import { useState, useTransition } from "react";
import { changeOrder } from "@/app/business/actions";
import { showDay } from "@/lib/days";
import { naira, STAGE_NAMES, STAGES, type Order } from "@/lib/order-numbers";

export default function OrderRow({ order: o, late, locked }: { order: Order; late: boolean; locked: boolean }) {
  const [problem, setProblem] = useState(""), [busy, start] = useTransition();
  const change = (fields: { stage?: string; paid?: boolean }) => start(async () => { const r = await changeOrder({ id: o.id, ...fields }).catch(() => ({ error: "That could not be saved. Please try again." })); setProblem(r.error ?? ""); });
  return (
    <li className="py-5 grid sm:grid-cols-[1fr_auto] gap-x-6 gap-y-3 items-center">
      <div className="min-w-0"><p className="font-semibold text-lg break-words">{o.customer}</p><p className="break-words">{o.quantity} × {o.item}, {naira(o.price)}</p><p className="text-navy-700 break-words">{late && <strong className="text-accent">Late. </strong>}{[o.due && `Due ${showDay(o.due)}`, o.place, o.phone].filter(Boolean).join(", ")}</p></div>
      <div className="flex flex-wrap items-center gap-3">
        <label><span className="sr-only">Stage of {o.customer}’s order</span><select value={o.stage} disabled={busy || locked} onChange={(e) => change({ stage: e.target.value })} className="field !mt-0 !w-auto">{STAGES.map((s) => <option key={s} value={s}>{STAGE_NAMES[s]}</option>)}</select></label>
        <label className="choice min-h-[3.25rem]"><input type="checkbox" checked={o.paid} disabled={busy || locked} onChange={(e) => change({ paid: e.target.checked })} className="sr-only" />{o.paid ? "Paid" : "Not paid"}</label>
      </div>
      <p role="alert" className="text-red-800 sm:col-span-2 empty:hidden">{problem}</p>
    </li>
  );
}
