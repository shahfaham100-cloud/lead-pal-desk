import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { deleteOrder, getOrder, updateOrder } from "@/lib/orders.functions";
import { createUploadUrl, getFileUrl, removeFile } from "@/lib/files.functions";
import { supabase } from "@/integrations/supabase/client";
import {
  FABRICS,
  PRODUCT_TYPES,
  SHIPPING_TYPES,
  SLEEVES,
  STAGES,
  emptyItem,
  fileList,
  orderItems,
  shippingType,
  totalUnits,
  type Order,
  type OrderFile,
  type OrderItem,
  type SizeRow,
} from "@/lib/session";

export const Route = createFileRoute("/orders/$id")({
  head: () => ({
    meta: [
      { title: "Order details — DSX Printing Services" },
      { name: "description", content: "Customer, product spec, files and notes for this order." },
      { property: "og:title", content: "Order details — DSX Printing Services" },
      {
        property: "og:description",
        content: "Customer, product spec, files and notes for this order.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ params }) => getOrder({ data: { id: params.id } }),
  component: OrderDetailPage,
});

const inputClass =
  "w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus:border-primary";

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block min-w-0 ${className ?? ""}`}>
      <span className="label-caps mb-1.5 block">{label}</span>
      {children}
    </label>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel p-6">
      <h2 className="label-caps border-b border-border pb-3">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function formatSize(bytes: number): string {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function FileField({
  label,
  files,
  busy,
  onPick,
  onOpen,
  onRemove,
  editable = true,
}: {
  label: string;
  files: OrderFile[];
  busy: boolean;
  onPick: (files: File[]) => void;
  onOpen: (path: string) => void;
  onRemove: (path: string) => void;
  editable?: boolean;
}) {
  return (
    <div>
      <span className="label-caps mb-1.5 block">{label}</span>
      {files.length > 0 && (
        <ul className="mb-2 space-y-1.5">
          {files.map((file) => (
            <li
              key={file.path}
              className="flex items-center justify-between gap-3 rounded-md border border-border bg-secondary/40 px-3 py-2 text-sm"
            >
              <button
                type="button"
                onClick={() => onOpen(file.path)}
                className="truncate text-left text-primary hover:underline"
              >
                {file.name}
              </button>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-xs text-muted-foreground">{formatSize(file.size)}</span>
                {editable && (
                  <button
                    type="button"
                    onClick={() => onRemove(file.path)}
                    className="text-sm text-destructive hover:underline"
                    aria-label={`Remove ${file.name}`}
                  >
                    ✕
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {editable && (
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3 py-2 text-sm hover:bg-secondary">
          <input
            type="file"
            multiple
            className="hidden"
            disabled={busy}
            onChange={(event) => {
              const picked = Array.from(event.target.files ?? []);
              event.target.value = "";
              if (picked.length > 0) onPick(picked);
            }}
          />
          {busy ? "Uploading…" : files.length > 0 ? "+ Add more files" : "+ Upload files"}
        </label>
      )}
    </div>
  );
}

function OrderDetailPage() {
  const { role, user, order: initial } = Route.useLoaderData();
  const router = useRouter();
  const save = useServerFn(updateOrder);
  const remove = useServerFn(deleteOrder);
  const signUpload = useServerFn(createUploadUrl);
  const signDownload = useServerFn(getFileUrl);
  const deleteFile = useServerFn(removeFile);
  const [form, setForm] = useState<Order>({
    ...initial,
    items: orderItems(initial).map((item) => ({
      ...item,
      sleeves: SLEEVES.includes(item.sleeves as (typeof SLEEVES)[number])
        ? item.sleeves
        : SLEEVES[0],
      other_text: item.other_text ?? "",
    })),
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const items = form.items;
  const isVendor = role === "Vendor";

  useEffect(() => {
    for (const item of items) {
      const path = item.image?.path;
      if (path && !imageUrls[path]) {
        signDownload({ data: { path } })
          .then(({ url }) => setImageUrls((current) => ({ ...current, [path]: url })))
          .catch(() => {});
      }
    }
  }, [items, imageUrls, signDownload]);

  type FileField = "mockup_files" | "print_files";

  async function persistFiles(field: FileField, list: OrderFile[]) {
    setForm((current) => ({ ...current, [field]: list }));
    const { order } = await save({ data: { id: form.id, patch: { [field]: list } } });
    setForm((current) => ({ ...current, [field]: fileList(order[field]) }));
    router.invalidate();
  }

  async function upload(field: FileField, picked: File[]) {
    setUploading(field);
    try {
      const uploaded: OrderFile[] = [];
      for (const file of picked) {
        const { path, token } = await signUpload({
          data: { orderId: form.id, field, fileName: file.name },
        });
        const { error } = await supabase.storage
          .from("order-files")
          .uploadToSignedUrl(path, token, file);
        if (error) throw new Error(error.message);
        uploaded.push({ name: file.name, path, size: file.size });
      }
      await persistFiles(field, [...fileList(form[field]), ...uploaded]);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  async function openFile(path: string) {
    const { url } = await signDownload({ data: { path } });
    window.open(url, "_blank", "noopener");
  }

  async function removeUploaded(field: FileField, path: string) {
    await deleteFile({ data: { path } });
    await persistFiles(
      field,
      fileList(form[field]).filter((file) => file.path !== path),
    );
  }

  async function uploadItemImage(index: number, file: File) {
    setUploading(`item-${index}`);
    try {
      const { path, token } = await signUpload({
        data: { orderId: form.id, field: "item_images", fileName: file.name },
      });
      const { error } = await supabase.storage
        .from("order-files")
        .uploadToSignedUrl(path, token, file);
      if (error) throw new Error(error.message);
      const image: OrderFile = { name: file.name, path, size: file.size };
      const next = items.map((item, i) => (i === index ? { ...item, image } : item));
      setForm((current) => ({ ...current, items: next }));
      const { order } = await save({ data: { id: form.id, patch: { items: next } } });
      setForm((current) => ({ ...current, items: orderItems(order) }));
      const { url } = await signDownload({ data: { path } });
      setImageUrls((current) => ({ ...current, [path]: url }));
    } catch (error) {
      alert(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(null);
    }
  }

  async function removeItemImage(index: number) {
    const image = items[index]?.image;
    if (!image) return;
    await deleteFile({ data: { path: image.path } });
    const next = items.map((item, i) => (i === index ? { ...item, image: null } : item));
    setForm((current) => ({ ...current, items: next }));
    await save({ data: { id: form.id, patch: { items: next } } });
  }

  function set<K extends keyof Order>(key: K, value: Order[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function setItems(next: OrderItem[]) {
    set("items", next);
  }

  function setItem(index: number, patch: Partial<OrderItem>) {
    setItems(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function setSize(itemIndex: number, sizeIndex: number, patch: Partial<SizeRow>) {
    const item = items[itemIndex];
    if (!item) return;
    setItem(itemIndex, {
      sizes: item.sizes.map((row, i) => (i === sizeIndex ? { ...row, ...patch } : row)),
    });
  }

  async function onSave() {
    setSaving(true);
    const { order } = await save({
      data: {
        id: form.id,
        patch: {
          customer_name: form.customer_name,
          email: form.email,
          phone: form.phone,
          delivery_address: form.delivery_address,
          items: form.items,
          mockup_url: form.mockup_url,
          print_files_url: form.print_files_url,
          tracking_number: form.tracking_number,
          shipping_company: form.shipping_company,
          dispatch_date: form.dispatch_date,
          shipping_type: shippingType(form.shipping_type),
          stage: form.stage,
          sales_notes: form.sales_notes,
          sales_agent_name: form.sales_agent_name,
          designer_notes: form.designer_notes,
          vendor_notes: form.vendor_notes,
        },
      },
    });

    setForm({ ...order, items: orderItems(order) });
    setSaving(false);
    setSaved(true);
    router.invalidate();
  }

  async function onDelete() {
    if (!confirm(`Delete ${form.order_no}? This can't be undone.`)) return;
    await remove({ data: { id: form.id } });
    router.navigate({ to: "/orders" });
  }

  return (
    <div className="min-h-screen">
      <AppHeader user={user} />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <Link to="/orders" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to orders
        </Link>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-mono text-2xl font-bold">{form.order_no}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Created {new Date(form.created_at).toLocaleDateString()} by{" "}
              <strong className="font-semibold text-foreground">
                {form.created_by_name || form.created_by_role}
              </strong>
              {(form.updated_by_role || form.updated_by_name) && (
                <>
                  {" "}
                  · Modified at {new Date(form.updated_at).toLocaleString()}, by{" "}
                  <strong className="font-semibold text-foreground">
                    {form.updated_by_role || form.updated_by_name}
                  </strong>
                  {form.updated_by_role && form.updated_by_name && ` (${form.updated_by_name})`}
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="label-caps">Stage</span>
            <select
              value={form.stage}
              onChange={(event) => set("stage", event.target.value)}
              className="rounded-md border border-input bg-card px-3 py-2 text-sm font-semibold outline-none focus:border-primary"
            >
              {STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <fieldset disabled={isVendor} className="contents">
            <Panel title="Customer & delivery">
              <Field label="Sales agent name">
                {role === "Admin" ? (
                  <input
                    className={inputClass}
                    placeholder="e.g. Ali"
                    value={form.sales_agent_name}
                    onChange={(event) => set("sales_agent_name", event.target.value)}
                  />
                ) : (
                  <p className="rounded-md border border-border bg-secondary px-3 py-2 text-sm">
                    {form.sales_agent_name || "—"}
                  </p>
                )}
              </Field>
              <Field label="Customer name">
                <input
                  className={inputClass}
                  value={form.customer_name}
                  onChange={(event) => set("customer_name", event.target.value)}
                />
              </Field>
              <Field label="Email">
                <input
                  type="email"
                  className={inputClass}
                  value={form.email}
                  onChange={(event) => set("email", event.target.value)}
                />
              </Field>
              <Field label="Phone">
                <input
                  className={inputClass}
                  value={form.phone}
                  onChange={(event) => set("phone", event.target.value)}
                />
              </Field>
              <Field label="Delivery address">
                <textarea
                  rows={3}
                  className={inputClass}
                  value={form.delivery_address}
                  onChange={(event) => set("delivery_address", event.target.value)}
                />
              </Field>
            </Panel>
          </fieldset>

          <div className="grid gap-6">
            <Panel title="Files">
              <FileField
                label="Approved design (mockup)"
                files={fileList(form.mockup_files)}
                busy={uploading === "mockup_files"}
                onPick={(files) => upload("mockup_files", files)}
                onOpen={openFile}
                onRemove={(path) => removeUploaded("mockup_files", path)}
                editable={!isVendor}
              />

              <div className="border-t border-border pt-4">
                <p className="mb-3 text-xs text-muted-foreground">
                  For large files, paste a Google Drive link instead of uploading.
                </p>
                <div className="space-y-4">
                  <Field label="Google Drive link — print-ready files">
                    <div className="flex gap-2">
                      <input
                        type="url"
                        className={inputClass}
                        placeholder="https://drive.google.com/..."
                        value={form.print_files_url}
                        onChange={(event) => set("print_files_url", event.target.value)}
                        disabled={isVendor}
                      />
                      {form.print_files_url && (
                        <a
                          href={form.print_files_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 rounded-md border border-input bg-card px-3 py-2 text-sm text-primary hover:bg-secondary"
                        >
                          Open
                        </a>
                      )}
                    </div>
                  </Field>
                </div>
              </div>
            </Panel>

            <Panel title="Shipping">
              <Field label="Shipping type">
                <select
                  className={inputClass}
                  value={shippingType(form.shipping_type)}
                  onChange={(event) => set("shipping_type", event.target.value)}
                >
                  {SHIPPING_TYPES.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </Field>
              {role !== "Sales Agent" && (
                <>
                  <Field label="Tracking number">
                    <input
                      className={inputClass}
                      placeholder="Not added"
                      value={form.tracking_number}
                      onChange={(event) => set("tracking_number", event.target.value)}
                    />
                  </Field>
                  <div className="mt-4">
                    <Field label="Shipping company name / URL">
                      <input
                        className={inputClass}
                        placeholder="e.g. DHL or https://www.dhl.com"
                        value={form.shipping_company}
                        onChange={(event) => set("shipping_company", event.target.value)}
                      />
                    </Field>
                  </div>
                  <div className="mt-4">
                    <Field label="Dispatch / shipping date">
                      <input
                        type="date"
                        className={inputClass}
                        value={form.dispatch_date ?? ""}
                        onChange={(event) => set("dispatch_date", event.target.value || null)}
                      />
                    </Field>
                  </div>
                </>
              )}
            </Panel>
          </div>
        </div>

        <fieldset disabled={isVendor} className="panel mt-6 p-6 disabled:opacity-75">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <h2 className="label-caps">Products ({items.length})</h2>
            <span className="text-sm text-muted-foreground">
              {items.reduce((sum, item) => sum + totalUnits(item.sizes), 0)} units total
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {items.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No products yet — add the first one below.
              </p>
            )}
            {items.map((item, index) => (
              <div key={index} className="rounded-lg border border-border bg-secondary/40 p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="label-caps">Product {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => setItems(items.filter((_, i) => i !== index))}
                    className="rounded-md border border-input bg-card px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10"
                  >
                    Remove product
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-start gap-2.5">
                  <Field label="Product type" className="grow basis-[120px]">
                    <select
                      className={inputClass}
                      value={item.product_type}
                      onChange={(event) => setItem(index, { product_type: event.target.value })}
                    >
                      {PRODUCT_TYPES.map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                  </Field>
                  {item.product_type === "Other" && (
                    <Field label="Specify product" className="grow basis-[150px]">
                      <input
                        className={inputClass}
                        placeholder="e.g. Cargo Pants"
                        value={item.other_text}
                        onChange={(event) => setItem(index, { other_text: event.target.value })}
                      />
                    </Field>
                  )}
                  <Field label="Sleeves" className="grow basis-[105px]">
                    <select
                      className={inputClass}
                      value={item.sleeves}
                      onChange={(event) => setItem(index, { sleeves: event.target.value })}
                    >
                      {SLEEVES.map((sleeve) => (
                        <option key={sleeve}>{sleeve}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Fabric" className="grow basis-[105px]">
                    <select
                      className={inputClass}
                      value={item.fabric}
                      onChange={(event) => setItem(index, { fabric: event.target.value })}
                    >
                      {FABRICS.map((fabric) => (
                        <option key={fabric}>{fabric}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Color" className="grow basis-[95px]">
                    <input
                      className={inputClass}
                      value={item.color}
                      onChange={(event) => setItem(index, { color: event.target.value })}
                    />
                  </Field>
                </div>

                <div className="mt-4">
                  <span className="label-caps mb-1.5 block">Product image</span>
                  {item.image ? (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openFile(item.image!.path)}
                        className="block h-20 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-card"
                        aria-label={`Preview ${item.image.name}`}
                      >
                        {imageUrls[item.image.path] ? (
                          <img
                            src={imageUrls[item.image.path]}
                            alt={item.image.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center text-xs text-muted-foreground">
                            Loading…
                          </span>
                        )}
                      </button>
                      <div className="min-w-0">
                        <p className="truncate text-sm">{item.image.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatSize(item.image.size)}
                        </p>
                        {!isVendor && (
                          <button
                            type="button"
                            onClick={() => removeItemImage(index)}
                            className="mt-1 text-sm text-destructive hover:underline"
                          >
                            Remove image
                          </button>
                        )}
                      </div>
                    </div>
                  ) : isVendor ? (
                    <p className="text-sm text-muted-foreground">No image uploaded.</p>
                  ) : (
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3 py-2 text-sm hover:bg-secondary">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading === `item-${index}`}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          event.target.value = "";
                          if (file) uploadItemImage(index, file);
                        }}
                      />
                      {uploading === `item-${index}` ? "Uploading…" : "+ Upload image"}
                    </label>
                  )}
                </div>

                <div className="mt-4">
                  <span className="label-caps mb-1.5 block">
                    Sizing & quantities · {totalUnits(item.sizes)} units
                  </span>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {item.sizes.map((row, sizeIndex) => (
                      <div key={sizeIndex} className="flex gap-2">
                        <input
                          className={inputClass}
                          value={row.size}
                          placeholder="Size"
                          onChange={(event) =>
                            setSize(index, sizeIndex, { size: event.target.value })
                          }
                        />
                        <input
                          type="number"
                          min={0}
                          className="w-24 rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus:border-primary"
                          value={row.qty}
                          onChange={(event) =>
                            setSize(index, sizeIndex, { qty: Number(event.target.value) })
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setItem(index, {
                              sizes: item.sizes.filter((_, i) => i !== sizeIndex),
                            })
                          }
                          className="rounded-md border border-input bg-card px-3 text-sm text-destructive hover:bg-destructive/10"
                          aria-label={`Remove size ${row.size}`}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setItem(index, { sizes: [...item.sizes, { size: "", qty: 0 }] })}
                    className="mt-3 rounded-md border border-input bg-card px-3 py-1.5 text-sm hover:bg-secondary"
                  >
                    + Add size
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setItems([...items, emptyItem()])}
            className="mt-4 rounded-md border border-primary/40 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10"
          >
            + Add product
          </button>
        </fieldset>

        <div className="mt-6">
          <Panel title="Notes">
            <div className="grid gap-4 lg:grid-cols-2">
              <Field label="Sales notes">
                <textarea
                  rows={4}
                  className={inputClass}
                  placeholder="Placement, print method, artwork tweaks…"
                  value={form.sales_notes}
                  onChange={(event) => set("sales_notes", event.target.value)}
                  disabled={isVendor}
                />
              </Field>
              <Field label="Production notes">
                <textarea
                  rows={4}
                  className={inputClass}
                  placeholder="Production or vendor updates…"
                  value={form.vendor_notes}
                  onChange={(event) => set("vendor_notes", event.target.value)}
                />
              </Field>
            </div>
          </Panel>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div>
            {role === "Admin" && (
              <button
                onClick={onDelete}
                className="rounded-md border border-destructive/40 px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10"
              >
                Delete order
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            {saved && <span className="text-sm text-primary">Saved</span>}
            <button
              onClick={onSave}
              disabled={saving}
              className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
