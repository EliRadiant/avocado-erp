import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  api,
  ApiError,
  type AppUser,
  type AuthSession,
  type Customer,
  type DashboardSummary,
  type FactoryReport,
  type Farmer,
  type Intake,
  type InventoryBatch,
  type Permission,
  type PasswordResetRequest,
  type ProductionRun,
  type QualityInspection,
  type SalesOrder,
} from "./api";
import DashboardView from "./DashboardView";
import { ChangePasswordView, ForgotPasswordView, LoginView, UserManagementView } from "./AuthViews";
import { Icon, type IconName } from "./Icon";
import { LanguageMenu, useI18n } from "./i18n";
import { OrdersView, ProductionView, QualityView } from "./ModuleViews";
import ReportsView from "./ReportsView";

type View = "overview" | "farmers" | "avocadoIntakes" | "production" | "quality" | "orders" | "reports" | "users";

function localDateValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultReportRange() {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - 29);
  return { from: localDateValue(from), to: localDateValue(to) };
}

const emptySummary: DashboardSummary = {
  farmerCount: 0,
  intakesLast7Days: 0,
  acceptedFruitKgLast7Days: "0",
  productionRunsLast7Days: 0,
  oilProducedLitresLast7Days: "0",
  availableOilLitres: "0",
  openOrders: 0,
  quarantinedBatches: 0,
  pendingInspections: 0,
  weeklyTrend: [],
  recentBatches: [],
  recentActivity: [],
};

