import { useState, type FormEvent } from "react";
import type { FactoryReport, FactoryReportDay, FactoryReportMetrics } from "./api";
import { Icon, type IconName } from "./Icon";
import { useI18n } from "./i18n";

type ReportPeriod = { from: string; to: string };

type ReportsViewProps = {
  report: FactoryReport | null;
  filters: ReportPeriod;
  onGenerate: (period: ReportPeriod) => void;
};

function formatNumber(value: string | number, locale: string, maximumFractionDigits = 2) {
  return Number(value).toLocaleString(locale, { maximumFractionDigits });
}

function formatDate(value: string, locale: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function csvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function exportCsv(report: FactoryReport, t: (key: string) => string) {
  const headers = [t("Date")];
  const metricsForRow = (row: FactoryReportMetrics): string[] => {
    const values: string[] = [];
    if (row.intakes) {
      if (headers.length === 1) headers.push(t("Intake deliveries"), t("Accepted avocado (kg)"), t("Rejected avocado (kg)"), t("Intake value (RWF)"));
      values.push(
        String(row.intakes.deliveries),
        row.intakes.acceptedKg,
        row.intakes.rejectedKg,
        row.intakes.purchaseValueRwf,
      );
    }
    if (row.production) {
      if (!headers.includes(t("Completed production runs"))) {
        headers.push(t("Completed production runs"), t("Fruit processed (kg)"), t("Oil produced (L)"));
      }
      values.push(
        String(row.production.completedRuns),
        row.production.fruitProcessedKg,
        row.production.oilProducedLitres,
      );
    }
    if (row.quality) {
      if (!headers.includes(t("Quality inspections"))) {
        headers.push(t("Quality inspections"), t("Passed inspections"), t("Failed inspections"), t("Pending inspections"));
      }
      values.push(
        String(row.quality.inspections),
        String(row.quality.passed),
        String(row.quality.failed),
        String(row.quality.pending),
      );
    }
    if (row.orders) {
      if (!headers.includes(t("Customer orders"))) {
        headers.push(t("Customer orders"), t("Open orders"), t("Open order value (RWF)"));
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
    [t("Reporting period total"), ...totalValues],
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
  const { t, locale } = useI18n();
  const [from, setFrom] = useState(filters.from);
  const [to, setTo] = useState(filters.to);
  const [dateError, setDateError] = useState("");

  function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (from > to) {
      setDateError(t("The start date must be on or before the end date."));
      return;
    }
    if ((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000 > 365) {
      setDateError(t("Choose a date range of 366 days or less."));
      return;
    }
    setDateError("");
    onGenerate({ from, to });
  }

  const cards: Array<{ label: string; value: string; detail: string; icon: IconName; color: string }> = [];
  if (report?.totals.intakes) {
    const intake = report.totals.intakes;
    cards.push({
      label: t("Avocado deliveries"),
      value: formatNumber(intake.deliveries, locale, 0),
      detail: t("{accepted} kg accepted · {rejected} kg rejected", {
        accepted: formatNumber(intake.acceptedKg, locale),
        rejected: formatNumber(intake.rejectedKg, locale),
      }),
      icon: "intake",
      color: "orange",
    });
  }
  if (report?.totals.production) {
    const production = report.totals.production;
    cards.push({
      label: t("Completed production runs"),
      value: formatNumber(production.completedRuns, locale, 0),
      detail: t("{count} L oil produced", { count: formatNumber(production.oilProducedLitres, locale) }),
      icon: "production",
      color: "green",
    });
  }
  if (report?.totals.quality) {
    const quality = report.totals.quality;
    cards.push({
      label: t("Quality inspections"),
      value: formatNumber(quality.inspections, locale, 0),
      detail: t("{passed} passed · {failed} failed · {pending} pending", {
        passed: formatNumber(quality.passed, locale, 0),
        failed: formatNumber(quality.failed, locale, 0),
        pending: formatNumber(quality.pending, locale, 0),
      }),
      icon: "quality",
      color: "purple",
    });
  }
  if (report?.totals.orders) {
    const orders = report.totals.orders;
    cards.push({
      label: t("Customer orders"),
      value: formatNumber(orders.orders, locale, 0),
      detail: t("{count} open · {value} RWF", {
        count: formatNumber(orders.openOrders, locale, 0),
        value: formatNumber(orders.openOrderValueRwf, locale, 0),
      }),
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
          <p className="eyebrow">{t("FACTORY INSIGHTS")}</p>
          <h1>{t("Reports")}</h1>
          <p className="subtitle">{t("Review intake, production, quality, and order activity for a selected period.")}</p>
        </div>
        <button
          className="secondary-button report-export-button"
          type="button"
          onClick={() => report && exportCsv(report, t)}
          disabled={!report || report.daily.length === 0}
        >
          <Icon name="report" size={16} />
          {t("Export CSV")}
        </button>
      </div>

      <form className="content-card report-filter-card" onSubmit={submitReport}>
        <label className="field-label">
          {t("From")}
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} required />
        </label>
        <label className="field-label">
          {t("To")}
          <input type="date" value={to} onChange={(event) => setTo(event.target.value)} required />
        </label>
        <button className="primary-button report-generate-button" type="submit">
          <Icon name="calendar" size={16} />
          {t("Generate report")}
        </button>
        {dateError && <p className="report-date-error" role="alert">{dateError}</p>}
      </form>

      {report && (
        <p className="report-period-note">
          {t("Showing {from} – {to} · daily totals include all records for these dates", {
            from: formatDate(report.from, locale),
            to: formatDate(report.to, locale),
          })}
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
          {t("Your role does not have access to detailed report categories.")}
        </section>
      ) : null}

      {report && (
        <section className="content-card report-daily-card">
          <div className="section-heading">
            <div><h2>{t("Daily activity")}</h2><p>{t(report.daily.length === 1 ? "{count} day" : "{count} days", { count: report.daily.length })} {t("in this reporting period")}</p></div>
          </div>
          <div className="report-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t("Date")}</th>
                  {report.totals.intakes && <><th>{t("Deliveries")}</th><th>{t("Accepted (kg)")}</th></>}
                  {report.totals.production && <><th>{t("Production runs")}</th><th>{t("Oil (L)")}</th></>}
                  {report.totals.quality && <><th>{t("Inspections")}</th><th>{t("Passed")}</th><th>{t("Failed")}</th></>}
                  {report.totals.orders && <><th>{t("Orders")}</th><th>{t("Open value (RWF)")}</th></>}
                </tr>
              </thead>
              <tbody>
                {report.daily.length === 0 ? (
                  <tr><td className="empty-cell" colSpan={dailyColumnCount}>{t("No activity was recorded for these dates.")}</td></tr>
                ) : report.daily.map((day: FactoryReportDay) => (
                  <tr key={day.date}>
                    <td>{formatDate(day.date, locale)}</td>
                    {day.intakes && <><td>{formatNumber(day.intakes.deliveries, locale, 0)}</td><td>{formatNumber(day.intakes.acceptedKg, locale)}</td></>}
                    {day.production && <><td>{formatNumber(day.production.completedRuns, locale, 0)}</td><td>{formatNumber(day.production.oilProducedLitres, locale)}</td></>}
                    {day.quality && <><td>{formatNumber(day.quality.inspections, locale, 0)}</td><td>{formatNumber(day.quality.passed, locale, 0)}</td><td>{formatNumber(day.quality.failed, locale, 0)}</td></>}
                    {day.orders && <><td>{formatNumber(day.orders.orders, locale, 0)}</td><td>{formatNumber(day.orders.openOrderValueRwf, locale, 0)}</td></>}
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
