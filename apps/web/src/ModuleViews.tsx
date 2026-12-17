import { useState, type FormEvent } from "react";
import {
  api,
  type Customer,
  type InventoryBatch,
  type ProductionRun,
  type QualityInspection,
  type SalesOrder,
} from "./api";
import { useI18n } from "./i18n";

type Props = {
  batches: InventoryBatch[];
  onSaved: () => Promise<void>;
};

function PageHeader(props: { eyebrow: string; title: string; subtitle: string }) {
  const { t } = useI18n();
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{t(props.eyebrow)}</p>
        <h1>{t(props.title)}</h1>
        <p className="subtitle">{t(props.subtitle)}</p>
      </div>
    </div>
  );
}

function FormError({ message }: { message: string }) {
  return message ? <p className="module-error" role="alert">{message}</p> : null;
}

function BatchSelect(props: {
  batches: InventoryBatch[];
  name: string;
  fruitOnly?: boolean;
  includeQuarantined?: boolean;
}) {
  const { t, locale } = useI18n();
  const choices = props.batches.filter((batch) =>
    (props.includeQuarantined || batch.stockStatus === "available") &&
    Number(batch.quantity) > 0 &&
    (!props.fruitOnly || (/avocado fruit/i.test(batch.itemName) && batch.unit === "kg")),
  );

  return (
    <label className="field-label">
      {t(props.fruitOnly ? "Avocado fruit lot" : "Inventory lot")}
      <select name={props.name} required defaultValue="">
        <option value="" disabled>{t(choices.length ? "Select a batch" : "No available batches")}</option>
        {choices.map((batch) => (
          <option value={batch.id} key={batch.id}>
            {batch.batchCode} · {batch.itemName} · {Number(batch.quantity).toLocaleString(locale)} {batch.unit}
          </option>
        ))}
      </select>
    </label>
  );
}