function App() {
  const { t } = useI18n();
  const [view, setView] = useState<View>("overview");
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [intakes, setIntakes] = useState<Intake[]>([]);
  const [inventoryBatches, setInventoryBatches] = useState<InventoryBatch[]>([]);
  const [productionRuns, setProductionRuns] = useState<ProductionRun[]>([]);
  const [qualityInspections, setQualityInspections] = useState<QualityInspection[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [resetRequests, setResetRequests] = useState<PasswordResetRequest[]>([]);
  const [summary, setSummary] = useState(emptySummary);
  const [report, setReport] = useState<FactoryReport | null>(null);
  const [reportRange, setReportRange] = useState(defaultReportRange);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void api.session().then((authSession) => {
      setSession(authSession);
      setAuthError("");
    }).catch((sessionError: unknown) => {
      if (sessionError instanceof ApiError && sessionError.status === 401) {
        setSession(null);
      } else {
        setSession(null);
        setAuthError(sessionError instanceof Error ? sessionError.message : t("Could not verify the current session."));
      }
    }).finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    if (!profileMenuOpen && !mobileMenuOpen) return;

    function closeMenusOnOutsideClick(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (profileMenuOpen && !profileMenuRef.current?.contains(event.target)) setProfileMenuOpen(false);
      if (mobileMenuOpen && !mobileMenuRef.current?.contains(event.target)) setMobileMenuOpen(false);
    }

    function closeMenusOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setProfileMenuOpen(false);
      setMobileMenuOpen(false);
    }

    document.addEventListener("pointerdown", closeMenusOnOutsideClick);
    document.addEventListener("keydown", closeMenusOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeMenusOnOutsideClick);
      document.removeEventListener("keydown", closeMenusOnEscape);
    };
  }, [mobileMenuOpen, profileMenuOpen]);

  const hasPermission = useCallback((permission: Permission) =>
    session?.permissions.includes(permission) ?? false, [session]);

  const translationRef = useRef(t);
  translationRef.current = t;

  const refresh = useCallback(async () => {
    if (!session) return;
    setError("");
    setLoading(true);
    try {
      switch (view) {
        case "overview":
          setSummary(await api.dashboard());
          break;
        case "farmers":
          setFarmers(await api.farmers());
          break;
        case "avocadoIntakes": {
          const [farmerRows, intakeRows] = await Promise.all([api.farmers(), api.intakes()]);
          setFarmers(farmerRows);
          setIntakes(intakeRows);
          break;
        }
        case "production": {
          const [batchRows, productionRows] = await Promise.all([api.inventoryBatches(), api.productionRuns()]);
          setInventoryBatches(batchRows);
          setProductionRuns(productionRows);
          break;
        }
        case "quality": {
          const [batchRows, inspectionRows] = await Promise.all([api.inventoryBatches(), api.qualityInspections()]);
          setInventoryBatches(batchRows);
          setQualityInspections(inspectionRows);
          break;
        }
        case "orders": {
          const [customerRows, orderRows] = await Promise.all([api.customers(), api.orders()]);
          setCustomers(customerRows);
          setOrders(orderRows);
          break;
        }
        case "users": {
          const [userRows, requestRows] = await Promise.all([api.users(), api.passwordResetRequests()]);
          setUsers(userRows);
          setResetRequests(requestRows);
          break;
        }
        case "reports":
          setReport(await api.reports(reportRange.from, reportRange.to));
          break;
      }
      setLastUpdated(new Date());
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        setSession(null);
        setAuthError(requestError.message);
        return;
      }
      setError(requestError instanceof Error ? requestError.message : translationRef.current("Could not load factory data."));
    } finally {
      setLoading(false);
    }
  }, [session, view, reportRange]);

  useEffect(() => {
    if (session) void refresh();
  }, [refresh]);

  async function login(email: string, password: string) {
    const authSession = await api.login(email, password);
    setSession(authSession);
    setView("overview");
    setShowForgotPassword(false);
    setAuthError("");
  }

  async function passwordChanged() {
    setSession((current) => current
      ? { ...current, user: { ...current.user, mustChangePassword: false } }
      : current);
  }

  async function logout() {
    try {
      await api.logout();
      setSession(null);
      setView("overview");
      setProfileMenuOpen(false);
      setLastUpdated(null);
    } catch (logoutError) {
      setError(logoutError instanceof Error ? logoutError.message : t("Could not sign out."));
    }
  }

  function navigateMobile(target: View) {
    setView(target);
    setMobileMenuOpen(false);
  }

  async function addFarmer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await api.createFarmer({
        fullName: String(form.get("fullName") ?? ""),
        phone: String(form.get("phone") ?? ""),
        village: String(form.get("village") ?? ""),
      });
      formElement.reset();
      await refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t("Could not save farmer."));
    }
  }

  async function addIntake(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const dryMatterValue = String(form.get("dryMatterPercent") ?? "");
    try {
      await api.createIntake({
        farmerId: String(form.get("farmerId") ?? ""),
        variety: String(form.get("variety") ?? ""),
        grossWeightKg: Number(form.get("grossWeightKg")),
        tareWeightKg: Number(form.get("tareWeightKg")),
        rejectedWeightKg: Number(form.get("rejectedWeightKg") || 0),
        dryMatterPercent: dryMatterValue ? Number(dryMatterValue) : null,
        pricePerKg: Number(form.get("pricePerKg") || 0),
      });
      formElement.reset();
      await refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : t("Could not save intake."));
    }
  }

  if (authLoading) return <div className="loading-panel min-h-screen">{t("Checking your session…")}</div>;
  if (!session) {
    return showForgotPassword
      ? <ForgotPasswordView onBack={() => setShowForgotPassword(false)} />
      : <LoginView onLogin={login} onForgot={() => setShowForgotPassword(true)} initialError={authError} />;
  }
  if (session.user.mustChangePassword) {
    return <ChangePasswordView fullName={session.user.fullName} onChanged={passwordChanged} />;
  }

  const canWriteFarmers = hasPermission("farmers:write");
  const canWriteIntakes = hasPermission("intakes:write");
  const canWriteProduction = hasPermission("production:write");
  const canWriteQuality = hasPermission("quality:write");
  const canWriteOrders = hasPermission("orders:write");

  return (
    <div className={`app-shell min-h-screen ${sidebarExpanded ? "" : "sidebar-collapsed"}`}>
      <aside className="sidebar" id="factory-sidebar">
        <div className="brand">
          <div className="brand-mark logo-mark"><img src="/afrizola-avocado-logo.png" alt="Afrizola avocado logo" /></div>
          <div>
            <p className="brand-title">Afrizola</p>
            <p className="brand-caption">{t("Workspace Management")}</p>
          </div>
          <button
            className="sidebar-toggle"
            type="button"
            onClick={() => setSidebarExpanded((expanded) => !expanded)}
            aria-label={t(sidebarExpanded ? "Collapse sidebar" : "Expand sidebar")}
            aria-expanded={sidebarExpanded}
            aria-controls="factory-sidebar"
            title={t(sidebarExpanded ? "Collapse sidebar" : "Expand sidebar")}
          >
            <Icon name="chevron" size={16} className={sidebarExpanded ? "sidebar-toggle-expanded" : ""} />
          </button>
        </div>
        <div className="sidebar-section">
          <p className="nav-label">{t("Factory")}</p>
          <nav className="sidebar-nav">
            {hasPermission("dashboard:read") && <NavButton active={view === "overview"} onClick={() => setView("overview")} label={t("Overview")} icon="overview" />}
            {hasPermission("farmers:read") && <NavButton active={view === "farmers"} onClick={() => setView("farmers")} label={t("Farmers")} icon="farmers" />}
            {hasPermission("intakes:read") && <NavButton active={view === "avocadoIntakes"} onClick={() => setView("avocadoIntakes")} label={t("Avocado intake")} icon="intake" />}
            {hasPermission("production:read") && <NavButton active={view === "production"} onClick={() => setView("production")} label={t("Production")} icon="production" />}
            {hasPermission("quality:read") && <NavButton active={view === "quality"} onClick={() => setView("quality")} label={t("Quality control")} icon="quality" />}
            {hasPermission("dashboard:read") && <NavButton active={view === "reports"} onClick={() => setView("reports")} label={t("Reports")} icon="report" />}
          </nav>
          <p className="nav-label nav-label-spaced">{t("Commerce")}</p>
          <nav className="sidebar-nav">
            {hasPermission("orders:read") && <NavButton active={view === "orders"} onClick={() => setView("orders")} label={t("Customer orders")} icon="orders" />}
            <div className="nav-button nav-button-disabled" title={`${t("Farmer payments")} - ${t("coming soon")}`}><Icon name="payments" size={19} /><span>{t("Farmer payments")}</span><span className="nav-soon">{t("Soon")}</span></div>
            <div className="nav-button nav-button-disabled" title={`${t("Accounting")} - ${t("coming soon")}`}><Icon name="accounting" size={19} /><span>{t("Accounting")}</span><span className="nav-soon">{t("Soon")}</span></div>
          </nav>
        </div>
        <div className="sidebar-footer">
          <span className={`status-dot ${lastUpdated && !error ? "" : "status-offline"}`} />
          <span><b>{t(lastUpdated && !error ? "PostgreSQL connected" : "Database unavailable")}</b><small>{t("Live factory database")}</small></span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <div className="mobile-navigation" ref={mobileMenuRef}>
              <button
                className="mobile-menu-toggle"
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label={t(mobileMenuOpen ? "Close page menu" : "Open page menu")}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-page-menu"
                title={t(mobileMenuOpen ? "Close page menu" : "Open page menu")}
              >
                <Icon name="menu" size={20} />
              </button>
              {mobileMenuOpen && (
                <nav className="mobile-nav-panel" id="mobile-page-menu" aria-label={t("Workspace pages")}>
                  {(hasPermission("dashboard:read") || hasPermission("farmers:read") || hasPermission("intakes:read") || hasPermission("production:read") || hasPermission("quality:read")) && (
                    <div className="mobile-nav-group">
                      <p className="mobile-nav-group-title">{t("Factory")}</p>
                      {hasPermission("dashboard:read") && <MobileNavButton active={view === "overview"} onClick={() => navigateMobile("overview")} label={t("Overview")} icon="overview" />}
                      {hasPermission("farmers:read") && <MobileNavButton active={view === "farmers"} onClick={() => navigateMobile("farmers")} label={t("Farmers")} icon="farmers" />}
                      {hasPermission("intakes:read") && <MobileNavButton active={view === "avocadoIntakes"} onClick={() => navigateMobile("avocadoIntakes")} label={t("Avocado intake")} icon="intake" />}
                      {hasPermission("production:read") && <MobileNavButton active={view === "production"} onClick={() => navigateMobile("production")} label={t("Production")} icon="production" />}
                      {hasPermission("quality:read") && <MobileNavButton active={view === "quality"} onClick={() => navigateMobile("quality")} label={t("Quality control")} icon="quality" />}
                      {hasPermission("dashboard:read") && <MobileNavButton active={view === "reports"} onClick={() => navigateMobile("reports")} label={t("Reports")} icon="report" />}
                    </div>
                  )}
                  {hasPermission("orders:read") && (
                    <div className="mobile-nav-group">
                      <p className="mobile-nav-group-title">{t("Commerce")}</p>
                      <MobileNavButton active={view === "orders"} onClick={() => navigateMobile("orders")} label={t("Customer orders")} icon="orders" />
                    </div>
                  )}
                  {hasPermission("users:manage") && (
                    <div className="mobile-nav-group">
                      <p className="mobile-nav-group-title">{t("Administration")}</p>
                      <MobileNavButton active={view === "users"} onClick={() => navigateMobile("users")} label={t("User management")} icon="users" />
                    </div>
                  )}
                </nav>
              )}
            </div>
            <div className="breadcrumb">
              <span>{t("Workspace")}</span><Icon name="chevron" size={14} /><b>{t(viewLabel(view))}</b>
            </div>
          </div>
          <div className="topbar-right">
            <div className="topbar-db"><span className={`status-dot ${lastUpdated && !error ? "" : "status-offline"}`} /> {t(lastUpdated && !error ? "Database live" : "Database offline")}</div>
            <LanguageMenu />
            <div className="profile-menu-container" ref={profileMenuRef}>
              <button
                className="profile-chip"
                type="button"
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-label={t("Account menu for {name}", { name: session.user.fullName })}
                aria-expanded={profileMenuOpen}
                aria-controls="profile-actions"
              >
                <span className="profile-avatar">{session.user.fullName.slice(0, 1).toUpperCase()}</span>
                <span className="profile-details"><b>{session.user.fullName}</b><small>{session.user.roles.map((role) => t(roleLabel(role))).join(", ")}</small></span>
                <Icon name="chevron" size={14} className={`profile-menu-chevron ${profileMenuOpen ? "is-open" : ""}`} />
              </button>
              {profileMenuOpen && (
                <div className="profile-dropdown" id="profile-actions">
                  <div className="profile-dropdown-summary">
                    <b>{session.user.fullName}</b>
                    <span>{session.user.roles.map((role) => t(roleLabel(role))).join(", ")}</span>
                  </div>
                  {hasPermission("users:manage") && (
                    <button className="profile-dropdown-item" type="button" onClick={() => { setProfileMenuOpen(false); setView("users"); }}>
                      <Icon name="users" size={17} /><span>{t("User management")}</span>
                    </button>
                  )}
                  <div className="profile-dropdown-divider" />
                  <button className="profile-dropdown-item sign-out-item" type="button" onClick={() => void logout()}>
                    <Icon name="logout" size={17} /><span>{t("Sign out")}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-container">
          {error && (
            <div className="alert" role="alert">
              <span>{error}</span>
              <button onClick={() => void refresh()} className="font-semibold underline">{t("Retry")}</button>
            </div>
          )}
          {loading ? (
            <div className="loading-panel">{t("Loading factory data…")}</div>
          ) : (
            <>
              {view === "overview" && (
                <DashboardView
                  data={summary}
                  onRefresh={() => void refresh()}
                  onNavigate={(target) => {
                    const permissionByView: Record<string, Permission> = {
                      farmers: "farmers:read", avocadoIntakes: "intakes:read", production: "production:read",
                      quality: "quality:read", orders: "orders:read",
                    };
                    const permission = permissionByView[target];
                    if (!permission || hasPermission(permission)) setView(target);
                  }}
                  refreshing={loading}
                  updatedAt={lastUpdated}
                />
              )}
              {view === "farmers" && <div className="overview-typography"><FarmersView farmers={farmers} onSubmit={addFarmer} canWrite={canWriteFarmers} /></div>}
              {view === "avocadoIntakes" && <div className="overview-typography"><IntakesView farmers={farmers} intakes={intakes} onSubmit={addIntake} canWrite={canWriteIntakes} /></div>}
              {view === "production" && <div className="overview-typography"><ProductionView batches={inventoryBatches} runs={productionRuns} onSaved={refresh} canWrite={canWriteProduction} /></div>}
              {view === "quality" && <div className="overview-typography"><QualityView batches={inventoryBatches} inspections={qualityInspections} onSaved={refresh} canWrite={canWriteQuality} /></div>}
              {view === "orders" && <div className="overview-typography"><OrdersView customers={customers} orders={orders} onSaved={refresh} canWrite={canWriteOrders} /></div>}
              {view === "reports" && <div className="overview-typography"><ReportsView report={report} filters={reportRange} onGenerate={(range) => { setReport(null); setReportRange(range); }} /></div>}
              {view === "users" && <div className="overview-typography"><UserManagementView users={users} resetRequests={resetRequests} currentUserId={session.user.id} onChanged={refresh} /></div>}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function viewLabel(view: View) {
  return {
    overview: "Overview",
    farmers: "Farmers",
    avocadoIntakes: "Avocado intake",
    production: "Production",
    quality: "Quality inspections",
    orders: "Customer orders",
    reports: "Reports",
    users: "User management",
  }[view];
}

function roleLabel(role: AuthSession["user"]["roles"][number]) {
  return ({ admin: "Admin", production_manager: "Production Manager", finance: "Finance", operations_manager: "Operations Manager" })[role];
}

function NavButton(props: { active: boolean; onClick: () => void; label: string; icon: IconName }) {
  return (
    <button
      className={`nav-button ${props.active ? "nav-button-active" : ""}`}
      onClick={props.onClick}
      aria-label={props.label}
      aria-current={props.active ? "page" : undefined}
      title={props.label}
    >
      <Icon name={props.icon} size={19} />
      <span>{props.label}</span>
      {props.active && <span className="nav-indicator" />}
    </button>
  );
}

function MobileNavButton(props: { active: boolean; onClick: () => void; label: string; icon: IconName }) {
  return (
    <button
      className={`mobile-nav-item ${props.active ? "mobile-nav-item-active" : ""}`}
      type="button"
      onClick={props.onClick}
      aria-current={props.active ? "page" : undefined}
    >
      <Icon name={props.icon} size={18} />
      <span>{props.label}</span>
    </button>
  );
}

function FarmersView(props: { farmers: Farmer[]; onSubmit: (event: FormEvent<HTMLFormElement>) => void; canWrite: boolean }) {
  const { t } = useI18n();
  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">{t("SUPPLY CHAIN")}</p><h1>{t("Farmers")}</h1><p className="subtitle">{t("Manage growers and cooperatives supplying the factory.")}</p></div>
      </div>
      <div className={`grid gap-5 ${props.canWrite ? "xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]" : ""}`}>
        <section className="content-card">
          <div className="section-heading"><div><h2>{t("Farmer directory")}</h2><p>{t("{count} registered", { count: props.farmers.length })}</p></div></div>
          <div className="overflow-x-auto"><table><thead><tr><th>{t("Farmer")}</th><th>{t("Code")}</th><th>{t("Phone")}</th><th>{t("Village")}</th></tr></thead>
            <tbody>{props.farmers.length === 0 ? <EmptyRow columns={4} label="No farmers yet. Add the first farmer using the form." /> : props.farmers.map((farmer) => (
              <tr key={farmer.id}><td className="font-medium text-slate-800">{farmer.fullName}</td><td><span className="code-tag">{farmer.farmerCode}</span></td><td>{farmer.phone || "—"}</td><td>{farmer.village || "—"}</td></tr>
            ))}</tbody></table></div>
        </section>
        {props.canWrite && <section className="content-card h-fit">
          <div className="section-heading"><div><h2>{t("Add farmer")}</h2><p>{t("Enter the grower’s contact details")}</p></div></div>
          <form onSubmit={props.onSubmit} className="space-y-4">
            <Field label="Full name" name="fullName" required placeholder="e.g. Aline Mukamana" />
            <Field label="Phone number" name="phone" placeholder="+250 7xx xxx xxx" />
            <Field label="Village / cooperative" name="village" placeholder="Where they supply from" />
            <button className="primary-button w-full">{t("Save farmer")}</button>
          </form>
        </section>}
      </div>
    </>
  );
}

function IntakesView(props: {
  farmers: Farmer[];
  intakes: Intake[];
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  canWrite: boolean;
}) {
  const { t } = useI18n();
  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">{t("RAW MATERIALS")}</p><h1>{t("Avocado intake")}</h1><p className="subtitle">{t("Record avocado deliveries, quality measurements, and accepted stock.")}</p></div>
      </div>
      <div className={`grid gap-5 ${props.canWrite ? "xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.9fr)]" : ""}`}>
        <section className="content-card">
          <div className="section-heading"><div><h2>{t("Recent avocado deliveries")}</h2><p>{t("Each accepted intake creates a traceable inventory batch.")}</p></div></div>
          <IntakeTable intakes={props.intakes} />
        </section>
        {props.canWrite && <section className="content-card h-fit">
          <div className="section-heading"><div><h2>{t("Record avocado intake")}</h2><p>{t("Net and accepted weights are calculated automatically.")}</p></div></div>
          {props.farmers.length === 0 ? <p className="empty-note">{t("Register a farmer before recording an intake.")}</p> : (
            <form onSubmit={props.onSubmit} className="space-y-4">
              <label className="field-label">{t("Farmer")}<select name="farmerId" required defaultValue=""><option value="" disabled>{t("Select farmer")}</option>{props.farmers.map((farmer) => <option key={farmer.id} value={farmer.id}>{farmer.fullName} · {farmer.farmerCode}</option>)}</select></label>
              <Field label="Avocado variety" name="variety" required placeholder="Hass, Fuerte…" />
              <div className="grid grid-cols-2 gap-3"><Field label="Gross weight (kg)" name="grossWeightKg" type="number" step="0.001" min="0.001" required /><Field label="Tare weight (kg)" name="tareWeightKg" type="number" step="0.001" min="0" required /></div>
              <div className="grid grid-cols-2 gap-3"><Field label="Rejected (kg)" name="rejectedWeightKg" type="number" step="0.001" min="0" defaultValue="0" /><Field label="Dry matter (%)" name="dryMatterPercent" type="number" step="0.01" min="0" max="100" placeholder="Optional" /></div>
              <Field label="Price per accepted kg (RWF)" name="pricePerKg" type="number" step="0.01" min="0" defaultValue="0" required />
              <p className="form-hint">{t("Pricing is entered manually for now. Dry-matter-based pricing rules can be added after the factory’s formula is confirmed.")}</p>
              <button className="primary-button w-full">{t("Save avocado intake & create batch")}</button>
            </form>
          )}
        </section>}
      </div>
    </>
  );
}

function IntakeTable({ intakes }: { intakes: Intake[] }) {
  const { t, locale } = useI18n();
  return (
    <div className="overflow-x-auto"><table><thead><tr><th>{t("Delivery")}</th><th>{t("Farmer")}</th><th>{t("Variety")}</th><th>{t("Accepted")}</th><th>{t("Batch")}</th></tr></thead>
      <tbody>{intakes.length === 0 ? <EmptyRow columns={5} label="No intake records yet." /> : intakes.map((intake) => (
        <tr key={intake.id}>
          <td><span className="block font-medium text-slate-800">{intake.intakeCode}</span><span className="text-xs text-slate-400">{new Date(intake.receivedAt).toLocaleDateString(locale)}</span></td>
          <td>{intake.farmerName}</td><td>{intake.variety}</td>
          <td className="font-medium text-slate-800">{Number(intake.acceptedWeightKg).toLocaleString(locale)} kg</td>
          <td>{intake.batchCode ? <span className="code-tag">{intake.batchCode}</span> : "—"}</td>
        </tr>
      ))}</tbody></table></div>
  );
}

function Field(props: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  min?: string;
  max?: string;
  step?: string;
  defaultValue?: string;
}) {
  const { t } = useI18n();
  return <label className="field-label">{t(props.label)}<input name={props.name} type={props.type ?? "text"} required={props.required} placeholder={props.placeholder ? t(props.placeholder) : undefined} min={props.min} max={props.max} step={props.step} defaultValue={props.defaultValue} /></label>;
}

function EmptyRow(props: { columns: number; label: string }) {
  const { t } = useI18n();
  return <tr><td className="empty-cell" colSpan={props.columns}>{t(props.label)}</td></tr>;
}

export default App;
