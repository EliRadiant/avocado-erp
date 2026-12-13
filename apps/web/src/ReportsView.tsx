import { useState, type FormEvent } from "react";
import type { FactoryReport, FactoryReportDay, FactoryReportMetrics } from "./api";
import { Icon, type IconName } from "./Icon";

type ReportPeriod = { from: string; to: string };

type ReportsViewProps = {
  report: FactoryReport | null;
  filters: ReportPeriod;
  onGenerate: (period: ReportPeriod) => void;
};

function formatNumber(value: string | number, maximumFractionDigits = 2) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits });
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function csvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function exportCsv(report: FactoryReport) {
  const headers = ["Date"];
  const metricsForRow = (row: FactoryReportMetrics): string[] => {
    const values: string[] = [];
    if (row.intakes) {
      if (headers.length === 1) headers.push("Intake deliveries", "Accepted avocado (kg)", "Rejected avocado (kg)", "Intake value (RWF)");
      values.push(
        String(row.intakes.deliveries),
        row.intakes.acceptedKg,
        row.intakes.rejectedKg,
        row.intakes.purchaseValueRwf,
      );
    }
    if (row.production) {
      if (!headers.includes("Completed production runs")) {
        headers.push("Completed production runs", "Fruit processed (kg)", "Oil produced (L)");
      }
      values.push(
        String(row.production.completedRuns),
        row.production.fruitProcessedKg,
        row.production.oilProducedLitres,
      );
    }
    if (row.quality) {
      if (!headers.includes("Quality inspections")) {
        headers.push("Quality inspections", "Passed inspections", "Failed inspections", "Pending inspections");
      }
      values.push(
        String(row.quality.inspections),
        String(row.quality.passed),
        String(row.quality.failed),
        String(row.quality.pending),
      );
    }
    if (row.orders) {
      if (!headers.includes("Customer orders")) {
        headers.push("Customer orders", "Open orders", "Open order value (RWF)");
      }
      values.push(
        String(row.orders.orders),
        String(row.orders.openOrders),
        row.orders.openOrderValueRwf,
      );
    }
    return values;
  };

  const totalValues = metricsForRow(report.totals);
  const rows = [
    headers,
    ["Reporting period total", ...totalValues],
    ...report.daily.map((day) => [day.date, ...metricsForRow(day)]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `afrizola-report-${report.from}-to-${report.to}.csv`;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export default function ReportsView({ report, filters, onGenerate }: ReportsViewProps) {
  const [from, setFrom] = useState(filters.from);
  const [to, setTo] = useState(filters.to);
  const [dateError, setDateError] = useState("");

  function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (from > to) {
      setDateError("The start date must be on or before the end date.");
      return;
    }
    if ((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000 > 365) {
      setDateError("Choose a date range of 366 days or less.");
      return;
    }
    setDateError("");
    onGenerate({ from, to });
  }

  const cards: Array<{ label: string; value: string; detail: string; icon: IconName; color: string }> = [];
  if (report?.totals.intakes) {
    const intake = report.totals.intakes;
    cards.push({
      label: "Avocado deliveries",
      value: formatNumber(intake.deliveries, 0),
      detail: `${formatNumber(intake.acceptedKg)} kg accepted · ${formatNumber(intake.rejectedKg)} kg rejected`,
      icon: "intake",
      color: "orange",
    });
  }
  if (report?.totals.production) {
    const production = report.totals.production;
    cards.push({
      label: "Completed production runs",
      value: formatNumber(production.completedRuns, 0),
      detail: `${formatNumber(production.oilProducedLitres)} L oil produced`,
      icon: "production",
      color: "green",
    });
  }
  if (report?.totals.quality) {
    const quality = report.totals.quality;
    cards.push({
      label: "Quality inspections",
      value: formatNumber(quality.inspections, 0),
      detail: `${formatNumber(quality.passed, 0)} passed · ${formatNumber(quality.failed, 0)} failed · ${formatNumber(quality.pending, 0)} pending`,
      icon: "quality",
      color: "purple",
    });
  }
  if (report?.totals.orders) {
    const orders = report.totals.orders;
    cards.push({
      label: "Customer orders",
      value: formatNumber(orders.orders, 0),
      detail: `${formatNumber(orders.openOrders, 0)} open · ${formatNumber(orders.openOrderValueRwf, 0)} RWF`,
      icon: "orders",
      color: "blue",
    });
  }
  const dailyColumnCount = report
    ? 1 + (report.totals.intakes ? 2 : 0) + (report.totals.production ? 2 : 0)
      + (report.totals.quality ? 3 : 0) + (report.totals.orders ? 2 : 0)
    : 1;

  return (
    <>
      <div className="page-heading report-heading">
        <div>
          <p className="eyebrow">FACTORY INSIGHTS</p>
          <h1>Reports</h1>
          <p className="subtitle">Review intake, production, quality, and order activity for a selected period.</p>
        </div>
        <button
          className="secondary-button report-export-button"
          type="button"
          onClick={() => report && exportCsv(report)}
          disabled={!report || report.daily.length === 0}
        >
          <Icon name="report" size={16} />
          Export CSV
        </button>
      </div>

      <form className="content-card report-filter-card" onSubmit={submitReport}>
        <label className="field-label">
          From
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} required />
        </label>
        <label className="field-label">
          To
          <input type="date" value={to} onChange={(event) => setTo(event.target.value)} required />
        </label>
        <button className="primary-button report-generate-button" type="submit">
          <Icon name="calendar" size={16} />
          Generate report
        </button>
        {dateError && <p className="report-date-error" role="alert">{dateError}</p>}
      </form>

      {report && (
        <p className="report-period-note">
          Showing {formatDate(report.from)} – {formatDate(report.to)} · daily totals include all records for these dates
        </p>
      )}

      {cards.length > 0 ? (
        <div className="report-summary-grid">
          {cards.map((card) => (
            <section className="content-card report-summary-card" key={card.label}>
              <div className="report-card-heading">
                <p>{card.label}</p>
                <span className={`metric-icon ${card.color}`}><Icon name={card.icon} size={18} /></span>
              </div>
              <strong>{card.value}</strong>
              <small>{card.detail}</small>
            </section>
          ))}
        </div>
      ) : report ? (
        <section className="content-card report-no-access">
          Your role does not have access to detailed report categories.
        </section>
      ) : null}

      {report && (
        <section className="content-card report-daily-card">
          <div className="section-heading">
            <div><h2>Daily activity</h2><p>{report.daily.length} {report.daily.length === 1 ? "day" : "days"} in this reporting period</p></div>
          </div>
          <div className="report-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  {report.totals.intakes && <><th>Deliveries</th><th>Accepted (kg)</th></>}
                  {report.totals.production && <><th>Production runs</th><th>Oil (L)</th></>}
                  {report.totals.quality && <><th>Inspections</th><th>Passed</th><th>Failed</th></>}
                  {report.totals.orders && <><th>Orders</th><th>Open value (RWF)</th></>}
                </tr>
              </thead>
              <tbody>
                {report.daily.length === 0 ? (
                  <tr><td className="empty-cell" colSpan={dailyColumnCount}>No activity was recorded for these dates.</td></tr>
                ) : report.daily.map((day: FactoryReportDay) => (
                  <tr key={day.date}>
                    <td>{formatDate(day.date)}</td>
                    {day.intakes && <><td>{formatNumber(day.intakes.deliveries, 0)}</td><td>{formatNumber(day.intakes.acceptedKg)}</td></>}
                    {day.production && <><td>{formatNumber(day.production.completedRuns, 0)}</td><td>{formatNumber(day.production.oilProducedLitres)}</td></>}
                    {day.quality && <><td>{formatNumber(day.quality.inspections, 0)}</td><td>{formatNumber(day.quality.passed, 0)}</td><td>{formatNumber(day.quality.failed, 0)}</td></>}
                    {day.orders && <><td>{formatNumber(day.orders.orders, 0)}</td><td>{formatNumber(day.orders.openOrderValueRwf, 0)}</td></>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
