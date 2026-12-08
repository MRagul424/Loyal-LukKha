import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity, BarChart3, CheckCircle, Coffee, Eye, EyeOff, Gift, IdCard, LayoutDashboard, Lock, Mail, Phone, Receipt,
  ReceiptText, RefreshCw, ShieldCheck, Star, Store, Trash2, TriangleAlert, TrendingUp, Trophy, UserPlus, UserRound, Users, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  addStaffMember, getLoyaltyRecords, getLoyaltyTransactions, getRegisteredCustomers, getRegisteredStaff,
  removeStaffMember, syncAllRewards,
} from "../utils/loyaltyStore";
import { formatDate, formatNumber, initialsOf, txLabel, txMeta } from "../utils/format";
import DashboardShell from "../components/dashboard/DashboardShell";
import {
  DataTable, Donut, Empty, LiveBadge, Panel, ProfileView, SearchBox, Stat, TopList, TrendChart, TxRow, WelcomeBanner,
} from "../components/dashboard/ui";
import ConfirmDialog from "../components/ConfirmDialog";

const navigation = [
  { name: "Dashboard", short: "Home", icon: LayoutDashboard },
  { name: "Customers", short: "Customers", icon: Users },
  { name: "Staff", short: "Staff", icon: UserRound },
  { name: "Transactions", short: "History", icon: ReceiptText },
  { name: "My Profile", short: "Profile", icon: IdCard },
];

const transactionTypes = [
  { type: "add-points", label: "Points added", color: "#38BDF8" },
  { type: "deduct-points", label: "Points deducted", color: "#C4B5FD" },
  { type: "add-stamps", label: "Stamps added", color: "#0A84C6" },
  { type: "deduct-stamps", label: "Stamps deducted", color: "#6D28D9" },
];

const emptyStaff = { name: "", email: "", phone: "", staffId: "", password: "" };
const includes = (value, q) => String(value || "").toLowerCase().includes(q);

function OwnerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loyaltyRecords, setLoyaltyRecords] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [rewards, setRewards] = useState([]);

  const [addOpen, setAddOpen] = useState(false);
  const [staffForm, setStaffForm] = useState(emptyStaff);
  const [showPw, setShowPw] = useState(false);
  const [formError, setFormError] = useState("");
  const [staffToRemove, setStaffToRemove] = useState(null);
  const [notice, setNotice] = useState(null);

  const refreshData = useCallback(() => {
    setCustomers(getRegisteredCustomers());
    setStaff(getRegisteredStaff());
    setLoyaltyRecords(getLoyaltyRecords());
    setTransactions(getLoyaltyTransactions());
    setRewards(syncAllRewards());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshData();
    window.addEventListener("loyaltyUpdated", refreshData);
    window.addEventListener("storage", refreshData);
    return () => {
      window.removeEventListener("loyaltyUpdated", refreshData);
      window.removeEventListener("storage", refreshData);
    };
  }, [refreshData]);

  const handleRefresh = () => {
    setRefreshing(true);
    refreshData();
    window.setTimeout(() => setRefreshing(false), 600);
  };

  const customerRows = useMemo(
    () =>
      customers.map((c) => {
        const key = String(c.email || "").trim().toLowerCase();
        const l = loyaltyRecords[key] || {};
        const mine = rewards.filter((r) => String(r.email).toLowerCase() === key);
        return {
          ...c,
          points: Number(l.points) || 0,
          stamps: Number(l.stamps) || 0,
          ready: mine.filter((r) => r.status === "Ready").length,
          collected: mine.filter((r) => r.status === "Collected").length,
        };
      }),
    [customers, loyaltyRecords, rewards]
  );

  const totalPoints = customerRows.reduce((s, c) => s + c.points, 0);
  const totalStamps = customerRows.reduce((s, c) => s + c.stamps, 0);
  const sumOf = (type) => transactions.filter((t) => t.type === type).reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const pointsIssued = sumOf("add-points");
  const stampsIssued = sumOf("add-stamps");
  const readyTotal = rewards.filter((r) => r.status === "Ready").length;
  const collectedTotal = rewards.filter((r) => r.status === "Collected").length;

  const breakdown = useMemo(() => transactionTypes.map((t) => ({ ...t, count: transactions.filter((x) => x.type === t.type).length })), [transactions]);
  const chartTotal = breakdown.reduce((s, b) => s + b.count, 0);
  const gradient = useMemo(() => {
    if (!chartTotal) return "conic-gradient(#E3EEF8 0% 100%)";
    let cur = 0;
    const segs = breakdown.filter((b) => b.count > 0).map((b) => {
      const start = cur;
      cur += (b.count / chartTotal) * 100;
      return `${b.color} ${start}% ${cur}%`;
    });
    return `conic-gradient(${segs.join(", ")})`;
  }, [breakdown, chartTotal]);

  const branchSummary = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      const name = t.branch || "Main Branch";
      map[name] = map[name] || { name, transactions: 0, points: 0, stamps: 0 };
      map[name].transactions += 1;
      if (t.type?.includes("points")) map[name].points += Number(t.amount) || 0;
      if (t.type?.includes("stamps")) map[name].stamps += Number(t.amount) || 0;
    });
    return Object.values(map).sort((a, b) => b.transactions - a.transactions);
  }, [transactions]);

  const q = search.trim().toLowerCase();
  const fCustomers = customerRows.filter((c) => !q || includes(c.name, q) || includes(c.email, q) || includes(c.phone, q));
  const fStaff = staff.filter((m) => !q || includes(m.name, q) || includes(m.email, q) || includes(m.staffId, q));
  const fTx = transactions.filter((t) => !q || [t.customerName, t.customerEmail, t.staffName, t.branch, txLabel(t.type)].some((v) => includes(v, q)));

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };
  const go = (name) => {
    setActiveTab(name);
    setSearch("");
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openAdd = () => {
    setStaffForm(emptyStaff);
    setFormError("");
    setShowPw(false);
    setAddOpen(true);
  };
  const submitStaff = (e) => {
    e.preventDefault();
    const res = addStaffMember(staffForm);
    if (!res.success) {
      setFormError(res.message);
      return;
    }
    setAddOpen(false);
    setNotice({ type: "ok", message: res.message });
    refreshData();
  };
  const confirmRemove = () => {
    const res = removeStaffMember(staffToRemove.staffId);
    setStaffToRemove(null);
    setNotice({ type: res.success ? "ok" : "error", message: res.message });
    refreshData();
  };
  const field = (name) => (e) => {
    setStaffForm((p) => ({ ...p, [name]: e.target.value }));
    setFormError("");
  };

  const firstName = user?.name?.split(" ")[0] || "Owner";
  const maxBranch = Math.max(1, ...branchSummary.map((b) => b.transactions));
  const topCustomers = [...customerRows].sort((a, b) => b.points - a.points).slice(0, 5);

  const noticeBox = notice && (
    <p className={`alert ${notice.type === "error" ? "alert-error" : "alert-ok"}`} role="status">
      {notice.type === "error" ? <TriangleAlert size={18} /> : <CheckCircle size={18} />} {notice.message}
    </p>
  );

  /* ---------------- Dashboard ---------------- */
  const dashboard = (
    <>
      <WelcomeBanner
        art="features"
        side="r"
        name={firstName}
        text="Here is how your loyalty programme is doing today."
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={() => go("Customers")}><Users size={18} /> View customers</button>
            <button type="button" className="btn btn-ghost" onClick={() => go("Staff")}><UserPlus size={18} /> Manage staff</button>
          </>
        }
      />

      <div className="stat-grid">
        <Stat icon={Users} label="Customers" value={formatNumber(customerRows.length)} tone="sky" />
        <Stat icon={ShieldCheck} label="Staff members" value={formatNumber(staff.length)} tone="navy" />
        <Stat icon={Star} label="Points balance" value={formatNumber(totalPoints)} hint="across all customers" tone="purple" />
        <Stat icon={Coffee} label="Stamps balance" value={formatNumber(totalStamps)} hint="across all customers" tone="deep" />
        <Stat icon={TrendingUp} label="Points issued" value={formatNumber(pointsIssued)} tone="sky" />
        <Stat icon={BarChart3} label="Stamps issued" value={formatNumber(stampsIssued)} tone="navy" />
        <Stat icon={Gift} label="Rewards ready" value={formatNumber(readyTotal)} hint="waiting to be collected" tone="purple" />
        <Stat icon={CheckCircle} label="Rewards collected" value={formatNumber(collectedTotal)} tone="deep" />
      </div>

      <div className="grid-2">
        <Panel icon={BarChart3} title="Activity this week" text="Additions and deductions, last 7 days.">
          <TrendChart transactions={transactions} />
        </Panel>

        <Panel icon={Activity} title="Transaction breakdown" text="How loyalty activity is split.">
          <div className="chart-row">
            <Donut gradient={gradient} total={chartTotal} />
            <ul className="legend">
              {breakdown.map((b) => (
                <li key={b.type}><i style={{ background: b.color }} /><span>{b.label}</span><b>{b.count}</b></li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <div className="grid-2">
        <Panel icon={Store} title="Branch activity" text="Transactions by branch.">
          {branchSummary.length ? (
            <ul className="bars">
              {branchSummary.slice(0, 5).map((b) => (
                <li key={b.name}>
                  <div className="bar-top"><strong>{b.name}</strong><span>{b.transactions} txns</span></div>
                  <div className="bar"><i style={{ width: `${(b.transactions / maxBranch) * 100}%` }} /></div>
                  <small>{formatNumber(b.points)} pts · {formatNumber(b.stamps)} stamps</small>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={BarChart3} title="No branch activity" text="Branch totals appear after the first update." />
          )}
        </Panel>

        <Panel icon={Trophy} title="Top customers" text="Highest points balances.">
          <TopList rows={topCustomers} empty={<Empty icon={Trophy} title="No customers yet" text="Top customers appear here once people register." />} />
        </Panel>
      </div>

      <Panel
        icon={Receipt}
        title="Recent transactions"
        action={<span className="head-actions"><LiveBadge /><button type="button" className="link-btn" onClick={() => go("Transactions")}>View all</button></span>}
      >
        {transactions.length ? <ul className="tx-list">{transactions.slice(0, 6).map((t) => (<TxRow tx={t} key={t.id} showWho />))}</ul> : <Empty icon={Receipt} title="No transactions yet" text="Staff updates will appear here." />}
      </Panel>
    </>
  );

  const customersPage = (
    <Panel icon={Users} title="Customers" text={`${fCustomers.length} of ${customerRows.length} customers`} action={<SearchBox value={search} onChange={setSearch} placeholder="Search customers" />}>
      <DataTable
        rows={fCustomers}
        rowKey={(c) => c.email}
        empty={<Empty icon={Users} title="No customers found" text="Registered customers appear here." />}
        columns={[
          { key: "name", label: "Customer", render: (c) => (<span className="who2"><i>{initialsOf(c.name)}</i><span><strong>{c.name}</strong><small>{c.email}</small></span></span>) },
          { key: "phone", label: "Phone", render: (c) => c.phone || "—" },
          { key: "points", label: "Points", render: (c) => formatNumber(c.points) },
          { key: "stamps", label: "Stamps", render: (c) => formatNumber(c.stamps) },
          { key: "rewards", label: "Rewards", render: (c) => (c.ready ? <span className="status-pill ready"><i /> {c.ready} ready</span> : `${c.collected} collected`) },
        ]}
      />
    </Panel>
  );

  /* ---------------- Staff (add / delete) ---------------- */
  const staffPage = (
    <>
      {noticeBox}
      <Panel
        icon={UserRound}
        title="Your team"
        text={`${fStaff.length} of ${staff.length} team members`}
        action={
          <span className="head-actions wrap">
            <SearchBox value={search} onChange={setSearch} placeholder="Search staff" />
            <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}><UserPlus size={17} /> Add staff</button>
          </span>
        }
      >
        <DataTable
          rows={fStaff}
          rowKey={(m) => m.staffId || m.email}
          empty={<Empty icon={UserRound} title="No staff yet" text="Add your first team member to get started." action={<button type="button" className="btn btn-primary btn-sm" onClick={openAdd}><UserPlus size={17} /> Add staff</button>} />}
          columns={[
            { key: "name", label: "Staff member", render: (m) => (<span className="who2"><i>{initialsOf(m.name)}</i><span><strong>{m.name}</strong><small>{m.email}</small></span></span>) },
            { key: "staffId", label: "Staff ID", render: (m) => m.staffId || "—" },
            { key: "phone", label: "Phone", render: (m) => m.phone || "—" },
            { key: "action", label: "", render: (m) => (<button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setStaffToRemove(m)}><Trash2 size={16} /> Remove</button>) },
          ]}
        />
      </Panel>
    </>
  );

  const txPage = (
    <Panel icon={ReceiptText} title="Transactions" text={`${fTx.length} of ${transactions.length} records`} action={<SearchBox value={search} onChange={setSearch} placeholder="Search transactions" />}>
      <DataTable
        rows={fTx}
        rowKey={(t) => t.id}
        empty={<Empty icon={Receipt} title="No transactions found" text="Try a different search." />}
        columns={[
          { key: "date", label: "Date", render: (t) => formatDate(t.date) },
          { key: "customerName", label: "Customer", render: (t) => t.customerName || "—" },
          { key: "type", label: "Type", render: (t) => <span className={`tag ${txMeta(t).isAdd ? "up" : "down"}`}>{txLabel(t.type)}</span> },
          { key: "amount", label: "Amount", render: (t) => `${txMeta(t).isAdd ? "+" : "-"}${t.amount} ${txMeta(t).unit}` },
          { key: "staffName", label: "By", render: (t) => t.staffName || "—" },
          { key: "branch", label: "Branch", render: (t) => t.branch || "—" },
          { key: "reason", label: "Reason", render: (t) => t.reason || "—" },
        ]}
      />
    </Panel>
  );

  const profilePage = (
    <ProfileView
      user={user}
      roleLabel="Cafe owner"
      stats={[
        { label: "Customers", value: formatNumber(customerRows.length) },
        { label: "Staff", value: formatNumber(staff.length) },
        { label: "Rewards collected", value: formatNumber(collectedTotal) },
      ]}
    />
  );

  const pages = { Dashboard: dashboard, Customers: customersPage, Staff: staffPage, Transactions: txPage, "My Profile": profilePage };
  const subtitles = {
    Dashboard: "Here is how your loyalty programme is doing.",
    Customers: "Everyone enrolled in your loyalty programme.",
    Staff: "Add or remove the people on your team.",
    Transactions: "A full record of loyalty activity.",
    "My Profile": "Your cafe owner account.",
  };

  return (
    <>
      <DashboardShell
        roleLabel="Cafe Owner"
        nav={navigation}
        active={activeTab}
        onNav={go}
        user={user}
        onLogout={handleLogout}
        title={activeTab}
        subtitle={subtitles[activeTab]}
        profileTab="My Profile"
        actions={
          <button type="button" className={`btn btn-outline btn-sm refresh ${refreshing ? "spinning" : ""}`} onClick={handleRefresh}>
            <RefreshCw size={16} /> <span>Refresh</span>
          </button>
        }
      >
        {pages[activeTab]}
      </DashboardShell>

      {/* Add staff — centred pop-up */}
      {addOpen && (
        <div className="modal-overlay" onMouseDown={() => setAddOpen(false)}>
          <form className="modal-card form-modal" role="dialog" aria-modal="true" aria-label="Add staff" onMouseDown={(e) => e.stopPropagation()} onSubmit={submitStaff} noValidate>
            <button type="button" className="modal-close" onClick={() => setAddOpen(false)} aria-label="Close"><X size={18} /></button>
            <div className="modal-ico"><UserPlus size={30} /></div>
            <h3>Add a staff member</h3>
            <p>They can login with their Staff ID and password.</p>

            <div className="form-stack">
              <div className="field">
                <label htmlFor="sf-name">Full name</label>
                <div className="input"><UserRound size={19} /><input id="sf-name" value={staffForm.name} onChange={field("name")} placeholder="Enter full name" autoFocus /></div>
              </div>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="sf-id">Staff ID</label>
                  <div className="input"><IdCard size={19} /><input id="sf-id" value={staffForm.staffId} onChange={field("staffId")} placeholder="e.g. ST002" /></div>
                </div>
                <div className="field">
                  <label htmlFor="sf-phone">Phone <span>(optional)</span></label>
                  <div className="input"><Phone size={19} /><input id="sf-phone" type="tel" value={staffForm.phone} onChange={field("phone")} placeholder="Phone number" /></div>
                </div>
              </div>
              <div className="field">
                <label htmlFor="sf-email">Email address</label>
                <div className="input"><Mail size={19} /><input id="sf-email" type="email" value={staffForm.email} onChange={field("email")} placeholder="staff@example.com" /></div>
              </div>
              <div className="field">
                <label htmlFor="sf-pw">Password</label>
                <div className="input">
                  <Lock size={19} />
                  <input id="sf-pw" type={showPw ? "text" : "password"} value={staffForm.password} onChange={field("password")} placeholder="At least 6 characters" />
                  <button type="button" className="eye" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"}>{showPw ? <EyeOff size={19} /> : <Eye size={19} />}</button>
                </div>
              </div>
            </div>

            {formError && <p className="alert alert-error" role="alert"><TriangleAlert size={18} /> {formError}</p>}

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setAddOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary"><UserPlus size={18} /> Add staff</button>
            </div>
          </form>
        </div>
      )}

      {/* Delete staff confirmation */}
      <ConfirmDialog
        open={Boolean(staffToRemove)}
        icon={Trash2}
        tone="danger"
        title="Remove this staff member?"
        text={staffToRemove ? `${staffToRemove.name} (${staffToRemove.staffId}) will no longer be able to login.` : ""}
        confirmLabel="Yes, remove"
        cancelLabel="Keep"
        onCancel={() => setStaffToRemove(null)}
        onConfirm={confirmRemove}
      />
    </>
  );
}

export default OwnerDashboard;
