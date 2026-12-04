import { createServerFn } from "@tanstack/react-start";
import { notFound } from "@tanstack/react-router";
import {
  FABRICS,
  PRODUCT_TYPES,
  SLEEVES,
  STAGES,
  emptyItem,
  shippingType,
  type Order,
  type OrderItem,
  type SizeRow,
} from "./session";

function cleanSizes(value: unknown): SizeRow[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((row) => ({
      size: String((row as SizeRow)?.size ?? "").slice(0, 20),
      qty: Math.max(0, Math.min(100000, Number((row as SizeRow)?.qty) || 0)),
    }))
    .filter((row) => row.size.length > 0);
}

function cleanItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 30).map((raw) => {
    const item = (raw ?? {}) as OrderItem;
    const type = String(item.product_type ?? "");
    const fabric = String(item.fabric ?? "");
    const sleeves = String(item.sleeves ?? "");
    return {
      product_type: PRODUCT_TYPES.includes(type as (typeof PRODUCT_TYPES)[number])
        ? type
        : PRODUCT_TYPES[0],
      other_text: String(item.other_text ?? "").slice(0, 100),
      sleeves: SLEEVES.includes(sleeves as (typeof SLEEVES)[number]) ? sleeves : SLEEVES[0],
      fabric: FABRICS.includes(fabric as (typeof FABRICS)[number]) ? fabric : FABRICS[0],
      color: String(item.color ?? "").slice(0, 100),
      sizes: cleanSizes(item.sizes),
      image: item.image && typeof item.image === "object" && item.image.path
        ? {
            name: String(item.image.name ?? "").slice(0, 200),
            path: String(item.image.path).slice(0, 400),
            size: Math.max(0, Number(item.image.size) || 0),
          }
        : null,
    };
  });
}

function text(value: unknown, max = 500): string {
  return String(value ?? "").slice(0, max);
}

function cleanDate(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : null;
}

export const listOrders = createServerFn({ method: "GET" }).handler(async () => {
  const user = await (await import("./auth.server")).requireUser();
  const role = user.role;
  const { db, dbToken } = await import("./db.server");
  const { data, error } = await db().rpc("dsx_list_orders", { p_token: dbToken() });
  if (error) throw new Error(error.message);
  return { role, user, orders: (data ?? []) as unknown as Order[] };
});

export const getOrder = createServerFn({ method: "GET" })
  .inputValidator((data: { id: string }) => ({ id: String(data.id) }))
  .handler(async ({ data }) => {
      const user = await (await import("./auth.server")).requireUser();
    const role = user.role;
    const { db, dbToken } = await import("./db.server");
    const { data: rows, error } = await db().rpc("dsx_get_order", {
      p_token: dbToken(),
      p_id: data.id,
    });
    const row = rows?.[0];
    if (error) throw new Error(error.message);
    if (!row) throw notFound();
    return { role, user, order: row as unknown as Order };
  });

export const createOrder = createServerFn({ method: "POST" }).handler(async () => {
  const user = await (await import("./auth.server")).requireUser(["Sales Agent", "Admin"]);
  const { db, dbToken } = await import("./db.server");
  const { data, error } = await db().rpc("dsx_create_order_by", {
    p_token: dbToken(),
    p_role: user.role,
    p_items: [emptyItem()] as never,
    p_user_id: user.id,
    p_user_name: user.name,
  });
  if (error) throw new Error(error.message);
  return { order: data as unknown as Order };
});

export type OrderPatch = Partial<
  Omit<
    Order,
    | "id"
    | "order_no"
    | "created_at"
    | "updated_at"
    | "created_by_id"
    | "created_by_name"
    | "updated_by_name"
    | "updated_by_role"
  >
>;

export const updateOrder = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; patch: OrderPatch }) => data)
  .handler(async ({ data }) => {
    const user = await (await import("./auth.server")).requireUser();
    const role = user.role;
    const p = data.patch ?? {};
    // Attribution always comes from the signed-in account, never from the browser.
    const patch: Record<string, unknown> = { updated_by_name: user.name, updated_by_role: role };
    // Shipping type is set by the roles that see the Shipping panel.
    if (role !== "Sales Agent" && "shipping_type" in p) {
      patch["shipping_type"] = shippingType(p.shipping_type);
    }
    if (role === "Vendor") {
      if ("tracking_number" in p) patch["tracking_number"] = text(p.tracking_number);
      if ("shipping_company" in p) patch["shipping_company"] = text(p.shipping_company, 300);
      if ("dispatch_date" in p) patch["dispatch_date"] = cleanDate(p.dispatch_date);
      if ("vendor_notes" in p) patch["vendor_notes"] = text(p.vendor_notes, 4000);
      if ("stage" in p) {
        const stage = String(p.stage);
        if (!STAGES.includes(stage as (typeof STAGES)[number])) throw new Error("Unknown stage");
        patch["stage"] = stage;
      }
    } else {
      const textFields = [
        "customer_name",
        "email",
        "phone",
        "delivery_address",
        "product_type",
        "fabric",
        "color",
        "mockup_url",
        "print_files_url",
        "sales_notes",
        "designer_notes",
        "vendor_notes",
      ] as const;
      for (const field of textFields) {
        if (field in p) patch[field] = text(p[field], field.endsWith("notes") ? 4000 : 500);
      }
      if (role === "Admin" && "tracking_number" in p) {
        patch["tracking_number"] = text(p.tracking_number);
      }
      if (role === "Admin" && "shipping_company" in p) {
        patch["shipping_company"] = text(p.shipping_company, 300);
      }
      if (role === "Admin" && "dispatch_date" in p) {
        patch["dispatch_date"] = cleanDate(p.dispatch_date);
      }
      if (role === "Admin" && "sales_agent_name" in p) {
        patch["sales_agent_name"] = text(p.sales_agent_name, 100);
      }
      if ("delivery_address" in p) patch["delivery_address"] = text(p.delivery_address, 1000);
      for (const field of ["mockup_files", "print_files"] as const) {
        if (field in p) {
          const value = p[field];
          const list = Array.isArray(value) ? value : [];
          patch[field] = list.slice(0, 50).map((file) => ({
            name: text(file?.name, 200),
            path: text(file?.path, 400),
            size: Math.max(0, Number(file?.size) || 0),
          }));
        }
      }
      if ("sizes" in p) patch["sizes"] = cleanSizes(p.sizes);
      if ("items" in p) patch["items"] = cleanItems(p.items);
      if ("stage" in p) {
        const stage = String(p.stage);
        if (!STAGES.includes(stage as (typeof STAGES)[number])) throw new Error("Unknown stage");
        patch["stage"] = stage;
      }
    }

    const { db, dbToken } = await import("./db.server");
    const { data: row, error } = await db().rpc("dsx_update_order", {
      p_token: dbToken(),
      p_id: String(data.id),
      p_patch: patch as never,
    });
    if (error) throw new Error(error.message);
    return { order: row as unknown as Order };
  });

export const deleteOrder = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => ({ id: String(data.id) }))
  .handler(async ({ data }) => {
    await (await import("./auth.server")).requireRole(["Admin"]);
    const { db, dbToken } = await import("./db.server");
    const { error } = await db().rpc("dsx_delete_order", { p_token: dbToken(), p_id: data.id });
    if (error) throw new Error(error.message);
    return { ok: true as const };
  });
