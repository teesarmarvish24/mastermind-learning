"use client";

import { useState } from "react";
import { addOrder } from "@/app/business/actions";
import ActionForm from "@/app/tutorials/manage/ActionForm";
import { readOrder } from "@/lib/order-text";

const dayOf = (d: Date) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");

/** Adds an order. A pasted message fills in what it can; the person checks it before saving. */
export default function OrderForm() {
  const [message, setMessage] = useState(""), [read, setRead] = useState({ n: 0, item: "", quantity: 1, due: "", place: "" }), [told, setTold] = useState("");
  function fill() {
    const o = readOrder(message, new Date());
    setRead({ n: read.n + 1, item: o.item ?? "", quantity: o.quantity ?? 1, due: o.due ? dayOf(o.due) : "", place: o.place ?? "" });
    setTold(o.item || o.due ? "Filled in below. Check it, then add the customer and the price." : "No order was found in that message. Fill in the form yourself.");
  }
  return (
    <>
      <label className="label">Paste the customer’s message (optional)<textarea rows={3} maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} className="field" /></label>
      <button type="button" disabled={!message.trim()} onClick={fill} className="btn btn-plain focus-ring mt-3 disabled:opacity-60">Fill in the order</button>
      <p role="status" className="mt-2 mb-6 min-h-6 text-navy-800">{told}</p>
      <ActionForm action={addOrder} label="Add order" clear done="Order added." className="space-y-5">
        <div key={read.n} className="grid sm:grid-cols-2 gap-5">
          <label className="label">Customer<input name="customer" required maxLength={120} className="field" /></label>
          <label className="label">Phone (optional)<input name="phone" type="tel" maxLength={40} className="field" /></label>
          <label className="label">Item<input name="item" required maxLength={200} defaultValue={read.item} className="field" /></label>
          <label className="label">Quantity<input name="quantity" type="number" min={1} max={100000} required defaultValue={read.quantity} className="field" /></label>
          <label className="label">Total price (₦)<input name="price" type="number" min={0} step="0.01" required className="field" /></label>
          <label className="label">Due date (optional)<input name="due" type="date" defaultValue={read.due} className="field" /></label>
          <label className="label sm:col-span-2">Deliver to (optional)<input name="place" maxLength={200} defaultValue={read.place} className="field" /></label>
        </div>
      </ActionForm>
    </>
  );
}
