import { loadOrders, requireBusiness } from "@/lib/business";
import { toCsv } from "@/lib/order-numbers";
import { includes } from "@/lib/plans";

/** The person's own orders as a spreadsheet file. */
export async function GET() {
  const { supabase, business } = await requireBusiness("/business/numbers");
  if (!includes(business.plan, "premium")) return new Response("This needs Premium Pro.", { status: 403 });
  // The mark at the start tells Excel that the file is UTF-8
  return new Response(`\uFEFF${toCsv(await loadOrders(supabase, business.id))}`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="orders.csv"', "Cache-Control": "private, no-store" } });
}
