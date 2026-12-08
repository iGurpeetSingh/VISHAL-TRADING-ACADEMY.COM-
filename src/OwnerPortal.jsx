import { useEffect, useState } from "react";

const OWNER_EMAIL = "Vishal6546@gmail.com";

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Request could not be completed.");
  return payload;
}

function OwnerIcon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    refresh: <><path d="M20 7v5h-5" /><path d="M4 17v-5h5" /><path d="M5.6 9A7 7 0 0 1 18 6l2 1M4 17l2 1a7 7 0 0 0 12.4-3" /></>,
    logout: <><path d="M10 17l5-5-5-5" /><path d="M15 12H3" /><path d="M12 3h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 3 3 6-7" /></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    phone: <path d="M7 3h3l2 5-2 2a14 14 0 0 0 4 4l2-2 5 2v3c0 1-1 2-2 2C10 19 5 14 5 5c0-1 1-2 2-2Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    shield: <><path d="M12 3 20 6v5c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  };
  return <svg {...common}>{paths[name] || paths.grid}</svg>;
}

function AdminBrand() {
  return (
    <a href="/" className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-mint/25 bg-mint/10 text-mint"><OwnerIcon name="chart" size={21} /></span>
      <span className="font-display text-base font-extrabold tracking-[-.04em] text-white">VISHAL <span className="text-mint">TRADING</span> ACADEMY</span>
    </a>
  );
}

function PortalShell({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080d16] px-4 py-8 text-slate-100 sm:px-8">
      <div className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-mint/[0.07] blur-[110px]" />
      <div className="relative mx-auto max-w-6xl">
        <AdminBrand />
        {children}
      </div>
    </div>
  );
}

function OwnerSetup() {
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [secret, setSecret] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [createdUid, setCreatedUid] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (password.length < 12) return setError("Choose a password with at least 12 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const result = await apiRequest("/api/owner/bootstrap", {
        method: "POST",
        body: JSON.stringify({ email, setupSecret: secret, password }),
      });
      setCreatedUid(result.user.uid);
      setSecret("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalShell>
      <div className="mt-10 grid overflow-hidden rounded-[30px] border border-white/10 bg-[#101927] shadow-2xl lg:grid-cols-[.9fr_1.1fr]">
        <div className="relative hidden min-h-[620px] lg:block">
          <img src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=85" alt="Trading desk and market charts" className="absolute inset-0 h-full w-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d16] via-[#080d16]/35 to-[#080d16]/10" />
          <div className="absolute bottom-9 left-9 right-9">
            <span className="text-[10px] font-extrabold uppercase tracking-[.2em] text-mint">Secure Owner access</span>
            <h1 className="display-heading mt-4 text-4xl font-semibold leading-tight text-white">Your trading platform. Your control room.</h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">Set up the Owner account once to manage registrations and account activity.</p>
          </div>
        </div>
        <div className="p-6 sm:p-9 lg:p-11">
          <a href="/" className="text-xs font-semibold text-slate-500 transition hover:text-mint">← Back to website</a>
          <p className="mt-8 text-[10px] font-extrabold uppercase tracking-[.2em] text-mint">Initial Owner provisioning</p>
          <h2 className="display-heading mt-3 text-3xl font-semibold text-white">Set up Owner access</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400">Create the first Owner account. The reserved Owner UID is assigned automatically and this setup can only succeed once.</p>

          {createdUid ? (
            <div className="mt-8 rounded-2xl border border-mint/20 bg-mint/[0.06] p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-mint"><OwnerIcon name="check" /> Owner account created</div>
              <p className="mt-3 text-xs text-slate-400">Your Owner UID</p>
              <code className="mt-2 block break-all rounded-xl bg-black/30 p-3 text-xs text-white">{createdUid}</code>
              <a href="/owner" className="btn-primary mt-5 flex w-full">Open Owner Dashboard</a>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-7 space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-300">Owner Gmail</span>
                <input className="form-field" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-bold text-slate-300">One-time setup secret</span>
                <input className="form-field" type="password" value={secret} onChange={(event) => setSecret(event.target.value)} autoComplete="off" minLength={32} required placeholder="Paste the one-time secret from Vercel" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-slate-300">Create Owner password</span>
                  <input className="form-field" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" minLength={12} maxLength={128} required placeholder="At least 12 characters" />
                </label>
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-slate-300">Confirm password</span>
                  <input className="form-field" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" minLength={12} maxLength={128} required placeholder="Enter it again" />
                </label>
              </div>
              {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200">{error}</p>}
              <button disabled={busy} className="btn-primary w-full disabled:opacity-60">{busy ? "Creating Owner account..." : "Create Owner account"}</button>
              <p className="text-[10px] leading-5 text-slate-500">The setup secret is a temporary security key, not your Gmail password. Your Owner password is used for future sign-in and is stored as a secure hash.</p>
            </form>
          )}
        </div>
      </div>
    </PortalShell>
  );
}

