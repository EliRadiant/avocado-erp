import { useState, type FormEvent } from "react";
import { api, type AppUser, type PasswordResetRequest, type RoleId } from "./api";
import { Icon } from "./Icon";
import { LanguageMenu, useI18n } from "./i18n";

const roles: RoleId[] = ["admin", "production_manager", "finance", "operations_manager"];
const roleLabels: Record<RoleId, string> = {
  admin: "Admin",
  production_manager: "Production Manager",
  finance: "Finance",
  operations_manager: "Operations Manager",
};

export function LoginView(props: {
  onLogin: (email: string, password: string) => Promise<void>;
  onForgot: () => void;
  initialError?: string;
}) {
  const { t } = useI18n();
  const [error, setError] = useState(props.initialError ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);
    try {
      await props.onLogin(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : t("Could not sign in."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <LanguageMenu className="login-language-menu" />
      <div className="login-layout">
        <WorkspaceBrandPanel />
        <section className="login-card">
          <div className="login-card-heading">
            <p className="eyebrow">{t("YOUR FACTORY WORKSPACE")}</p>
            <h2>{t("Welcome back")}</h2>
            <p>{t("Sign in with the account provided by your administrator.")}</p>
          </div>
          <form onSubmit={submit} className="login-form">
            <label className="login-field">{t("Email address")}<input name="email" type="email" autoComplete="username" placeholder="you@company.com" required /></label>
            <label className="login-field">{t("Password")}<input name="password" type="password" autoComplete="current-password" placeholder={t("Enter your password")} required /></label>
            {error && <p className="module-error" role="alert">{error}</p>}
            <button className="primary-button login-submit" disabled={submitting}>
              {submitting ? t("Signing in…") : t("Sign in to workspace")}
              {!submitting && <Icon name="chevron" size={16} />}
            </button>
            <button type="button" className="forgot-password-link" onClick={props.onForgot}>{t("Forgot password?")}</button>
          </form>
          <div className="login-card-footer"><span className="login-lock"><Icon name="quality" size={14} /></span><span>{t("Secure access · Accounts are managed by your factory administrator.")}</span></div>
        </section>
      </div>
    </main>
  );
}

function WorkspaceBrandPanel() {
  const { t } = useI18n();
  return (
    <section className="login-brand-panel">
      <div className="login-brand-header">
        <div className="brand-mark logo-mark"><img src="/afrizola-avocado-logo.png" alt="Afrizola avocado logo" /></div>
        <div><b>Afrizola</b><span>{t("Workspace Management")}</span></div>
      </div>
      <div className="login-story-content">
        <div className="hero-eyebrow"><span className="hero-live-dot" /> {t("FACTORY OPERATIONS")}</div>
        <h1>{t("From harvest to ")}<span>{t("high-quality oil.")}</span></h1>
        <p>{t("One workspace to keep every delivery, production run, and quality check connected.")}</p>
        <div className="login-feature-grid">
          <div className="login-feature"><span className="login-feature-icon orange"><Icon name="intake" size={17} /></span><span><b>{t("Avocado intake")}</b><small>{t("Trace every delivery")}</small></span></div>
          <div className="login-feature"><span className="login-feature-icon green"><Icon name="production" size={17} /></span><span><b>{t("Production")}</b><small>{t("Follow each batch")}</small></span></div>
          <div className="login-feature"><span className="login-feature-icon purple"><Icon name="quality" size={17} /></span><span><b>{t("Quality control")}</b><small>{t("Keep standards visible")}</small></span></div>
          <div className="login-feature"><span className="login-feature-icon blue"><Icon name="orders" size={17} /></span><span><b>{t("Customer orders")}</b><small>{t("Stay on top of demand")}</small></span></div>
        </div>
      </div>
      <div className="login-brand-footer"><span className="hero-live-dot" /> {t("Connected factory workspace")}</div>
      <div className="login-leaf-art"><Icon name="leaf" size={300} strokeWidth={0.75} /></div>
    </section>
  );
}

export function ForgotPasswordView(props: { onBack: () => void }) {
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      await api.requestPasswordReset({
        email: String(form.get("email") ?? ""),
        roleId: String(form.get("roleId") ?? "") as RoleId,
      });
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not submit the request.");
    }
  }

  return (
    <main className="login-page">
      <div className="login-layout">
        <WorkspaceBrandPanel />
        <section className="login-card">
          <div className="login-card-heading">
            <p className="eyebrow">ACCOUNT RECOVERY</p>
            <h2>Forgot your password?</h2>
            <p>Tell us which account and role need help. An Admin will review your request.</p>
          </div>
          {submitted ? (
            <div className="reset-confirmation" role="status">
              <span className="login-lock"><Icon name="quality" size={16} /></span>
              <div>
                <b>Request sent to an Admin</b>
                <p>An Admin will verify your email and role, then provide a temporary password securely outside this app. You’ll be asked to choose a new password when you sign in.</p>
              </div>
              <button type="button" className="secondary-button w-full" onClick={props.onBack}>Back to sign in</button>
            </div>
          ) : (
            <form onSubmit={submit} className="login-form">
              <label className="login-field">Work email<input name="email" type="email" autoComplete="email" placeholder="you@company.com" required maxLength={254} /></label>
              <label className="login-field">Your role
                <select name="roleId" className="login-select" required defaultValue="">
                  <option value="" disabled>Select your role</option>
                  {roles.map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
                </select>
              </label>
              {error && <p className="module-error" role="alert">{error}</p>}
              <button className="primary-button login-submit">Send reset request<Icon name="chevron" size={16} /></button>
              <button type="button" className="login-back-link" onClick={props.onBack}>Back to sign in</button>
            </form>
          )}
          <div className="login-card-footer"><span className="login-lock"><Icon name="quality" size={14} /></span><span>Reset requests are only visible to your factory Admin.</span></div>
        </section>
      </div>
    </main>
  );
}

export function ChangePasswordView(props: { fullName: string; onChanged: () => Promise<void> }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const newPassword = String(form.get("newPassword") ?? "");
    if (newPassword !== String(form.get("confirmPassword") ?? "")) {
      setError("The passwords do not match.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await api.changePassword(newPassword);
      await props.onChanged();
    } catch (changeError) {
      setError(changeError instanceof Error ? changeError.message : "Could not change your password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-layout">
        <WorkspaceBrandPanel />
        <section className="login-card">
          <div className="login-card-heading">
            <p className="eyebrow">SECURE YOUR ACCOUNT</p>
            <h2>Choose a new password</h2>
            <p>Welcome, {props.fullName}. Change your temporary password to continue.</p>
          </div>
          <form onSubmit={submit} className="login-form">
            <label className="login-field">New password<input name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={72} required /></label>
            <label className="login-field">Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={72} required /></label>
            <p className="form-hint">Use at least 12 characters. Your temporary password is replaced after saving.</p>
            {error && <p className="module-error" role="alert">{error}</p>}
            <button className="primary-button login-submit" disabled={saving}>{saving ? "Saving…" : "Set new password"}{!saving && <Icon name="chevron" size={16} />}</button>
          </form>
          <div className="login-card-footer"><span className="login-lock"><Icon name="quality" size={14} /></span><span>Your new password is stored securely and is never shown to your Admin.</span></div>
        </section>
      </div>
    </main>
  );
}

export function UserManagementView(props: {
  users: AppUser[];
  resetRequests: PasswordResetRequest[];
  currentUserId: string;
  onChanged: () => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const selectedRoles = roles.filter((role) => form.getAll("roles").includes(role));
    setError("");
    setSaved("");
    try {
      await api.createUser({
        fullName: String(form.get("fullName") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        roles: selectedRoles,
      });
      formElement.reset();
      setSaved("User account created.");
      await props.onChanged();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create user.");
    }
  }

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">WORKSPACE ACCESS</p><h1>User management</h1><p className="subtitle">Create accounts, assign roles, and suspend access.</p></div>
      </div>
      <section className="content-card mb-5">
        <div className="section-heading">
          <div><h2>Password reset requests</h2><p>{props.resetRequests.length} awaiting Admin review</p></div>
        </div>
        {props.resetRequests.length === 0 ? <p className="empty-note">No pending password reset requests.</p> : (
          <div className="overflow-x-auto">
            <table><thead><tr><th>Requested account</th><th>Requested role</th><th>Received</th><th>Temporary password</th><th>Action</th></tr></thead>
              <tbody>{props.resetRequests.map((resetRequest) => (
                <PasswordResetRow key={resetRequest.id} resetRequest={resetRequest} onChanged={props.onChanged} />
              ))}</tbody>
            </table>
            <p className="form-hint mt-3">Verify the person’s identity, share the temporary password securely outside this app, then submit it here. They must replace it at their next sign-in.</p>
          </div>
        )}
      </section>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">
        <section className="content-card">
          <div className="section-heading"><div><h2>Factory accounts</h2><p>{props.users.length} user{props.users.length === 1 ? "" : "s"}</p></div></div>
          <div className="overflow-x-auto">
            <table><thead><tr><th>User</th><th>Assigned roles</th><th>Status</th><th>Manage</th></tr></thead>
              <tbody>{props.users.length === 0
                ? <tr><td className="empty-cell" colSpan={4}>No user accounts found.</td></tr>
                : props.users.map((user) => (
                  <UserRow key={user.id} user={user} isCurrentUser={user.id === props.currentUserId} onChanged={props.onChanged}
                    onError={setError} onSaved={setSaved} />
                ))}</tbody>
            </table>
          </div>
        </section>
        <section className="content-card h-fit add-user-card">
          <div className="section-heading add-user-heading">
            <div><h2>Add user</h2><p>Share the temporary password directly with the new user.</p></div>
            <span className="add-user-icon" aria-hidden="true"><Icon name="users" size={18} /></span>
          </div>
          <form onSubmit={createUser} className="add-user-form">
            <label className="field-label">Full name<input name="fullName" required maxLength={160} /></label>
            <label className="field-label">Email address<input name="email" type="email" required maxLength={254} /></label>
            <label className="field-label">Initial password<input name="password" type="password" required minLength={12} autoComplete="new-password" /><span className="form-hint">At least 12 characters.</span></label>
            <fieldset className="role-options add-user-roles">
              <legend className="field-label">Assign roles</legend>
              <p className="add-user-roles-hint">Select one or more roles for this account.</p>
              {roles.map((role) => <label className="role-option" key={role}><input type="checkbox" name="roles" value={role} /><span>{roleLabels[role]}</span></label>)}
            </fieldset>
            {error && <p className="module-error" role="alert">{error}</p>}
            {saved && <p className="add-user-success" role="status">{saved}</p>}
            <button className="primary-button user-form-submit">
              <span>Create account</span><Icon name="chevron" size={17} />
            </button>
          </form>
        </section>
      </div>
    </>
  );
}

function PasswordResetRow(props: {
  resetRequest: PasswordResetRequest;
  onChanged: () => Promise<void>;
}) {
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function resolve(action: "reset" | "dismiss") {
    setError("");
    setSaving(true);
    try {
      if (action === "reset") {
        await api.resolvePasswordReset(props.resetRequest.id, { action, temporaryPassword });
        setTemporaryPassword("");
      } else {
        await api.resolvePasswordReset(props.resetRequest.id, { action });
      }
      await props.onChanged();
    } catch (resolveError) {
      setError(resolveError instanceof Error ? resolveError.message : "Could not resolve the request.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr>
      <td>{props.resetRequest.email}</td>
      <td><span className="code-tag">{roleLabels[props.resetRequest.roleId]}</span></td>
      <td>{new Date(props.resetRequest.requestedAt).toLocaleString()}</td>
      <td><input aria-label={`Temporary password for ${props.resetRequest.email}`} type="text" autoComplete="new-password"
        minLength={12} maxLength={72} value={temporaryPassword} onChange={(event) => setTemporaryPassword(event.target.value)} placeholder="12+ characters" /></td>
      <td><div className="reset-actions">
        <button className="primary-button" disabled={saving || temporaryPassword.length < 12} onClick={() => void resolve("reset")}>Issue reset</button>
        <button className="text-link" disabled={saving} onClick={() => void resolve("dismiss")}>Dismiss</button>
        {error && <span className="module-error" role="alert">{error}</span>}
      </div></td>
    </tr>
  );
}

function UserRow(props: {
  user: AppUser;
  isCurrentUser: boolean;
  onChanged: () => Promise<void>;
  onError: (message: string) => void;
  onSaved: (message: string) => void;
}) {
  const [selectedRoles, setSelectedRoles] = useState<RoleId[]>(props.user.roles);
  const [active, setActive] = useState(props.user.active);
  const [saving, setSaving] = useState(false);

  async function save() {
    props.onError("");
    props.onSaved("");
    setSaving(true);
    try {
      await api.updateUser(props.user.id, { active, roles: selectedRoles });
      props.onSaved(`Updated ${props.user.fullName}.`);
      await props.onChanged();
    } catch (saveError) {
      props.onError(saveError instanceof Error ? saveError.message : "Could not update user.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr>
      <td><span className="block font-medium text-slate-800">{props.user.fullName}{props.isCurrentUser ? " (you)" : ""}</span><span className="text-xs text-slate-500">{props.user.email}</span></td>
      <td><div className="role-options compact">{roles.map((role) => (
        <label key={role}><input type="checkbox" checked={selectedRoles.includes(role)} disabled={props.isCurrentUser && role === "admin"}
          onChange={(event) => setSelectedRoles((current) => event.target.checked
            ? [...current, role]
            : current.filter((entry) => entry !== role))} /> {roleLabels[role]}</label>
      ))}</div></td>
      <td><label className="inline-flex items-center gap-2"><input type="checkbox" checked={active} disabled={props.isCurrentUser}
        onChange={(event) => setActive(event.target.checked)} /> {active ? "Active" : "Inactive"}</label></td>
      <td><button className="secondary-button user-row-save" disabled={saving || selectedRoles.length === 0} onClick={() => void save()}>{saving ? "Saving…" : "Save"}</button></td>
    </tr>
  );
}
