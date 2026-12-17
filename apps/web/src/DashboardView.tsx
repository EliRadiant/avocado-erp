import type { DashboardSummary } from "./api";
import { Icon, type IconName } from "./Icon";
import { useI18n } from "./i18n";

type DashboardLanguage = "en" | "es" | "fr";

type Props = {
  data: DashboardSummary;
  onRefresh: () => void;
  onNavigate: (view: "avocadoIntakes" | "production" | "orders") => void;
  refreshing: boolean;
  updatedAt: Date | null;
};

const englishCopy = {
    language: "Language",
    eyebrow: "FACTORY OPERATIONS",
    title: "Operations overview",
    tagline: "Harvest to bottle, at a glance.",
    lastSync: "LAST SYNC",
    database: "DATABASE",
    connecting: "Connecting…",
    syncing: "Syncing",
    syncData: "Sync data",
    avocadosReceived: "Avocados received",
    deliveries: "{count} deliveries · last 7 days",
    oilProduced: "Oil produced",
    productionRuns: "{count} production runs · last 7 days",
    bulkOilInventory: "Bulk oil inventory",
    availableBatches: "Available across oil batches",
    openOrders: "Open orders",
    orderDetails: "Draft or confirmed orders",
    registeredFarmers: "Registered farmers",
    activeSuppliers: "Active supplier records",
    qualityWatch: "Quality watch",
    quarantinedPending: "{quarantined} quarantined · {pending} pending",
    factoryThroughput: "Factory throughput",
    throughputDetails: "Daily intake and oil production over the last 7 days",
    last7Days: "LAST 7 DAYS",
    recentActivity: "Recent activity",
    latestEvents: "Latest recorded factory events",
    activityEmptyTitle: "Your activity will appear here",
    activityEmptyDetails: "Start with an avocado delivery or production run.",
    recordIntake: "Record avocado intake →",
    recentLots: "Recent inventory lots",
    latestBatches: "Latest batches with remaining stock",
    noBatches: "No inventory batches yet. Record an avocado intake to create the first traceable lot.",
    quarantined: "Quarantined",
    quickActions: "Quick actions",
    commonTasks: "Common factory tasks",
    recordIntakeAction: "Record avocado intake",
    recordIntakeDetails: "Log a delivery and create a stock lot",
    registerProduction: "Register production",
    registerProductionDetails: "Record fruit consumed and oil produced",
    registerOrder: "Register customer order",
    registerOrderDetails: "Capture a customer request",
    databaseSyncNote: "Metrics sync directly with PostgreSQL.",
    factoryOperations: "Factory operations",
    dashboardDataNote: "Dashboard values reflect records currently saved in PostgreSQL.",
    acceptedAvocado: "Avocado accepted",
    leftAxis: "kg · left axis",
    oilProducedLegend: "Oil produced",
    rightAxis: "L · right axis",
    chartDescription: "Daily avocado intake and oil production over the last seven days",
    justNow: "just now",
    minuteAgo: "{count}m ago",
    hourAgo: "{count}h ago",
    avocado: "avocado",
    oil: "oil",
};
const copy: Record<DashboardLanguage, typeof englishCopy> = {
  en: englishCopy,
  es: {
    language: "Idioma",
    eyebrow: "OPERACIONES DE FÁBRICA",
    title: "Resumen de operaciones",
    tagline: "De la cosecha a la botella, de un vistazo.",
    lastSync: "ÚLTIMA SINCRONIZACIÓN",
    database: "BASE DE DATOS",
    connecting: "Conectando…",
    syncing: "Sincronizando",
    syncData: "Sincronizar datos",
    avocadosReceived: "Aguacates recibidos",
    deliveries: "{count} entregas · últimos 7 días",
    oilProduced: "Aceite producido",
    productionRuns: "{count} producciones · últimos 7 días",
    bulkOilInventory: "Inventario de aceite a granel",
    availableBatches: "Disponible en lotes de aceite",
    openOrders: "Pedidos abiertos",
    orderDetails: "Pedidos en borrador o confirmados",
    registeredFarmers: "Productores registrados",
    activeSuppliers: "Proveedores activos",
    qualityWatch: "Control de calidad",
    quarantinedPending: "{quarantined} en cuarentena · {pending} pendientes",
    factoryThroughput: "Producción de la fábrica",
    throughputDetails: "Recepción diaria y producción de aceite en los últimos 7 días",
    last7Days: "ÚLTIMOS 7 DÍAS",
    recentActivity: "Actividad reciente",
    latestEvents: "Últimos eventos registrados en la fábrica",
    activityEmptyTitle: "Tu actividad aparecerá aquí",
    activityEmptyDetails: "Empieza registrando una entrega de aguacates o una producción.",
    recordIntake: "Registrar recepción de aguacates →",
    recentLots: "Lotes de inventario recientes",
    latestBatches: "Últimos lotes con existencias",
    noBatches: "Aún no hay lotes de inventario. Registra una recepción de aguacates para crear el primer lote trazable.",
    quarantined: "En cuarentena",
    quickActions: "Acciones rápidas",
    commonTasks: "Tareas habituales de fábrica",
    recordIntakeAction: "Registrar recepción de aguacates",
    recordIntakeDetails: "Registrar una entrega y crear un lote",
    registerProduction: "Registrar producción",
    registerProductionDetails: "Registrar la fruta consumida y el aceite producido",
    registerOrder: "Registrar pedido de cliente",
    registerOrderDetails: "Registrar una solicitud de cliente",
    databaseSyncNote: "Las métricas se sincronizan directamente con PostgreSQL.",
    factoryOperations: "Operaciones de fábrica",
    dashboardDataNote: "Los valores reflejan los registros guardados actualmente en PostgreSQL.",
    acceptedAvocado: "Aguacate recibido",
    leftAxis: "kg · eje izquierdo",
    oilProducedLegend: "Aceite producido",
    rightAxis: "L · eje derecho",
    chartDescription: "Recepción diaria de aguacates y producción de aceite durante los últimos siete días",
    justNow: "ahora mismo",
    minuteAgo: "hace {count} min",
    hourAgo: "hace {count} h",
    avocado: "aguacate",
    oil: "aceite",
  },
  fr: {
    language: "Langue",
    eyebrow: "OPÉRATIONS DE L’USINE",
    title: "Vue d’ensemble des opérations",
    tagline: "De la récolte à la bouteille, en un coup d’œil.",
    lastSync: "DERNIÈRE SYNC",
    database: "BASE DE DONNÉES",
    connecting: "Connexion…",
    syncing: "Synchronisation",
    syncData: "Synchroniser",
    avocadosReceived: "Avocats réceptionnés",
    deliveries: "{count} livraisons · 7 derniers jours",
    oilProduced: "Huile produite",
    productionRuns: "{count} productions · 7 derniers jours",
    bulkOilInventory: "Stock d’huile en vrac",
    availableBatches: "Disponible dans les lots d’huile",
    openOrders: "Commandes en cours",
    orderDetails: "Commandes en brouillon ou confirmées",
    registeredFarmers: "Producteurs enregistrés",
    activeSuppliers: "Fournisseurs actifs",
    qualityWatch: "Suivi qualité",
    quarantinedPending: "{quarantined} en quarantaine · {pending} en attente",
    factoryThroughput: "Production de l’usine",
    throughputDetails: "Réceptions et production d’huile quotidiennes sur les 7 derniers jours",
    last7Days: "7 DERNIERS JOURS",
    recentActivity: "Activité récente",
    latestEvents: "Derniers événements enregistrés à l’usine",
    activityEmptyTitle: "Votre activité apparaîtra ici",
    activityEmptyDetails: "Commencez par enregistrer une livraison d’avocats ou une production.",
    recordIntake: "Enregistrer une réception d’avocats →",
    recentLots: "Lots de stock récents",
    latestBatches: "Derniers lots avec du stock restant",
    noBatches: "Aucun lot de stock. Enregistrez une réception d’avocats pour créer le premier lot traçable.",
    quarantined: "En quarantaine",
    quickActions: "Actions rapides",
    commonTasks: "Tâches courantes de l’usine",
    recordIntakeAction: "Enregistrer une réception d’avocats",
    recordIntakeDetails: "Enregistrer une livraison et créer un lot",
    registerProduction: "Enregistrer une production",
    registerProductionDetails: "Enregistrer les fruits utilisés et l’huile produite",
    registerOrder: "Enregistrer une commande client",
    registerOrderDetails: "Saisir une demande client",
    databaseSyncNote: "Les indicateurs sont synchronisés directement avec PostgreSQL.",
    factoryOperations: "Opérations de l’usine",
    dashboardDataNote: "Les valeurs reflètent les données actuellement enregistrées dans PostgreSQL.",
    acceptedAvocado: "Avocats réceptionnés",
    leftAxis: "kg · axe gauche",
    oilProducedLegend: "Huile produite",
    rightAxis: "L · axe droit",
    chartDescription: "Réceptions quotidiennes d’avocats et production d’huile au cours des sept derniers jours",
    justNow: "à l’instant",
    minuteAgo: "il y a {count} min",
    hourAgo: "il y a {count} h",
    avocado: "avocat",
    oil: "huile",
  },
};