function InputField(props: {
  name: string;
  label: string;
  type?: string;
  min?: string;
  step?: string;
  placeholder?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  const { t } = useI18n();
  return (
    <label className="field-label">
      {t(props.label)}
      <input
        name={props.name}
        type={props.type ?? "text"}
        min={props.min}
        step={props.step}
        placeholder={props.placeholder ? t(props.placeholder) : undefined}
        required={props.required}
        defaultValue={props.defaultValue}
      />
    </label>
  );
}

export function ProductionView(props: Props & { runs: ProductionRun[]; canWrite: boolean }) {
  const { t, locale } = useI18n();
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setError("");
    try {
      await api.createProductionRun({
        inputBatchId: String(form.get("inputBatchId") ?? ""),
        inputQuantityKg: Number(form.get("inputQuantityKg")),
        oilQuantityLitres: Number(form.get("oilQuantityLitres")),
        pomaceQuantityKg: Number(form.get("pomaceQuantityKg") || 0),
        notes: String(form.get("notes") ?? ""),
      });
      formElement.reset();
      await props.onSaved();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : t("Could not register production."));
    }
  }

  return (
    <>
      <PageHeader eyebrow="MANUFACTURING" title="Production" subtitle="Record avocado processing runs and the batches they produce." />
      <div className={`grid gap-5 ${props.canWrite ? "xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]" : ""}`}>
        <section className="content-card">
          <div className="section-heading"><div><h2>{t("Production register")}</h2><p>{t("{count} completed runs recorded", { count: props.runs.length })}</p></div></div>
          <div className="overflow-x-auto">
            <table><thead><tr><th>{t("Run")}</th><th>{t("Avocado input")}</th><th>{t("Oil and by-products")}</th><th>{t("Completed")}</th></tr></thead>
              <tbody>{props.runs.length === 0 ? <EmptyRow columns={4} label="No production runs registered yet." /> : props.runs.map((run) => (
                <tr key={run.id}>
                  <td><span className="code-tag">{run.batchCode}</span><span className="block pt-1 capitalize">{t(run.status.replace("_", " "))}</span></td>
                  <td><span className="block font-medium text-slate-800">{run.inputBatchCode}</span>{Number(run.inputQuantityKg).toLocaleString(locale)} kg</td>
                  <td>{run.outputs.map((output) => <span className="block" key={output.batchCode}>{output.itemName}: {Number(output.quantity).toLocaleString(locale)} {output.unit} <span className="code-tag">{output.batchCode}</span></span>)}</td>
                  <td>{new Date(run.completedAt).toLocaleDateString(locale)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
        {props.canWrite && <section className="content-card h-fit">
          <div className="section-heading"><div><h2>{t("Register production run")}</h2><p>{t("Consumed fruit is deducted; oil lots are added to inventory.")}</p></div></div>
          <form onSubmit={submit} className="space-y-4">
            <BatchSelect batches={props.batches} name="inputBatchId" fruitOnly />
            <div className="grid grid-cols-2 gap-3">
              <InputField name="inputQuantityKg" label="Fruit consumed (kg)" type="number" min="0.001" step="0.001" required />
              <InputField name="oilQuantityLitres" label="Oil produced (L)" type="number" min="0.001" step="0.001" required />
            </div>
            <InputField name="pomaceQuantityKg" label="Pomace produced (kg)" type="number" min="0" step="0.001" defaultValue="0" />
            <label className="field-label">{t("Notes")}<textarea name="notes" rows={2} placeholder={t("Optional run notes")} /></label>
            <FormError message={error} />
            <p className="form-hint">{t("This register currently supports one fruit lot and records the run as completed when saved.")}</p>
            <button className="primary-button w-full">{t("Save production run")}</button>
          </form>
        </section>}
      </div>
    </>
  );
}

export function QualityView(props: Props & { inspections: QualityInspection[]; canWrite: boolean }) {
  const { t, locale } = useI18n();
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const measurements: Record<string, string | number> = {};
    for (const [field, key] of [
      ["dryMatterPercent", "dryMatterPercent"],
      ["acidityPercent", "acidityPercent"],
      ["peroxideValue", "peroxideValue"],
      ["moisturePercent", "moisturePercent"],
    ]) {
      const value = String(form.get(field) ?? "");
      if (value) measurements[key] = Number(value);
    }
    setError("");
    try {
      await api.createQualityInspection({
        inventoryBatchId: String(form.get("inventoryBatchId") ?? ""),
        inspectorName: String(form.get("inspectorName") ?? ""),
        status: String(form.get("status")) as QualityInspection["status"],
        measurements,
        notes: String(form.get("notes") ?? ""),
      });
      formElement.reset();
      await props.onSaved();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : t("Could not save inspection."));
    }
  }

  return (
    <>
      <PageHeader eyebrow="QUALITY CONTROL" title="Quality inspections" subtitle="Record lab checks against avocado and oil inventory batches." />
      <div className={`grid gap-5 ${props.canWrite ? "xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]" : ""}`}>
        <section className="content-card">
          <div className="section-heading"><div><h2>{t("Inspection register")}</h2><p>{t("{count} inspections recorded", { count: props.inspections.length })}</p></div></div>
          <div className="overflow-x-auto">
            <table><thead><tr><th>{t("Date")}</th><th>{t("Batch")}</th><th>{t("Inspector")}</th><th>{t("Result")}</th><th>{t("Measurements")}</th></tr></thead>
              <tbody>{props.inspections.length === 0 ? <EmptyRow columns={5} label="No quality inspections recorded yet." /> : props.inspections.map((inspection) => (
                <tr key={inspection.id}>
                  <td>{new Date(inspection.inspectedAt).toLocaleDateString(locale)}</td>
                  <td><span className="block font-medium text-slate-800">{inspection.batchCode}</span>{inspection.itemName}</td>
                  <td>{inspection.inspectorName}</td>
                  <td><StatusTag status={inspection.status} /></td>
                  <td>{Object.entries(inspection.measurements).map(([name, value]) => `${t(measurementLabel(name))} ${value}`).join(" · ") || "—"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
        {props.canWrite && <section className="content-card h-fit">
          <div className="section-heading"><div><h2>{t("Record inspection")}</h2><p>{t("A failed result quarantines its inventory batch.")}</p></div></div>
          <form onSubmit={submit} className="space-y-4">
            <BatchSelect batches={props.batches} name="inventoryBatchId" includeQuarantined />
            <InputField name="inspectorName" label="Inspector" required placeholder="Inspector name" />
            <label className="field-label">{t("Result")}<select name="status" defaultValue="passed"><option value="passed">{t("Passed")}</option><option value="failed">{t("Failed — quarantine batch")}</option><option value="pending">{t("Pending")}</option></select></label>
            <div className="grid grid-cols-2 gap-3">
              <InputField name="dryMatterPercent" label="Dry matter (%)" type="number" min="0" step="0.01" />
              <InputField name="acidityPercent" label="Acidity / FFA (%)" type="number" min="0" step="0.01" />
              <InputField name="peroxideValue" label="Peroxide value" type="number" min="0" step="0.01" />
              <InputField name="moisturePercent" label="Moisture (%)" type="number" min="0" step="0.01" />
            </div>
            <label className="field-label">{t("Notes")}<textarea name="notes" rows={2} placeholder={t("Optional lab observations")} /></label>
            <FormError message={error} />
            <button className="primary-button w-full">{t("Save inspection")}</button>
          </form>
        </section>}
      </div>
    </>
  );
}

export function OrdersView(props: { customers: Customer[]; orders: SalesOrder[]; onSaved: () => Promise<void>; canWrite: boolean }) {
  const { t, locale } = useI18n();
  const [customerError, setCustomerError] = useState("");
  const [orderError, setOrderError] = useState("");

  async function addCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setCustomerError("");
    try {
      await api.createCustomer({
        customerName: String(form.get("customerName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        email: String(form.get("email") ?? ""),
      });
      formElement.reset();
      await props.onSaved();
    } catch (submitError) {
      setCustomerError(submitError instanceof Error ? submitError.message : t("Could not register customer."));
    }
  }

  async function addOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setOrderError("");
    try {
      await api.createOrder({
        customerId: String(form.get("customerId") ?? ""),
        itemName: String(form.get("itemName") ?? ""),
        quantity: Number(form.get("quantity")),
        unitPrice: Number(form.get("unitPrice")),
        notes: String(form.get("notes") ?? ""),
      });
      formElement.reset();
      await props.onSaved();
    } catch (submitError) {
      setOrderError(submitError instanceof Error ? submitError.message : t("Could not register order."));
    }
  }

  return (
    <>
      <PageHeader eyebrow="CUSTOMER SALES" title="Orders" subtitle="Register customers and the product orders they place with the factory." />
      <div className={`grid gap-5 ${props.canWrite ? "xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]" : ""}`}>
        <section className="content-card">
          <div className="section-heading"><div><h2>{t("Order register")}</h2><p>{t("{count} orders registered", { count: props.orders.length })}</p></div></div>
          <div className="overflow-x-auto">
            <table><thead><tr><th>{t("Order")}</th><th>{t("Customer")}</th><th>{t("Product")}</th><th>{t("Quantity")}</th><th>{t("Total (RWF)")}</th><th>{t("Status")}</th></tr></thead>
              <tbody>{props.orders.length === 0 ? <EmptyRow columns={6} label="No customer orders registered yet." /> : props.orders.map((order) => (
                <tr key={order.id}>
                  <td><span className="code-tag">{order.orderCode}</span><span className="block pt-1">{new Date(order.orderDate).toLocaleDateString(locale)}</span></td>
                  <td className="font-medium text-slate-800">{order.customerName}</td>
                  <td>{order.items.map((item) => item.itemName).join(", ")}</td>
                  <td>{order.items.map((item) => `${Number(item.quantity).toLocaleString(locale)}`).join(", ")}</td>
                  <td>{Number(order.totalAmount).toLocaleString(locale)}</td>
                  <td><StatusTag status={order.status} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
        {props.canWrite && <div className="space-y-5">
          <section className="content-card">
            <div className="section-heading"><div><h2>{t("Register customer")}</h2><p>{t("{count} customers on file", { count: props.customers.length })}</p></div></div>
            <form onSubmit={addCustomer} className="space-y-3">
              <InputField name="customerName" label="Customer / business name" required placeholder="Customer name" />
              <InputField name="phone" label="Phone" placeholder="+250 7xx xxx xxx" />
              <InputField name="email" label="Email" type="email" placeholder="name@example.com" />
              <FormError message={customerError} />
              <button className="secondary-button w-full">{t("Add customer")}</button>
            </form>
          </section>
          <section className="content-card">
            <div className="section-heading"><div><h2>{t("Register customer order")}</h2><p>{t("Creates a draft order record; this does not reserve stock.")}</p></div></div>
            {props.customers.length === 0 ? <p className="empty-note">{t("Register a customer before adding an order.")}</p> : (
              <form onSubmit={addOrder} className="space-y-3">
                <label className="field-label">{t("Customer")}<select name="customerId" required defaultValue=""><option value="" disabled>{t("Select customer")}</option>{props.customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.customerName}</option>)}</select></label>
                <InputField name="itemName" label="Product / item" required placeholder="e.g. Avocado oil 500 ml" />
                <div className="grid grid-cols-2 gap-3">
                  <InputField name="quantity" label="Quantity" type="number" min="0.001" step="0.001" required />
                  <InputField name="unitPrice" label="Unit price (RWF)" type="number" min="0" step="0.01" required />
                </div>
                <label className="field-label">{t("Notes")}<textarea name="notes" rows={2} placeholder={t("Optional order notes")} /></label>
                <FormError message={orderError} />
                <button className="primary-button w-full">{t("Save order")}</button>
              </form>
            )}
          </section>
        </div>}
      </div>
    </>
  );
}

function StatusTag({ status }: { status: string }) {
  const { t } = useI18n();
  return <span className={`status-tag ${status}`}>{t(status.replace("_", " "))}</span>;
}

function measurementLabel(name: string) {
  return ({
    dryMatterPercent: "Dry matter:",
    acidityPercent: "FFA:",
    peroxideValue: "Peroxide:",
    moisturePercent: "Moisture:",
  })[name] ?? `${name}:`;
}

function EmptyRow(props: { columns: number; label: string }) {
  const { t } = useI18n();
  return <tr><td className="empty-cell" colSpan={props.columns}>{t(props.label)}</td></tr>;
}
