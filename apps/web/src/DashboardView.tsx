import type { DashboardSummary } from "./api";
import { Icon, type IconName } from "./Icon";

type Props = {
  data: DashboardSummary;
  onRefresh: () => void;
  onNavigate: (view: "avocadoIntakes" | "production" | "orders") => void;
  refreshing: boolean;
  updatedAt: Date | null;
};

const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

export default function DashboardView(props: Props) {
  const { data } = props;
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const cards: Array<{ label: string; value: string; detail: string; icon: IconName; tone: string }> = [
    {
      label: "Avocados received",
      value: `${numberFormat.format(Number(data.acceptedFruitKgLast7Days))} kg`,
      detail: `${data.intakesLast7Days} deliveries · last 7 days`,
      icon: "intake",
      tone: "orange",
    },
    {
      label: "Oil produced",
      value: `${numberFormat.format(Number(data.oilProducedLitresLast7Days))} L`,
      detail: `${data.productionRunsLast7Days} production runs · last 7 days`,
      icon: "production",
      tone: "green",
    },
    {
      label: "Bulk oil inventory",
      value: `${numberFormat.format(Number(data.availableOilLitres))} L`,
      detail: "Available across oil batches",
      icon: "oil",
      tone: "purple",
    },
    {
      label: "Open orders",
      value: numberFormat.format(data.openOrders),
      detail: "Draft or confirmed orders",
      icon: "orders",
      tone: "blue",
    },
    {
      label: "Registered farmers",
      value: numberFormat.format(data.farmerCount),
      detail: "Active supplier records",
      icon: "farmers",
      tone: "green",
    },
    {
      label: "Quality watch",
      value: numberFormat.format(data.quarantinedBatches + data.pendingInspections),
      detail: `${data.quarantinedBatches} quarantined · ${data.pendingInspections} pending`,
      icon: "quality",
      tone: data.quarantinedBatches + data.pendingInspections > 0 ? "red" : "green",
    },
  ];

  return (
    <>
      <div className="dashboard-hero">
        <div>
          <div className="hero-eyebrow"><span className="hero-live-dot" /> FACTORY OPERATIONS</div>
          <h1>Operations overview</h1>
          <p>Harvest to bottle, at a glance.</p>
          <div className="hero-date"><Icon name="calendar" size={15} />{today}</div>
        </div>
        <div className="dashboard-toolbar">
          <div className="hero-updated">
            <span>{props.updatedAt ? "LAST SYNC" : "DATABASE"}</span>
            <b>{props.updatedAt ? props.updatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Connecting…"}</b>
          </div>
          <button className="refresh-button" onClick={props.onRefresh} disabled={props.refreshing}>
            <Icon name="refresh" size={17} className={props.refreshing ? "refresh-spin" : ""} />
            {props.refreshing ? "Syncing" : "Sync data"}
          </button>
        </div>
        <div className="hero-art"><Icon name="leaf" size={176} strokeWidth={0.9} /></div>
      </div>

      <div className="dashboard-metrics">
        {cards.map((card) => (
          <section className="metric-card dashboard-metric" key={card.label}>
            <div className="metric-card-top">
              <p className="metric-label">{card.label}</p>
              <div className={`metric-icon ${card.tone}`}><Icon name={card.icon} size={19} /></div>
            </div>
            <p className="metric-value">{card.value}</p>
            <p className="metric-detail">{card.detail}</p>
          </section>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="content-card trend-card">
          <div className="section-heading">
            <div><h2>Factory throughput</h2><p>Daily intake and oil production over the last 7 days</p></div>
            <span className="period-pill">LAST 7 DAYS</span>
          </div>
          <ThroughputChart trend={data.weeklyTrend} />
        </section>

        <section className="content-card activity-card">
          <div className="section-heading">
            <div><h2>Recent activity</h2><p>Latest recorded factory events</p></div>
          </div>
          {data.recentActivity.length === 0 ? (
            <div className="dashboard-empty">
              <div className="empty-illustration"><Icon name="leaf" size={22} /></div>
              <b>Your activity will appear here</b>
              <span>Start with an avocado delivery or production run.</span>
              <button className="text-link" onClick={() => props.onNavigate("avocadoIntakes")}>Record avocado intake →</button>
            </div>
          ) : (
            <div className="activity-list">
              {data.recentActivity.map((activity) => (
                <div className="activity-item" key={`${activity.type}-${activity.id}`}>
                  <span className={`activity-icon ${activity.type}`}><Icon name={activityIcon(activity.type)} size={17} /></span>
                  <div className="activity-copy">
                    <b>{activity.title}</b>
                    <span>{activity.detail}</span>
                  </div>
                  <div className="activity-meta">
                    <span>{activity.code}</span>
                    <time dateTime={activity.occurredAt}>{relativeTime(activity.occurredAt)}</time>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="content-card inventory-card">
          <div className="section-heading">
            <div><h2>Recent inventory lots</h2><p>Latest batches with remaining stock</p></div>
          </div>
          {data.recentBatches.length === 0 ? (
            <p className="dashboard-empty-inline">No inventory batches yet. Record an avocado intake to create the first traceable lot.</p>
          ) : (
            <div className="inventory-list">
              {data.recentBatches.map((batch) => (
                <div className="inventory-item" key={batch.batchCode}>
                  <div className="inventory-product">
                    <span className={`inventory-dot ${batch.stockStatus}`} />
                    <div><b>{batch.itemName}</b><span>{batch.batchCode} · {batch.location}</span></div>
                  </div>
                  <div className="inventory-quantity">
                    <b>{numberFormat.format(Number(batch.quantity))} <small>{batch.unit}</small></b>
                    {batch.stockStatus === "quarantined" && <span className="stock-status warning">Quarantined</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="content-card quick-actions dashboard-actions">
          <div className="section-heading"><div><h2>Quick actions</h2><p>Common factory tasks</p></div></div>
          <button onClick={() => props.onNavigate("avocadoIntakes")}><span className="action-icon orange"><Icon name="intake" size={17} /></span><span><b>Record avocado intake</b><small>Log a delivery and create a stock lot</small></span><Icon className="action-arrow" name="chevron" size={16} /></button>
          <button onClick={() => props.onNavigate("production")}><span className="action-icon green"><Icon name="production" size={17} /></span><span><b>Register production</b><small>Record fruit consumed and oil produced</small></span><Icon className="action-arrow" name="chevron" size={16} /></button>
          <button onClick={() => props.onNavigate("orders")}><span className="action-icon purple"><Icon name="orders" size={17} /></span><span><b>Register customer order</b><small>Capture a customer request</small></span><Icon className="action-arrow" name="chevron" size={16} /></button>
          <div className="dashboard-note">
            <span className="status-dot" />
            Metrics sync directly with PostgreSQL.
          </div>
        </section>
      </div>
      <div className="dashboard-footer">
        <span>Factory operations</span>
        <span>Dashboard values reflect records currently saved in PostgreSQL.</span>
      </div>
    </>
  );
}

function ThroughputChart({ trend }: { trend: DashboardSummary["weeklyTrend"] }) {
  const width = 760;
  const height = 260;
  const margin = { top: 16, right: 58, bottom: 38, left: 58 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const fruitMax = niceMaximum(Math.max(...trend.map((item) => item.acceptedFruitKg), 0));
  const oilMax = niceMaximum(Math.max(...trend.map((item) => item.oilProducedLitres), 0));
  const x = (index: number) => margin.left + (trend.length <= 1 ? plotWidth / 2 : (index / (trend.length - 1)) * plotWidth);
  const yFruit = (value: number) => margin.top + plotHeight - (value / fruitMax) * plotHeight;
  const yOil = (value: number) => margin.top + plotHeight - (value / oilMax) * plotHeight;
  const fruitPath = trend.map((item, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${yFruit(item.acceptedFruitKg)}`).join(" ");
  const oilPath = trend.map((item, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${yOil(item.oilProducedLitres)}`).join(" ");

  return (
    <>
      <div className="chart-legend">
        <span><i className="legend-dot fruit" />Avocado accepted <small>kg · left axis</small></span>
        <span><i className="legend-dot oil" />Oil produced <small>L · right axis</small></span>
      </div>
      <div className="chart-scroll">
        <svg className="throughput-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily avocado intake and oil production over the last seven days">
          {[0, 1, 2, 3, 4].map((step) => {
            const fraction = step / 4;
            const y = margin.top + fraction * plotHeight;
            return (
              <g key={step}>
                <line x1={margin.left} y1={y} x2={width - margin.right} y2={y} className="chart-gridline" />
                <text x={margin.left - 10} y={y + 4} textAnchor="end" className="chart-axis-label">{numberFormat.format(fruitMax * (1 - fraction))}</text>
                <text x={width - margin.right + 10} y={y + 4} textAnchor="start" className="chart-axis-label">{numberFormat.format(oilMax * (1 - fraction))}</text>
              </g>
            );
          })}
          <path d={fruitPath} className="chart-line fruit-line" />
          <path d={oilPath} className="chart-line oil-line" />
          {trend.map((item, index) => (
            <g key={item.date}>
              <circle cx={x(index)} cy={yFruit(item.acceptedFruitKg)} r="4" className="chart-point fruit-point"><title>{`${formatDay(item.date)}: ${numberFormat.format(item.acceptedFruitKg)} kg avocado`}</title></circle>
              <circle cx={x(index)} cy={yOil(item.oilProducedLitres)} r="4" className="chart-point oil-point"><title>{`${formatDay(item.date)}: ${numberFormat.format(item.oilProducedLitres)} L oil`}</title></circle>
              <text x={x(index)} y={height - 11} textAnchor="middle" className="chart-axis-label">{formatDay(item.date)}</text>
            </g>
          ))}
        </svg>
      </div>
    </>
  );
}

function niceMaximum(value: number) {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = magnitude / 4;
  return Math.ceil(value / step) * step;
}

function formatDay(value: string) {
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" });
}

function relativeTime(value: string) {
  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000));
  if (elapsedMinutes < 1) return "just now";
  if (elapsedMinutes < 60) return `${elapsedMinutes}m ago`;
  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours}h ago`;
  return new Date(value).toLocaleDateString();
}

function activityIcon(type: DashboardSummary["recentActivity"][number]["type"]): IconName {
  const icons: Record<DashboardSummary["recentActivity"][number]["type"], IconName> = {
    intake: "intake",
    production: "production",
    quality: "quality",
    order: "orders",
  };
  return icons[type];
}