function interpolate(template: string, values: Record<string, number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));
}

export default function DashboardView(props: Props) {
  const { data } = props;
  const { language, locale } = useI18n();
  const text = copy[language];
  const numberFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const today = new Date().toLocaleDateString(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const cards: Array<{ label: string; value: string; detail: string; icon: IconName; tone: string }> = [
    {
      label: text.avocadosReceived,
      value: `${numberFormat.format(Number(data.acceptedFruitKgLast7Days))} kg`,
      detail: interpolate(text.deliveries, { count: data.intakesLast7Days }),
      icon: "intake",
      tone: "orange",
    },
    {
      label: text.oilProduced,
      value: `${numberFormat.format(Number(data.oilProducedLitresLast7Days))} L`,
      detail: interpolate(text.productionRuns, { count: data.productionRunsLast7Days }),
      icon: "production",
      tone: "green",
    },
    {
      label: text.bulkOilInventory,
      value: `${numberFormat.format(Number(data.availableOilLitres))} L`,
      detail: text.availableBatches,
      icon: "oil",
      tone: "purple",
    },
    {
      label: text.openOrders,
      value: numberFormat.format(data.openOrders),
      detail: text.orderDetails,
      icon: "orders",
      tone: "blue",
    },
    {
      label: text.registeredFarmers,
      value: numberFormat.format(data.farmerCount),
      detail: text.activeSuppliers,
      icon: "farmers",
      tone: "green",
    },
    {
      label: text.qualityWatch,
      value: numberFormat.format(data.quarantinedBatches + data.pendingInspections),
      detail: interpolate(text.quarantinedPending, {
        quarantined: data.quarantinedBatches,
        pending: data.pendingInspections,
      }),
      icon: "quality",
      tone: data.quarantinedBatches + data.pendingInspections > 0 ? "red" : "green",
    },
  ];

  return (
    <div lang={locale}>
      <div className="dashboard-hero">
        <div>
          <div className="hero-eyebrow"><span className="hero-live-dot" /> {text.eyebrow}</div>
          <h1>{text.title}</h1>
          <p>{text.tagline}</p>
          <div className="hero-date"><Icon name="calendar" size={15} />{today}</div>
        </div>
        <div className="dashboard-toolbar">
          <div className="hero-updated">
            <span>{props.updatedAt ? text.lastSync : text.database}</span>
            <b>{props.updatedAt ? props.updatedAt.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }) : text.connecting}</b>
          </div>
          <button className="refresh-button" onClick={props.onRefresh} disabled={props.refreshing}>
            <Icon name="refresh" size={17} className={props.refreshing ? "refresh-spin" : ""} />
            {props.refreshing ? text.syncing : text.syncData}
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
            <div><h2>{text.factoryThroughput}</h2><p>{text.throughputDetails}</p></div>
            <span className="period-pill">{text.last7Days}</span>
          </div>
          <ThroughputChart trend={data.weeklyTrend} locale={locale} text={text} numberFormat={numberFormat} />
        </section>

        <section className="content-card activity-card">
          <div className="section-heading">
            <div><h2>{text.recentActivity}</h2><p>{text.latestEvents}</p></div>
          </div>
          {data.recentActivity.length === 0 ? (
            <div className="dashboard-empty">
              <div className="empty-illustration"><Icon name="leaf" size={22} /></div>
              <b>{text.activityEmptyTitle}</b>
              <span>{text.activityEmptyDetails}</span>
              <button className="text-link" onClick={() => props.onNavigate("avocadoIntakes")}>{text.recordIntake}</button>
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
                    <time dateTime={activity.occurredAt}>{relativeTime(activity.occurredAt, locale, text)}</time>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="content-card inventory-card">
          <div className="section-heading">
            <div><h2>{text.recentLots}</h2><p>{text.latestBatches}</p></div>
          </div>
          {data.recentBatches.length === 0 ? (
            <p className="dashboard-empty-inline">{text.noBatches}</p>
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
                    {batch.stockStatus === "quarantined" && <span className="stock-status warning">{text.quarantined}</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="content-card quick-actions dashboard-actions">
          <div className="section-heading"><div><h2>{text.quickActions}</h2><p>{text.commonTasks}</p></div></div>
          <button onClick={() => props.onNavigate("avocadoIntakes")}><span className="action-icon orange"><Icon name="intake" size={17} /></span><span><b>{text.recordIntakeAction}</b><small>{text.recordIntakeDetails}</small></span><Icon className="action-arrow" name="chevron" size={16} /></button>
          <button onClick={() => props.onNavigate("production")}><span className="action-icon green"><Icon name="production" size={17} /></span><span><b>{text.registerProduction}</b><small>{text.registerProductionDetails}</small></span><Icon className="action-arrow" name="chevron" size={16} /></button>
          <button onClick={() => props.onNavigate("orders")}><span className="action-icon purple"><Icon name="orders" size={17} /></span><span><b>{text.registerOrder}</b><small>{text.registerOrderDetails}</small></span><Icon className="action-arrow" name="chevron" size={16} /></button>
          <div className="dashboard-note">
            <span className="status-dot" />
            {text.databaseSyncNote}
          </div>
        </section>
      </div>
      <div className="dashboard-footer">
        <span>{text.factoryOperations}</span>
        <span>{text.dashboardDataNote}</span>
      </div>
    </div>
  );
}

function ThroughputChart({
  trend,
  locale,
  text,
  numberFormat,
}: {
  trend: DashboardSummary["weeklyTrend"];
  locale: string;
  text: typeof englishCopy;
  numberFormat: Intl.NumberFormat;
}) {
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
        <span><i className="legend-dot fruit" />{text.acceptedAvocado} <small>{text.leftAxis}</small></span>
        <span><i className="legend-dot oil" />{text.oilProducedLegend} <small>{text.rightAxis}</small></span>
      </div>
      <div className="chart-scroll">
        <svg className="throughput-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={text.chartDescription}>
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
              <circle cx={x(index)} cy={yFruit(item.acceptedFruitKg)} r="4" className="chart-point fruit-point"><title>{`${formatDay(item.date, locale)}: ${numberFormat.format(item.acceptedFruitKg)} kg ${text.avocado}`}</title></circle>
              <circle cx={x(index)} cy={yOil(item.oilProducedLitres)} r="4" className="chart-point oil-point"><title>{`${formatDay(item.date, locale)}: ${numberFormat.format(item.oilProducedLitres)} L ${text.oil}`}</title></circle>
              <text x={x(index)} y={height - 11} textAnchor="middle" className="chart-axis-label">{formatDay(item.date, locale)}</text>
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

function formatDay(value: string, locale: string) {
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(locale, { weekday: "short" });
}

function relativeTime(value: string, locale: string, text: Record<string, string>) {
  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000));
  if (elapsedMinutes < 1) return text.justNow;
  if (elapsedMinutes < 60) return interpolate(text.minuteAgo, { count: elapsedMinutes });
  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return interpolate(text.hourAgo, { count: elapsedHours });
  return new Date(value).toLocaleDateString(locale);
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