function OwnerLogin({ onSuccess }) {
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (result.user?.role !== "owner") {
        await apiRequest("/api/auth/logout", { method: "POST" });
        throw new Error("This account does not have Owner permission.");
      }
      onSuccess(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalShell>
      <div className="mx-auto mt-12 grid max-w-5xl overflow-hidden rounded-[30px] border border-white/10 bg-[#101927] shadow-2xl md:grid-cols-2">
        <div className="relative hidden min-h-[500px] md:block">
          <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85" alt="Market analytics workstation" className="absolute inset-0 h-full w-full object-cover opacity-65" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d16] via-[#080d16]/35 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8">
            <span className="text-[10px] font-extrabold uppercase tracking-[.2em] text-mint">Owner workspace</span>
            <h1 className="display-heading mt-3 text-4xl font-semibold text-white">Manage your platform with confidence.</h1>
          </div>
        </div>
        <div className="p-6 sm:p-9 lg:p-11">
          <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-mint">Restricted access</p>
          <h2 className="display-heading mt-3 text-3xl font-semibold text-white">Owner sign in</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400">Sign in with the Owner Gmail and password created during first-time setup.</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-2 block text-xs font-bold text-slate-300">Owner Gmail</span>
              <input className="form-field" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-bold text-slate-300">Owner password</span>
              <input className="form-field" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" />
            </label>
            {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200">{error}</p>}
            <button disabled={busy} className="btn-primary w-full disabled:opacity-60">{busy ? "Checking access..." : "Continue to dashboard"}</button>
          </form>
          <a href="/owner/setup" className="mt-5 inline-block text-xs font-bold text-mint hover:underline">First-time Owner setup</a>
          <a href="/" className="mt-5 block text-xs font-semibold text-slate-500 hover:text-white">← Back to website</a>
        </div>
      </div>
    </PortalShell>
  );
}

function StatusPill({ submitted }) {
  return submitted
    ? <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/20 bg-mint/10 px-2.5 py-1 text-[10px] font-bold text-mint"><span className="h-1.5 w-1.5 rounded-full bg-mint" />Submitted</span>
    : <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[10px] font-bold text-amber-200"><span className="h-1.5 w-1.5 rounded-full bg-amber-200" />Pending</span>;
}

function OwnerDashboard({ owner, onLogout }) {
  const [data, setData] = useState({ users: [], activity: [], academyRegistrations: [], paymentsEnabled: true });
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [academyQuery, setAcademyQuery] = useState("");
  const [clearBusy, setClearBusy] = useState(false);
  const [clearMessage, setClearMessage] = useState("");

  const load = async (silent = false) => {
    if (!silent) setBusy(true);
    setError("");
    try {
      const result = await apiRequest("/api/owner/users", { method: "GET" });
      setData({
        users: result.users || [],
        activity: result.activity || [],
        academyRegistrations: result.academyRegistrations || [],
        paymentsEnabled: result.paymentsEnabled !== false,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      if (!silent) setBusy(false);
    }
  };

  useEffect(() => {
    load();
    const refreshTimer = window.setInterval(() => load(true), 15000);
    return () => window.clearInterval(refreshTimer);
  }, []);


  const [paymentAction, setPaymentAction] = useState("");
  const [paymentActionError, setPaymentActionError] = useState("");
  const [paymentActionErrorId, setPaymentActionErrorId] = useState("");
  const [memberPaymentAction, setMemberPaymentAction] = useState("");
  const [memberPaymentError, setMemberPaymentError] = useState("");
  const [memberPaymentErrorUid, setMemberPaymentErrorUid] = useState("");

  const reviewPayment = async (registrationId, status) => {
    setPaymentAction(registrationId + ":" + status);
    setPaymentActionError("");
    setPaymentActionErrorId("");
    try {
      const result = await apiRequest("/api/owner/academy-payment-review", {
        method: "PATCH",
        body: JSON.stringify({ registrationId, status }),
      });
      setData((previous) => ({
        ...previous,
        academyRegistrations: previous.academyRegistrations.map((record) => (
          record.id === registrationId
            ? {
                ...record,
                paymentVerification: status,
                paymentStatus: status === "verified" ? "Payment manually verified" : "Payment proof rejected",
                paymentReviewedAt: result.paymentReviewedAt || new Date().toISOString(),
                paymentRejectedCount: result.paymentRejectedCount || 0,
                paymentRetryLockedUntil: result.retryLockedUntil || null,
              }
            : record
        )),
      }));
    } catch (err) {
      setPaymentActionErrorId(registrationId);
      setPaymentActionError(err.message || "Payment review could not be saved.");
    } finally {
      setPaymentAction("");
    }
  };

  const formatDate = (value) => value ? new Date(value).toLocaleString() : "—";
  const clearOldTestData = async () => {
    const approved = window.confirm(
      "This permanently deletes all current non-Owner member accounts, Academy registrations, payment test records and activity logs. The Owner account and login will be preserved. Continue?"
    );
    if (!approved) return;

    setClearBusy(true);
    setClearMessage("");
    try {
      const result = await apiRequest("/api/owner/users", {
        method: "POST",
        body: JSON.stringify({ action: "clear-test-data", confirm: "CLEAR_TEST_DATA" }),
      });
      await load(true);
      setClearMessage(
        "Cleared " + result.deletedUsers + " member accounts, " +
        result.deletedAcademyRegistrations + " Academy records and " +
        result.deletedPaymentRequests + " payment records. Owner login preserved."
      );
    } catch (err) {
      setClearMessage(err.message || "Old test data could not be cleared.");
    } finally {
      setClearBusy(false);
    }
  };

  const reviewMemberPayment = async (uid, status) => {
    setMemberPaymentAction(uid + ":" + status);
    setMemberPaymentError("");
    setMemberPaymentErrorUid("");
    try {
      const result = await apiRequest("/api/owner/users", {
        method: "PATCH",
        body: JSON.stringify({ uid, status }),
      });
      setData((previous) => ({
        ...previous,
        users: previous.users.map((user) => user.uid === uid ? result.user : user),
      }));
    } catch (err) {
      setMemberPaymentErrorUid(uid);
      setMemberPaymentError(err.message || "Payment review could not be saved.");
    } finally {
      setMemberPaymentAction("");
    }
  };

  const reviewMemberRegistration = async (uid, status) => {
    setMemberPaymentAction(uid + ":registration:" + status);
    setMemberPaymentError("");
    setMemberPaymentErrorUid("");
    try {
      const result = await apiRequest("/api/owner/users", {
        method: "PATCH",
        body: JSON.stringify({ action: "registration-review", uid, status }),
      });
      setData((previous) => ({
        ...previous,
        users: previous.users.map((user) => user.uid === uid ? result.user : user),
      }));
    } catch (err) {
      setMemberPaymentErrorUid(uid);
      setMemberPaymentError(err.message || "Registration review could not be saved.");
    } finally {
      setMemberPaymentAction("");
    }
  };

  const registrationReviewLabel = (status, submitted) => {
    if (!submitted) return "Not submitted";
    return ({
      pending_review: "Pending review",
      accepted: "Accepted",
      rejected: "Rejected",
    }[status || "pending_review"] || "Pending review");
  };

  const registrationReviewTone = (status, submitted) => {
    if (!submitted) return "border-white/10 bg-white/[0.04] text-slate-400";
    return ({
      pending_review: "border-amber-300/20 bg-amber-300/10 text-amber-200",
      accepted: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
      rejected: "border-rose-400/20 bg-rose-400/10 text-rose-200",
    }[status || "pending_review"] || "border-amber-300/20 bg-amber-300/10 text-amber-200");
  };

  const paymentStatusLabel = (status) => ({
    not_started: "Not started",
    awaiting_payment: "Awaiting payment",
    pending_review: "Pending review",
    verified: "Accepted",
    rejected: "Rejected",
    expired: "Expired",
  }[status] || "Not started");

  const paymentStatusTone = (status) => ({
    pending_review: "border-amber-300/20 bg-amber-300/10 text-amber-200",
    verified: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
    rejected: "border-rose-400/20 bg-rose-400/10 text-rose-200",
    awaiting_payment: "border-sky-300/20 bg-sky-300/10 text-sky-200",
  }[status] || "border-white/10 bg-white/[0.04] text-slate-400");

  const submitted = data.users.filter((user) => user.registrationSubmitted).length;
  const pending = data.users.length - submitted;
  const filteredUsers = data.users.filter((user) => {
    const term = query.trim().toLowerCase();
    if (!term) return true;
    return [user.fullName, user.fatherName, user.email, user.phone, user.uid, user.paymentStatus, user.paymentTransactionReference].some((value) => String(value || "").toLowerCase().includes(term));
  });

  const filteredAcademyRegistrations = data.academyRegistrations.filter((record) => {
    const term = academyQuery.trim().toLowerCase();
    if (!term) return true;
    return [
      record.fullName, record.fatherName, record.mobile, record.email,
      record.district, record.state, record.gender, record.paymentMethod, record.paymentStatus, record.paymentAmount, record.paymentVerification,
    ].some((value) => String(value || "").toLowerCase().includes(term));
  });

  const copyUid = () => {
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(owner.uid).catch(() => {});
  };

  const navItems = [
    { label: "Overview", href: "#overview", icon: "grid" },
    { label: "Registered users", href: "#registered-users", icon: "users" },
    { label: "Academy registrations", href: "#academy-registrations", icon: "users" },
    { label: "Recent activity", href: "#recent-activity", icon: "activity" },
  ];

  return (
    <div className="min-h-screen bg-[#080d16] text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[258px] flex-col border-r border-white/[0.07] bg-[#0b121d] px-5 py-6 lg:flex">
        <AdminBrand />
        <div className="mt-10">
          <p className="mb-3 px-3 text-[9px] font-extrabold uppercase tracking-[.2em] text-slate-600">Workspace</p>
          <nav className="space-y-1">
            {navItems.map((item, index) => (
              <a key={item.href} href={item.href} className={"flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold transition " + (index === 0 ? "border border-mint/15 bg-mint/[0.08] text-mint" : "text-slate-400 hover:bg-white/[0.04] hover:text-white")}>
                <OwnerIcon name={item.icon} size={17} />{item.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-auto rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint/10 text-sm font-extrabold text-mint">O</span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white">Owner account</p>
              <p className="mt-1 truncate text-[10px] text-slate-500">{owner.email}</p>
            </div>
          </div>
          <button onClick={onLogout} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-xs font-bold text-slate-300 transition hover:border-rose-300/30 hover:bg-rose-300/5 hover:text-rose-200"><OwnerIcon name="logout" size={15} /> Sign out</button>
        </div>
      </aside>

      <div className="lg:pl-[258px]">
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#080d16]/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-4 sm:px-7">
            <div className="flex items-center gap-3 lg:hidden"><AdminBrand /></div>
            <div className="hidden lg:block">
              <p className="text-[9px] font-bold uppercase tracking-[.18em] text-slate-500">Vishal Trading Academy / Owner</p>
              <p className="mt-1 text-sm font-bold text-white">Administration workspace</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden rounded-full border border-mint/15 bg-mint/[0.06] px-3 py-2 text-[10px] font-bold text-mint sm:inline-flex sm:items-center sm:gap-2"><span className="h-1.5 w-1.5 rounded-full bg-mint" /> Secure session</span>
              <button onClick={load} disabled={busy} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[11px] font-bold text-slate-300 transition hover:border-mint/30 hover:text-white disabled:opacity-50"><OwnerIcon name="refresh" size={15} /> <span className="hidden sm:inline">Refresh</span></button>
              <button onClick={onLogout} className="inline-flex items-center gap-2 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] px-3 py-2.5 text-[11px] font-bold text-rose-200 transition hover:bg-rose-300/10 lg:hidden"><OwnerIcon name="logout" size={15} /></button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-7 sm:px-7 sm:py-9">
          <section id="overview" className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#101927]">
            <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=85" alt="Trading analytics dashboard" className="absolute inset-0 h-full w-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#101927] via-[#101927]/95 to-[#101927]/60" />
            <div className="relative flex flex-col justify-between gap-6 p-6 sm:p-8 xl:flex-row xl:items-end">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-mint">Owner dashboard</p>
                <h1 className="display-heading mt-3 text-3xl font-semibold text-white sm:text-4xl">Welcome back, Owner.</h1>
                <p className="mt-3 max-w-xl text-xs leading-6 text-slate-400">Manage registered accounts, review submission status and keep track of recent account activity.</p>
                <div className="mt-5 inline-flex max-w-full flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2">
                  <span className="text-[10px] text-slate-500">Owner UID</span>
                  <code className="max-w-[220px] truncate text-[10px] text-slate-300">{owner.uid}</code>
                  <button onClick={copyUid} title="Copy Owner UID" className="rounded-lg p-1.5 text-mint transition hover:bg-mint/10"><OwnerIcon name="copy" size={14} /></button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-[11px] font-semibold text-slate-300">{owner.email}</span>
                <a href="/" className="rounded-xl border border-white/10 bg-black/20 px-3 py-2.5 text-[11px] font-bold text-slate-300 transition hover:text-white">View website ↗</a>
              </div>
            </div>
          </section>

          <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total accounts", value: data.users.length, note: "All registered users", icon: "users", tone: "text-cyan-200 bg-cyan-300/10" },
              { label: "Submitted", value: submitted, note: "Registration submitted", icon: "check", tone: "text-mint bg-mint/10" },
              { label: "Awaiting submission", value: pending, note: "Still pending", icon: "clock", tone: "text-amber-200 bg-amber-300/10" },
              { label: "Activity events", value: data.activity.length, note: "Recent account events", icon: "activity", tone: "text-violet-200 bg-violet-300/10" },
            ].map((stat) => (
              <article key={stat.label} className="rounded-2xl border border-white/[0.08] bg-[#101927] p-5 transition hover:border-white/15">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-400">{stat.label}</p>
                  <span className={"flex h-10 w-10 items-center justify-center rounded-xl " + stat.tone}><OwnerIcon name={stat.icon} size={18} /></span>
                </div>
                <p className="mt-5 font-display text-3xl font-bold text-white">{busy ? "—" : stat.value}</p>
                <p className="mt-1 text-[10px] text-slate-500">{stat.note}</p>
              </article>
            ))}
          </section>

          <section id="registered-users" className="mt-8 overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#101927]">
            <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/10 text-mint"><OwnerIcon name="users" /></span><h2 className="font-display text-lg font-semibold text-white">Registered users</h2></div>
                <p className="mt-2 text-[10px] text-slate-500">Private account records visible to the Owner only.</p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:max-w-[320px]">
                <label className="relative block w-full">
                  <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, mobile or UID" className="form-field pl-10 text-xs" />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"><OwnerIcon name="search" size={16} /></span>
                </label>
                <button type="button" onClick={clearOldTestData} disabled={clearBusy} className="min-h-9 rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 text-[10px] font-bold text-rose-200 transition hover:bg-rose-400/15 disabled:opacity-50">
                  {clearBusy ? "Clearing old test data..." : "Clear old test data"}
                </button>
              </div>
            </div>
            {clearMessage && <p role="status" className="border-b border-white/[0.07] px-5 py-3 text-[10px] leading-5 text-slate-300 sm:px-6">{clearMessage}</p>}
            {error ? (
              <div role="alert" className="m-5 rounded-xl border border-rose-300/20 bg-rose-300/[0.06] p-4 text-xs text-rose-200">{error}</div>
            ) : busy ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading account records...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] text-slate-500"><OwnerIcon name="users" size={22} /></span>
                <p className="mt-4 text-sm font-bold text-white">{query ? "No matching accounts" : "No registrations yet"}</p>
                <p className="mt-2 text-xs text-slate-500">{query ? "Try a different name, email, mobile number or UID." : "New user registrations will appear here."}</p>
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className={"w-full text-left text-xs " + (data.paymentsEnabled ? "min-w-[1260px]" : "min-w-[1050px]")}>
                    <thead className="bg-white/[0.025] text-[9px] font-extrabold uppercase tracking-[.14em] text-slate-500">
                      <tr>
                        <th className="px-5 py-4">User</th>
                        <th className="px-5 py-4">Father's name</th>
                        <th className="px-5 py-4">Contact</th>
                        <th className="px-5 py-4">UID</th>
                        <th className="px-5 py-4">Registration date</th>
                        <th className="px-5 py-4">Registration Review</th>
                        {data.paymentsEnabled && <th className="px-5 py-4">₹1,000 Payment</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.uid} className="border-t border-white/[0.06] transition hover:bg-white/[0.018]">
                          <td className="px-5 py-4"><p className="font-bold text-white">{user.fullName || "—"}</p><p className="mt-1 text-[10px] text-slate-500">{user.email}</p></td>
                          <td className="px-5 py-4 text-slate-300">{user.fatherName || "—"}</td>
                          <td className="px-5 py-4"><p className="text-slate-300">{user.phone || "—"}</p><p className="mt-1 text-[10px] text-slate-600">{user.email}</p></td>
                          <td className="max-w-[150px] truncate px-5 py-4 font-mono text-[10px] text-slate-500" title={user.uid}>{user.uid}</td>
                          <td className="whitespace-nowrap px-5 py-4 text-slate-400">{formatDate(user.createdAt)}</td>
                          <td className="px-5 py-4">
                            <span className={"inline-flex rounded-full border px-2.5 py-1 text-[9px] font-bold " + registrationReviewTone(user.registrationReviewStatus, user.registrationSubmitted)}>{registrationReviewLabel(user.registrationReviewStatus, user.registrationSubmitted)}</span>
                            {user.registrationReviewStatus === "pending_review" && user.registrationSubmitted && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                <button type="button" disabled={Boolean(memberPaymentAction)} onClick={() => reviewMemberRegistration(user.uid, "accepted")} className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 text-[9px] font-bold text-emerald-200 disabled:opacity-50">{memberPaymentAction === user.uid + ":registration:accepted" ? "Saving..." : "Accept"}</button>
                                <button type="button" disabled={Boolean(memberPaymentAction)} onClick={() => reviewMemberRegistration(user.uid, "rejected")} className="rounded-lg border border-rose-400/25 bg-rose-400/10 px-2.5 py-1.5 text-[9px] font-bold text-rose-200 disabled:opacity-50">{memberPaymentAction === user.uid + ":registration:rejected" ? "Saving..." : "Reject"}</button>
                              </div>
                            )}
                            {memberPaymentError && memberPaymentErrorUid === user.uid && <p role="alert" className="mt-2 max-w-[220px] text-[10px] text-rose-200">{memberPaymentError}</p>}
                          </td>
                          {data.paymentsEnabled && <td className="px-5 py-4">
                            <span className={"inline-flex rounded-full border px-2.5 py-1 text-[9px] font-bold " + paymentStatusTone(user.paymentStatus)}>{paymentStatusLabel(user.paymentStatus)}</span>
                            {user.paymentTransactionReference && <p className="mt-2 max-w-[190px] break-all font-mono text-[10px] text-slate-400">UTR: {user.paymentTransactionReference}</p>}
                            {user.paymentStatus === "pending_review" && (
                              <div className="mt-2 flex flex-wrap gap-2">
                                <button type="button" disabled={Boolean(memberPaymentAction)} onClick={() => reviewMemberPayment(user.uid, "verified")} className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 text-[9px] font-bold text-emerald-200 disabled:opacity-50">{memberPaymentAction === user.uid + ":verified" ? "Saving..." : "Accept"}</button>
                                <button type="button" disabled={Boolean(memberPaymentAction)} onClick={() => reviewMemberPayment(user.uid, "rejected")} className="rounded-lg border border-rose-400/25 bg-rose-400/10 px-2.5 py-1.5 text-[9px] font-bold text-rose-200 disabled:opacity-50">{memberPaymentAction === user.uid + ":rejected" ? "Saving..." : "Reject"}</button>
                              </div>
                            )}
                            {memberPaymentError && memberPaymentErrorUid === user.uid && <p role="alert" className="mt-2 max-w-[220px] text-rose-200">{memberPaymentError}</p>}
                          </td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="space-y-3 p-4 lg:hidden">
                  {filteredUsers.map((user) => (
                    <article key={user.uid} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0"><p className="truncate text-sm font-bold text-white">{user.fullName || "—"}</p><p className="mt-1 break-all text-[10px] text-slate-500">{user.email}</p></div>
                        <span className={"inline-flex h-fit rounded-full border px-2.5 py-1 text-[9px] font-bold " + registrationReviewTone(user.registrationReviewStatus, user.registrationSubmitted)}>{registrationReviewLabel(user.registrationReviewStatus, user.registrationSubmitted)}</span>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3 text-[10px]">
                        <div><p className="text-slate-600">Father's name</p><p className="mt-1 text-slate-300">{user.fatherName || "—"}</p></div>
                        <div><p className="text-slate-600">Mobile</p><p className="mt-1 text-slate-300">{user.phone || "—"}</p></div>
                        <div className="col-span-2"><p className="text-slate-600">UID</p><p className="mt-1 break-all font-mono text-slate-400">{user.uid}</p></div>
                        <div className="col-span-2"><p className="text-slate-600">Registered</p><p className="mt-1 text-slate-400">{formatDate(user.createdAt)}</p></div>
                        {user.registrationReviewStatus === "pending_review" && user.registrationSubmitted && (
                          <div className="col-span-2">
                            <p className="text-slate-600">Registration decision</p>
                            <div className="mt-2 flex gap-2">
                              <button type="button" disabled={Boolean(memberPaymentAction)} onClick={() => reviewMemberRegistration(user.uid, "accepted")} className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-[10px] font-bold text-emerald-200 disabled:opacity-50">{memberPaymentAction === user.uid + ":registration:accepted" ? "Saving..." : "Accept"}</button>
                              <button type="button" disabled={Boolean(memberPaymentAction)} onClick={() => reviewMemberRegistration(user.uid, "rejected")} className="rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-[10px] font-bold text-rose-200 disabled:opacity-50">{memberPaymentAction === user.uid + ":registration:rejected" ? "Saving..." : "Reject"}</button>
                            </div>
                          </div>
                        )}
                        {memberPaymentError && memberPaymentErrorUid === user.uid && <p role="alert" className="col-span-2 text-[10px] text-rose-200">{memberPaymentError}</p>}
                        {data.paymentsEnabled && <div className="col-span-2">
                          <p className="text-slate-600">₹1,000 Payment</p>
                          <span className={"mt-1 inline-flex rounded-full border px-2.5 py-1 text-[9px] font-bold " + paymentStatusTone(user.paymentStatus)}>{paymentStatusLabel(user.paymentStatus)}</span>
                          {user.paymentTransactionReference && <p className="mt-2 break-all font-mono text-[10px] text-slate-400">UTR: {user.paymentTransactionReference}</p>}
                          {user.paymentStatus === "pending_review" && <div className="mt-3 flex gap-2">
                            <button type="button" disabled={Boolean(memberPaymentAction)} onClick={() => reviewMemberPayment(user.uid, "verified")} className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-[10px] font-bold text-emerald-200 disabled:opacity-50">{memberPaymentAction === user.uid + ":verified" ? "Saving..." : "Accept"}</button>
                            <button type="button" disabled={Boolean(memberPaymentAction)} onClick={() => reviewMemberPayment(user.uid, "rejected")} className="rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 py-2 text-[10px] font-bold text-rose-200 disabled:opacity-50">{memberPaymentAction === user.uid + ":rejected" ? "Saving..." : "Reject"}</button>
                          </div>}
                          {memberPaymentError && memberPaymentErrorUid === user.uid && <p role="alert" className="mt-2 text-[10px] text-rose-200">{memberPaymentError}</p>}
                        </div>}
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
            <div className="flex items-center justify-between border-t border-white/[0.07] px-5 py-3 text-[10px] text-slate-500 sm:px-6">
              <span>Showing {filteredUsers.length} of {data.users.length} accounts</span>
              <span className="hidden sm:inline">Passwords and password hashes are never displayed</span>
            </div>
          </section>

          <section id="academy-registrations" className="mt-8 overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#101927]">
            <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/10 text-mint"><OwnerIcon name="users" /></span><h2 className="font-display text-lg font-semibold text-white">Vishal Trading Academy Registrations</h2></div>
                <p className="mt-2 text-[10px] text-slate-500">Student registration forms submitted from the Academy website.</p>
              </div>
              <label className="relative block w-full sm:max-w-[300px]">
                <input value={academyQuery} onChange={(event) => setAcademyQuery(event.target.value)} placeholder="Search name, email, mobile or district" className="form-field pl-10 text-xs" />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"><OwnerIcon name="search" size={16} /></span>
              </label>
            </div>
            {busy ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading Academy registrations...</div>
            ) : filteredAcademyRegistrations.length === 0 ? (
              <div className="p-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] text-slate-500"><OwnerIcon name="users" size={22} /></span>
                <p className="mt-4 text-sm font-bold text-white">{academyQuery ? "No matching Academy registrations" : "No Academy registrations yet"}</p>
                <p className="mt-2 text-xs text-slate-500">{academyQuery ? "Try another name, mobile, email or district." : "New Vishal Trading Academy form submissions will appear here."}</p>
              </div>
            ) : (
              <div className="grid gap-4 p-4 xl:grid-cols-2 sm:p-5">
                {filteredAcademyRegistrations.map((record) => (
                  <article key={record.id} className="min-w-0 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 sm:p-5">
                    <div className="flex flex-col justify-between gap-2 border-b border-white/[0.07] pb-4 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-bold text-white">{record.fullName || "—"}</p>
                        <p className="mt-1 break-all text-[10px] text-slate-500">{record.email || "—"}</p>
                      </div>
                      <span className="w-fit rounded-full border border-mint/20 bg-mint/10 px-2.5 py-1 text-[10px] font-bold text-mint">Submitted</span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[10px] sm:text-[11px]">
                      <div><p className="text-slate-600">Father's name</p><p className="mt-1 break-words text-slate-300">{record.fatherName || "—"}</p></div>
                      <div><p className="text-slate-600">Mobile / WhatsApp</p><p className="mt-1 break-words text-slate-300">{record.mobile || "—"}</p></div>
                      <div><p className="text-slate-600">Gender</p><p className="mt-1 text-slate-300">{record.gender || "—"}</p></div>
                      <div><p className="text-slate-600">District / State</p><p className="mt-1 break-words text-slate-300">{[record.district, record.state].filter(Boolean).join(", ") || "—"}</p></div>
                      <div><p className="text-slate-600">Fresher</p><p className="mt-1 text-slate-300">{record.isFresher || "—"}</p></div>
                      <div><p className="text-slate-600">First Academy</p><p className="mt-1 text-slate-300">{record.firstAcademy || "—"}</p></div>
                      <div><p className="text-slate-600">Previous trading experience</p><p className="mt-1 text-slate-300">{record.previousTradingExperience || "—"}</p></div>
                      <div><p className="text-slate-600">Course</p><p className="mt-1 text-slate-300">{record.course || "—"}</p></div>
                      {record.registrationMode === "details_only_test" ? (
                        <>
                          <div><p className="text-slate-600">Review type</p><p className="mt-1 text-slate-300">Details-only test request · No payment collected</p></div>
                          <div><p className="text-slate-600">Registration decision</p><p className="mt-1 break-words text-amber-200">{record.paymentVerification === "pending_review" ? "Awaiting Owner decision" : record.paymentVerification === "verified" ? "Accepted — account verified" : "Rejected"}</p></div>
                        </>
                      ) : (
                        <>
                          <div><p className="text-slate-600">Payment method</p><p className="mt-1 text-slate-300">{record.paymentMethod || "—"}</p></div>
                          <div><p className="text-slate-600">Payment amount</p><p className="mt-1 font-bold text-white">₹{Number(record.paymentAmount || 0).toLocaleString("en-IN")}</p></div>
                          <div><p className="text-slate-600">Course fee</p><p className="mt-1 text-slate-300">₹{Number(record.courseFee || 6499).toLocaleString("en-IN")}</p></div>
                          <div><p className="text-slate-600">Remaining balance</p><p className="mt-1 text-slate-300">₹{Number(record.remainingBalance || 0).toLocaleString("en-IN")}</p></div>
                          <div><p className="text-slate-600">Payment review</p><p className="mt-1 break-words text-amber-200">{record.paymentVerification === "pending_review" ? "Pending verification" : record.paymentVerification || "Not verified"}</p></div>
                          <div><p className="text-slate-600">Rejected proof attempts</p><p className="mt-1 text-slate-300">{Number(record.paymentRejectedCount || 0)} / 10</p></div>
                          <div><p className="text-slate-600">Payment status</p><p className="mt-1 break-words text-slate-300">{record.paymentStatus || "—"}</p></div>
                        </>
                      )}
                      <div><p className="text-slate-600">Disclaimer agreed</p><p className="mt-1 text-slate-300">{record.disclaimerAgreed ? "Yes" : "No"}</p></div>
                      <div><p className="text-slate-600">Educational purpose agreed</p><p className="mt-1 text-slate-300">{record.educationalPurposeAgreed ? "Yes" : "No"}</p></div>
                      <div><p className="text-slate-600">Information consent</p><p className="mt-1 text-slate-300">{record.privacyConsent ? "Yes" : "No"}</p></div>
                      <div><p className="text-slate-600">Registration date</p><p className="mt-1 text-slate-300">{formatDate(record.createdAt)}</p></div>
                    </div>
                    <div className="mt-4 border-t border-white/[0.07] pt-3">
                      <p className="text-[9px] font-bold uppercase tracking-[.13em] text-slate-600">Course includes</p>
                      <p className="mt-2 text-[10px] leading-5 text-slate-400">{(record.courseIncludes || []).join(" · ")}</p>
                      <p className="mt-3 text-[9px] text-amber-200/80">{record.registrationMode === "details_only_test" ? "Temporary details-only test request: no payment has been taken or verified." : "Screenshot upload is not proof of successful payment. Verify it against the UPI / bank transaction before marking it paid."}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {record.paymentProofUploaded && <button type="button" onClick={() => window.open("/api/owner/academy-payment-proof?id=" + encodeURIComponent(record.id), "_blank", "noopener,noreferrer")} className="inline-flex min-h-9 items-center rounded-lg border border-mint/25 bg-mint/10 px-3 text-[10px] font-bold text-mint transition hover:bg-mint/15">View payment screenshot</button>}
                        {record.profilePhotoUploaded && <button type="button" onClick={() => window.open("/api/owner/academy-payment-proof?id=" + encodeURIComponent(record.id) + "&type=profile", "_blank", "noopener,noreferrer")} className="inline-flex min-h-9 items-center rounded-lg border border-sky-300/25 bg-sky-300/10 px-3 text-[10px] font-bold text-sky-200 transition hover:bg-sky-300/15">View profile photo</button>}
                        {record.paymentVerification === "pending_review" && <>
                          <button type="button" disabled={Boolean(paymentAction)} onClick={() => reviewPayment(record.id, "verified")} className="inline-flex min-h-9 items-center rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-3 text-[10px] font-bold text-emerald-200 transition hover:bg-emerald-400/15 disabled:opacity-50">{paymentAction === record.id + ":verified" ? "Saving..." : record.registrationMode === "details_only_test" ? "Accept" : "Mark as verified"}</button>
                          <button type="button" disabled={Boolean(paymentAction)} onClick={() => reviewPayment(record.id, "rejected")} className="inline-flex min-h-9 items-center rounded-lg border border-rose-400/25 bg-rose-400/10 px-3 text-[10px] font-bold text-rose-200 transition hover:bg-rose-400/15 disabled:opacity-50">{paymentAction === record.id + ":rejected" ? "Saving..." : record.registrationMode === "details_only_test" ? "Reject" : "Reject proof"}</button>
                        </>}
                      </div>
                      {paymentActionError && paymentActionErrorId === record.id && <p role="alert" className="mt-2 text-[10px] text-rose-200">{paymentActionError}</p>}
                      <p className="mt-2 break-all font-mono text-[9px] text-slate-600">Registration ID: {record.id}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <div className="flex items-center justify-between border-t border-white/[0.07] px-5 py-3 text-[10px] text-slate-500 sm:px-6">
              <span>Showing {filteredAcademyRegistrations.length} of {data.academyRegistrations.length} Academy registrations</span>
              <span className="hidden sm:inline">Visible only to the authenticated Owner</span>
            </div>
          </section>

          <section id="recent-activity" className="mt-8 overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#101927]">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
              <div><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-300/10 text-violet-200"><OwnerIcon name="activity" /></span><h2 className="font-display text-lg font-semibold text-white">Recent activity</h2></div><p className="mt-2 text-[10px] text-slate-500">Latest registration and account access events</p></div>
              <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-bold text-slate-400">{data.activity.length} events</span>
            </div>
            {data.activity.length === 0 ? (
              <p className="p-6 text-xs text-slate-500">No account activity has been recorded yet.</p>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {data.activity.slice(0, 30).map((event, index) => (
                  <div key={event.uid + event.type + event.at + index} className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] text-slate-400"><OwnerIcon name={event.type === "user_login" ? "user" : "check"} size={16} /></span>
                      <div className="min-w-0"><p className="text-xs font-bold capitalize text-slate-200">{String(event.type || "account event").replaceAll("_", " ")}</p><p className="mt-1 truncate text-[10px] text-slate-500">{event.email || "—"} · {event.uid || "—"}</p></div>
                    </div>
                    <span className="pl-12 text-[10px] text-slate-500 sm:pl-0">{formatDate(event.at)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <footer className="flex flex-col justify-between gap-2 py-7 text-[10px] text-slate-600 sm:flex-row"><span>Vishal Trading Academy Owner Workspace</span><span>Private account administration · Secure session</span></footer>
        </main>
      </div>
    </div>
  );
}

export default function OwnerPortal() {
  const isSetup = window.location.pathname === "/owner/setup";
  const [owner, setOwner] = useState(null);
  const [checking, setChecking] = useState(!isSetup);

  useEffect(() => {
    if (isSetup) return;
    apiRequest("/api/auth/me", { method: "GET" })
      .then((result) => {
        if (result.user?.role === "owner") setOwner(result.user);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [isSetup]);

  const signOut = async () => {
    await apiRequest("/api/auth/logout", { method: "POST" }).catch(() => {});
    setOwner(null);
  };

  if (isSetup) return <OwnerSetup />;
  if (checking) {
    return <div className="flex min-h-screen items-center justify-center bg-[#080d16] px-5 text-sm text-slate-400">Checking secure Owner access...</div>;
  }
  return owner ? <OwnerDashboard owner={owner} onLogout={signOut} /> : <OwnerLogin onSuccess={setOwner} />;
}
