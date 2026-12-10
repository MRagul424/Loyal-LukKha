import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity, BarChart3, Building2, CheckCircle, Coffee, Coins, Eye, EyeOff, Gift, IdCard, LayoutDashboard,
  Lock, Mail, MapPin, Phone, Plus, Receipt, ReceiptText, RefreshCw, ShieldCheck, SlidersHorizontal,
  Star, Store, Trash2, TriangleAlert, TrendingUp, Trophy, UserPlus, UserRound, Users, X,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import {
  addBranch, addStaffMember, adjustCustomerLoyalty, getBranches, getCustomerBranchCards,
  getLoyaltyRecords, getLoyaltyTransactions, getRegisteredCustomers, getRegisteredStaff,
  removeBranch, removeStaffMember, syncAllRewards, updateStaffBranch,
} from "../utils/loyaltyStore";
import { formatDate, formatNumber, initialsOf, txLabel, txMeta } from "../utils/format";
import DashboardShell from "../components/dashboard/DashboardShell";
import {
  DataTable, Donut, Empty, LiveBadge, Panel, ProfileView, SearchBox, Stat, TopList, TrendChart, TxRow, WelcomeBanner,
} from "../components/dashboard/ui";
import ConfirmDialog from "../components/ConfirmDialog";

const navigation = [
  { name: "Dashboard", short: "Home", icon: LayoutDashboard },
  { name: "Branches", short: "Branches", icon: Building2 },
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

const emptyStaff = { name: "", email: "", phone: "", staffId: "", branch: "", password: "" };
const emptyBranch = { name: "", city: "", address: "" };
const includes = (value, q) => String(value || "").toLowerCase().includes(q);

function OwnerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All Branches");
  const [refreshing, setRefreshing] = useState(false);

  const [branches, setBranches] = useState([]);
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

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [branchForm, setBranchForm] = useState(emptyBranch);
  const [branchError, setBranchError] = useState("");
  const [branchToRemove, setBranchToRemove] = useState(null);

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [adjustForm, setAdjustForm] = useState({ branch: "", type: "add-points", amount: "100", reason: "" });
  const [adjustError, setAdjustError] = useState("");

  const [notice, setNotice] = useState(null);

  const refreshData = useCallback(() => {
    setBranches(getBranches());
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

  const branchOptions = useMemo(() => ["All Branches", ...branches.map((b) => b.name)], [branches]);

  const scopedTransactions = useMemo(
    () => (branchFilter === "All Branches" ? transactions : transactions.filter((t) => t.branch === branchFilter)),
    [transactions, branchFilter]
  );

  const scopedRewards = useMemo(
    () => (branchFilter === "All Branches" ? rewards : rewards.filter((r) => r.branch === branchFilter)),
    [rewards, branchFilter]
  );

  const customerRows = useMemo(
    () =>
      customers.map((c) => {
        const key = String(c.email || "").trim().toLowerCase();
        const cards = getCustomerBranchCards(key);
        const activeCards = branchFilter === "All Branches" ? cards : cards.filter((b) => b.branch === branchFilter);
        const mineRewards = scopedRewards.filter((r) => String(r.email).toLowerCase() === key);
        return {
          ...c,
          branchCards: cards,
          points: activeCards.reduce((s, b) => s + (Number(b.points) || 0), 0),
          stamps: activeCards.reduce((s, b) => s + (Number(b.stamps) || 0), 0),
          ready: mineRewards.filter((r) => r.status === "Ready").length,
          collected: mineRewards.filter((r) => r.status === "Collected").length,
        };
      }),
    [customers, branchFilter, scopedRewards, loyaltyRecords] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const totalPoints = customerRows.reduce((s, c) => s + c.points, 0);
  const totalStamps = customerRows.reduce((s, c) => s + c.stamps, 0);
  const sumOf = (type) => scopedTransactions.filter((t) => t.type === type).reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const pointsIssued = sumOf("add-points");
  const stampsIssued = sumOf("add-stamps");
  const readyTotal = scopedRewards.filter((r) => r.status === "Ready").length;
  const collectedTotal = scopedRewards.filter((r) => r.status === "Collected").length;

  const breakdown = useMemo(
    () => transactionTypes.map((t) => ({ ...t, count: scopedTransactions.filter((x) => x.type === t.type).length })),
    [scopedTransactions]
  );
  const chartTotal = breakdown.reduce((s, b) => s + b.count, 0);
  const gradient = useMemo(() => {
    if (!chartTotal) return "conic-gradient(#E3EEF8 0% 100%)";
    let cur = 0;
    const segs = breakdown
      .filter((b) => b.count > 0)
      .map((b) => {
        const start = cur;
        cur += (b.count / chartTotal) * 100;
        return `${b.color} ${start}% ${cur}%`;
      });
    return `conic-gradient(${segs.join(", ")})`;
  }, [breakdown, chartTotal]);

  const branchSummary = useMemo(() => {
    const map = {};
    branches.forEach((b) => {
      map[b.name] = {
        ...b,
        transactions: 0,
        points: 0,
        stamps: 0,
        staffCount: 0,
        activeCustomers: 0,
        readyRewards: 0,
        collectedRewards: 0,
      };
    });

    staff.forEach((m) => {
      const bName = m.branch;
      if (!bName) return;
      if (!map[bName]) {
        map[bName] = { id: bName, name: bName, city: "", address: "", transactions: 0, points: 0, stamps: 0, staffCount: 0, activeCustomers: 0, readyRewards: 0, collectedRewards: 0 };
      }
      map[bName].staffCount += 1;
    });

    Object.values(loyaltyRecords).forEach((rec) => {
      Object.values(rec.branches || {}).forEach((bData) => {
        const bName = bData.branch;
        if (!bName) return;
        if (!map[bName]) {
          map[bName] = { id: bName, name: bName, city: "", address: "", transactions: 0, points: 0, stamps: 0, staffCount: 0, activeCustomers: 0, readyRewards: 0, collectedRewards: 0 };
        }
        map[bName].points += Number(bData.points) || 0;
        map[bName].stamps += Number(bData.stamps) || 0;
        if ((Number(bData.points) || 0) > 0 || (Number(bData.stamps) || 0) > 0) {
          map[bName].activeCustomers += 1;
        }
      });
    });

    rewards.forEach((r) => {
      const bName = r.branch;
      if (!bName || !map[bName]) return;
      if (r.status === "Ready") map[bName].readyRewards += 1;
      if (r.status === "Collected") map[bName].collectedRewards += 1;
    });

    transactions.forEach((t) => {
      const bName = t.branch;
      if (!bName) return;
      if (!map[bName]) {
        map[bName] = { id: bName, name: bName, city: "", address: "", transactions: 0, points: 0, stamps: 0, staffCount: 0, activeCustomers: 0, readyRewards: 0, collectedRewards: 0 };
      }
      map[bName].transactions += 1;
    });

    return Object.values(map).sort((a, b) => b.transactions - a.transactions || b.points - a.points);
  }, [branches, staff, loyaltyRecords, rewards, transactions]);

  const notifications = useMemo(
    () =>
      transactions.slice(0, 6).map((t) => {
        const m = txMeta(t);
        return {
          id: `ow-n-${t.id}`,
          title: `${t.branch || "Branch"} · ${txLabel(t.type)}`,
          text: `${t.customerName || "Customer"}: ${m.isAdd ? "+" : "-"}${t.amount} ${m.unit}`,
          time: t.date,
          tone: m.isAdd ? "sky" : "ok",
        };
      }),
    [transactions]
  );

  const q = search.trim().toLowerCase();
  const fCustomers = customerRows.filter((c) => !q || includes(c.name, q) || includes(c.email, q) || includes(c.phone, q));
  const fStaff = staff.filter((m) => {
    const branchMatch = branchFilter === "All Branches" || m.branch === branchFilter;
    const textMatch = !q || includes(m.name, q) || includes(m.email, q) || includes(m.staffId, q) || includes(m.branch, q);
    return branchMatch && textMatch;
  });
  const fTx = scopedTransactions.filter((t) => !q || [t.customerName, t.customerEmail, t.staffName, t.branch, txLabel(t.type)].some((v) => includes(v, q)));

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
    const defaultBranch = branchFilter !== "All Branches" ? branchFilter : branches[0]?.name || "";
    setStaffForm({ ...emptyStaff, branch: defaultBranch });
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
  const handleBranchReassign = (staffId, nextBranch) => {
    const res = updateStaffBranch({ staffId, branch: nextBranch });
    setNotice({ type: res.success ? "ok" : "error", message: res.message });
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

  const openAddBranch = () => {
    setBranchForm(emptyBranch);
    setBranchError("");
    setBranchModalOpen(true);
  };
  const submitBranch = (e) => {
    e.preventDefault();
    const res = addBranch(branchForm);
    if (!res.success) {
      setBranchError(res.message);
      return;
    }
    setBranchModalOpen(false);
    setNotice({ type: "ok", message: res.message });
    refreshData();
  };
  const confirmRemoveBranch = () => {
    const res = removeBranch(branchToRemove.name);
    setBranchToRemove(null);
    setNotice({ type: res.success ? "ok" : "error", message: res.message });
    refreshData();
  };

  const openAdjust = (customer) => {
    const defaultBranch = branchFilter !== "All Branches" ? branchFilter : branches[0]?.name || "";
    setAdjustTarget(customer);
    setAdjustForm({ branch: defaultBranch, type: "add-points", amount: "100", reason: "" });
    setAdjustError("");
    setAdjustOpen(true);
  };
  const submitAdjust = (e) => {
    e.preventDefault();
    if (!adjustTarget) return;
    const res = adjustCustomerLoyalty({
      email: adjustTarget.email,
      staffName: user?.name || "Cafe Owner",
      staffId: "OWNER",
      type: adjustForm.type,
      amount: adjustForm.amount,
      reason: adjustForm.reason || "Owner adjustment",
      branch: adjustForm.branch,
    });
    if (!res.success) {
      setAdjustError(res.message);
      return;
    }
    setAdjustOpen(false);
    setNotice({ type: "ok", message: res.message });
    refreshData();
  };

  const firstName = user?.name?.split(" ")[0] || "Owner";
  const maxBranch = Math.max(1, ...branchSummary.map((b) => b.transactions));
  const topCustomers = [...customerRows].filter((c) => c.points > 0).sort((a, b) => b.points - a.points).slice(0, 5);

  const BranchSelect = (
    <label className="select-pill">
      <MapPin size={16} />
      <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} aria-label="Filter by branch">
        {branchOptions.map((b) => (<option key={b}>{b}</option>))}
      </select>
    </label>
  );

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
        text={
          branchFilter === "All Branches"
            ? `Managing ${branches.length} cafe branches, ${staff.length} staff and ${customerRows.length} customers.`
            : `Viewing loyalty analytics and activity for ${branchFilter}.`
        }
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={() => go("Branches")}><Building2 size={18} /> Manage branches</button>
            <button type="button" className="btn btn-ghost" onClick={() => go("Staff")}><UserPlus size={18} /> Manage staff</button>
          </>
        }
      />

      <div className="stat-grid">
        <Stat icon={Building2} label="Active branches" value={formatNumber(branches.length)} tone="sky" />
        <Stat icon={Users} label="Customers" value={formatNumber(customerRows.length)} tone="navy" />
        <Stat icon={ShieldCheck} label="Staff members" value={formatNumber(fStaff.length)} hint={branchFilter === "All Branches" ? "all branches" : branchFilter} tone="purple" />
        <Stat icon={Star} label="Points balance" value={formatNumber(totalPoints)} hint={branchFilter === "All Branches" ? "all branches" : branchFilter} tone="deep" />
        <Stat icon={Coffee} label="Stamps balance" value={formatNumber(totalStamps)} hint={`${formatNumber(stampsIssued)} issued`} tone="sky" />
        <Stat icon={TrendingUp} label="Points issued" value={formatNumber(pointsIssued)} tone="navy" />
        <Stat icon={Gift} label="Rewards ready" value={formatNumber(readyTotal)} hint="awaiting branch redemption" tone="purple" />
        <Stat icon={CheckCircle} label="Rewards collected" value={formatNumber(collectedTotal)} tone="deep" />
      </div>

      <div className="grid-2">
        <Panel icon={BarChart3} title="Activity this week" text={branchFilter === "All Branches" ? "Additions and deductions across all branches." : `${branchFilter} activity, last 7 days.`}>
          <TrendChart transactions={scopedTransactions} />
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
        <Panel
          icon={Store}
          title="Branch-wise performance"
          text="Points, stamps, staff and rewards per branch."
          action={<button type="button" className="link-btn" onClick={() => go("Branches")}>Manage branches</button>}
        >
          {branchSummary.length ? (
            <ul className="bars">
              {branchSummary.map((b) => (
                <li key={b.name}>
                  <div className="bar-top">
                    <strong>{b.name}</strong>
                    <span>{b.transactions} txns · {b.staffCount} staff</span>
                  </div>
                  <div className="bar"><i style={{ width: `${(b.transactions / maxBranch) * 100}%` }} /></div>
                  <small>
                    {formatNumber(b.points)} pts · {formatNumber(b.stamps)} stamps · {b.readyRewards} ready · {b.collectedRewards} collected
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={BarChart3} title="No branch activity" text="Branch totals appear after the first update." />
          )}
        </Panel>

        <Panel icon={Trophy} title="Top customers" text={branchFilter === "All Branches" ? "Highest points across all branches." : `Highest points at ${branchFilter}.`}>
          <TopList rows={topCustomers} empty={<Empty icon={Trophy} title="No customer points yet" text="Top customers appear once points are awarded." />} />
        </Panel>
      </div>

      <Panel
        icon={Receipt}
        title="Recent transactions"
        action={<span className="head-actions"><LiveBadge /><button type="button" className="link-btn" onClick={() => go("Transactions")}>View all</button></span>}
      >
        {scopedTransactions.length ? (
          <ul className="tx-list">{scopedTransactions.slice(0, 6).map((t) => (<TxRow tx={t} key={t.id} showWho />))}</ul>
        ) : (
          <Empty icon={Receipt} title="No transactions yet" text="Staff updates will appear here." />
        )}
      </Panel>
    </>
  );

  /* ---------------- Branches ---------------- */
  const branchesPage = (
    <>
      {noticeBox}
      <Panel
        icon={Building2}
        title="Cafe branches"
        text={`${branches.length} active branches under Loyal LukKha`}
        action={
          <button type="button" className="btn btn-primary btn-sm" onClick={openAddBranch}>
            <Plus size={17} /> Add branch
          </button>
        }
      >
        <div className="branch-admin-grid">
          {branchSummary.map((b) => (
            <article className="branch-admin-card" key={b.name}>
              <div className="bac-head">
                <div>
                  <span className="branch-badge"><MapPin size={14} /> {b.city || "Branch"}</span>
                  <h4>{b.name}</h4>
                  {b.address && <small>{b.address}</small>}
                </div>
                {branches.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => setBranchToRemove(b)}
                    aria-label={`Remove ${b.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <div className="bac-stats">
                <div><small>Staff</small><b>{b.staffCount}</b></div>
                <div><small>Customers</small><b>{b.activeCustomers}</b></div>
                <div><small>Points</small><b>{formatNumber(b.points)}</b></div>
                <div><small>Stamps</small><b>{formatNumber(b.stamps)}</b></div>
                <div><small>Ready</small><b>{b.readyRewards}</b></div>
                <div><small>Redeemed</small><b>{b.collectedRewards}</b></div>
              </div>

              <div className="bac-foot">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setBranchFilter(b.name);
                    go("Staff");
                  }}
                >
                  View branch staff
                </button>
                <button
                  type="button"
                  className="btn btn-dark btn-sm"
                  onClick={() => {
                    setBranchFilter(b.name);
                    go("Customers");
                  }}
                >
                  View branch loyalty
                </button>
              </div>
            </article>
          ))}
        </div>
      </Panel>
    </>
  );

  /* ---------------- Customers ---------------- */
  const customersPage = (
    <>
      {noticeBox}
      <Panel
        icon={Users}
        title={branchFilter === "All Branches" ? "Customers · All Branches" : `Customers · ${branchFilter}`}
        text={`${fCustomers.length} of ${customerRows.length} customers`}
        action={
          <span className="head-actions wrap">
            {BranchSelect}
            <SearchBox value={search} onChange={setSearch} placeholder="Search customers" />
          </span>
        }
      >
        <DataTable
          rows={fCustomers}
          rowKey={(c) => c.email}
          empty={<Empty icon={Users} title="No customers found" text="Registered customers appear here." />}
          columns={[
            { key: "name", label: "Customer", render: (c) => (<span className="who2"><i>{initialsOf(c.name)}</i><span><strong>{c.name}</strong><small>{c.email}</small></span></span>) },
            {
              key: "branches",
              label: "Branch breakdown",
              render: (c) => {
                const active = c.branchCards.filter((b) => b.points > 0 || b.stamps > 0);
                if (!active.length) return <span className="muted">No visits yet</span>;
                return (
                  <div className="mini-branch-pills">
                    {active.map((b) => (
                      <span className="mini-bp" key={b.branch}>
                        {b.branch.replace(/\s*branch$/i, "")}: {formatNumber(b.points)} pts · {b.stamps} st
                      </span>
                    ))}
                  </div>
                );
              },
            },
            { key: "points", label: "Points", render: (c) => formatNumber(c.points) },
            { key: "stamps", label: "Stamps", render: (c) => formatNumber(c.stamps) },
            { key: "rewards", label: "Rewards", render: (c) => (c.ready ? <span className="status-pill ready"><i /> {c.ready} ready</span> : `${c.collected} collected`) },
            {
              key: "action",
              label: "",
              render: (c) => (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => openAdjust(c)}>
                  <SlidersHorizontal size={15} /> Adjust
                </button>
              ),
            },
          ]}
        />
      </Panel>
    </>
  );

  /* ---------------- Staff (add / assign branch / delete) ---------------- */
  const staffPage = (
    <>
      {noticeBox}
      <Panel
        icon={UserRound}
        title="Your team"
        text={`${fStaff.length} of ${staff.length} team members`}
        action={
          <span className="head-actions wrap">
            {BranchSelect}
            <SearchBox value={search} onChange={setSearch} placeholder="Search staff" />
            <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}><UserPlus size={17} /> Add staff</button>
          </span>
        }
      >
        <DataTable
          rows={fStaff}
          rowKey={(m) => m.staffId || m.email}
          empty={<Empty icon={UserRound} title="No staff found" text="Add a team member and assign them to a cafe branch." action={<button type="button" className="btn btn-primary btn-sm" onClick={openAdd}><UserPlus size={17} /> Add staff</button>} />}
          columns={[
            { key: "name", label: "Staff member", render: (m) => (<span className="who2"><i>{initialsOf(m.name)}</i><span><strong>{m.name}</strong><small>{m.email}</small></span></span>) },
            { key: "staffId", label: "Staff ID", render: (m) => m.staffId || "—" },
            {
              key: "branch",
              label: "Assigned branch",
              render: (m) => (
                <select
                  className="inline-branch-select"
                  value={m.branch || ""}
                  aria-label={`Assigned branch for ${m.name}`}
                  onChange={(e) => handleBranchReassign(m.staffId, e.target.value)}
                >
                  {!m.branch && <option value="">Select branch…</option>}
                  {branches.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
              ),
            },
            { key: "phone", label: "Phone", render: (m) => m.phone || "—" },
            { key: "action", label: "", render: (m) => (<button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setStaffToRemove(m)}><Trash2 size={16} /> Remove</button>) },
          ]}
        />
      </Panel>
    </>
  );

  const txPage = (
    <Panel
      icon={ReceiptText}
      title="Transactions"
      text={`${fTx.length} of ${transactions.length} records`}
      action={
        <span className="head-actions wrap">
          {BranchSelect}
          <SearchBox value={search} onChange={setSearch} placeholder="Search transactions" />
        </span>
      }
    >
      <DataTable
        rows={fTx}
        rowKey={(t) => t.id}
        empty={<Empty icon={Receipt} title="No transactions found" text="Try a different search or branch filter." />}
        columns={[
          { key: "date", label: "Date", render: (t) => formatDate(t.date) },
          { key: "customerName", label: "Customer", render: (t) => t.customerName || "—" },
          { key: "type", label: "Type", render: (t) => <span className={`tag ${txMeta(t).isAdd ? "up" : "down"}`}>{txLabel(t.type)}</span> },
          { key: "amount", label: "Amount", render: (t) => `${txMeta(t).isAdd ? "+" : "-"}${t.amount} ${txMeta(t).unit}` },
          { key: "staffName", label: "By", render: (t) => t.staffName || "—" },
          { key: "branch", label: "Branch", render: (t) => <span className="branch-badge">{t.branch || "—"}</span> },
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
        { label: "Branches", value: formatNumber(branches.length) },
        { label: "Staff", value: formatNumber(staff.length) },
        { label: "Customers", value: formatNumber(customerRows.length) },
      ]}
    />
  );

  const pages = {
    Dashboard: dashboard,
    Branches: branchesPage,
    Customers: customersPage,
    Staff: staffPage,
    Transactions: txPage,
    "My Profile": profilePage,
  };
  const subtitles = {
    Dashboard: "One cafe business, branch-wise loyalty insights across all locations.",
    Branches: "Create and monitor your Loyal LukKha cafe branches.",
    Customers: "Inspect branch-wise customer points, stamps and rewards.",
    Staff: "Create staff accounts and assign each member to a specific branch.",
    Transactions: "Full record of loyalty activity across branches.",
    "My Profile": "Your cafe owner account and business summary.",
  };

  return (
    <>
      <DashboardShell
        roleLabel="Cafe Owner"
        branchBadge={`${branches.length} Branches`}
        notifications={notifications}
        allowClearNotifications={true}
        nav={navigation}
        active={activeTab}
        onNav={go}
        user={user}
        onLogout={handleLogout}
        title={activeTab}
        subtitle={subtitles[activeTab]}
        profileTab="My Profile"
        actions={
          <span className="head-actions">
            {BranchSelect}
            <button type="button" className={`btn btn-outline btn-sm refresh ${refreshing ? "spinning" : ""}`} onClick={handleRefresh}>
              <RefreshCw size={16} /> <span>Refresh</span>
            </button>
          </span>
        }
      >
        {pages[activeTab]}
      </DashboardShell>

      {/* Add staff — centred pop-up with required branch selection */}
      {addOpen && (
        <div className="modal-overlay" onMouseDown={() => setAddOpen(false)}>
          <form className="modal-card form-modal" role="dialog" aria-modal="true" aria-label="Add staff" onMouseDown={(e) => e.stopPropagation()} onSubmit={submitStaff} noValidate>
            <button type="button" className="modal-close" onClick={() => setAddOpen(false)} aria-label="Close"><X size={18} /></button>
            <div className="modal-ico"><UserPlus size={30} /></div>
            <h3>Add a staff member</h3>
            <p>Assign them to a branch. They can login with their Staff ID and password.</p>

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
                  <label htmlFor="sf-branch">Assigned branch</label>
                  <div className="input">
                    <MapPin size={19} />
                    <select id="sf-branch" value={staffForm.branch} onChange={field("branch")}>
                      <option value="">Select branch…</option>
                      {branches.map((b) => (
                        <option key={b.id} value={b.name}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="sf-email">Email address</label>
                  <div className="input"><Mail size={19} /><input id="sf-email" type="email" value={staffForm.email} onChange={field("email")} placeholder="staff@example.com" /></div>
                </div>
                <div className="field">
                  <label htmlFor="sf-phone">Phone <span>(optional)</span></label>
                  <div className="input"><Phone size={19} /><input id="sf-phone" type="tel" value={staffForm.phone} onChange={field("phone")} placeholder="Phone number" /></div>
                </div>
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

      {/* Add branch modal */}
      {branchModalOpen && (
        <div className="modal-overlay" onMouseDown={() => setBranchModalOpen(false)}>
          <form className="modal-card form-modal" role="dialog" aria-modal="true" aria-label="Add branch" onMouseDown={(e) => e.stopPropagation()} onSubmit={submitBranch} noValidate>
            <button type="button" className="modal-close" onClick={() => setBranchModalOpen(false)} aria-label="Close"><X size={18} /></button>
            <div className="modal-ico"><Building2 size={30} /></div>
            <h3>Add a cafe branch</h3>
            <p>Each branch maintains separate customer points, stamps and rewards.</p>

            <div className="form-stack">
              <div className="field">
                <label htmlFor="br-name">Branch name</label>
                <div className="input"><Store size={19} /><input id="br-name" value={branchForm.name} onChange={(e) => { setBranchForm((p) => ({ ...p, name: e.target.value })); setBranchError(""); }} placeholder="e.g. Madurai Branch" autoFocus /></div>
              </div>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="br-city">City <span>(optional)</span></label>
                  <div className="input"><MapPin size={19} /><input id="br-city" value={branchForm.city} onChange={(e) => setBranchForm((p) => ({ ...p, city: e.target.value }))} placeholder="e.g. Madurai" /></div>
                </div>
                <div className="field">
                  <label htmlFor="br-addr">Area / Address <span>(optional)</span></label>
                  <div className="input"><input id="br-addr" value={branchForm.address} onChange={(e) => setBranchForm((p) => ({ ...p, address: e.target.value }))} placeholder="Street or locality" /></div>
                </div>
              </div>
            </div>

            {branchError && <p className="alert alert-error" role="alert"><TriangleAlert size={18} /> {branchError}</p>}

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setBranchModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary"><Plus size={18} /> Add branch</button>
            </div>
          </form>
        </div>
      )}

      {/* Adjust customer branch loyalty modal */}
      {adjustOpen && adjustTarget && (
        <div className="modal-overlay" onMouseDown={() => setAdjustOpen(false)}>
          <form className="modal-card form-modal" role="dialog" aria-modal="true" aria-label="Adjust customer loyalty" onMouseDown={(e) => e.stopPropagation()} onSubmit={submitAdjust} noValidate>
            <button type="button" className="modal-close" onClick={() => setAdjustOpen(false)} aria-label="Close"><X size={18} /></button>
            <div className="modal-ico"><Coins size={30} /></div>
            <h3>Adjust branch loyalty</h3>
            <p>Update points or stamps for {adjustTarget.name} at a specific branch.</p>

            <div className="form-stack">
              <div className="field">
                <label htmlFor="adj-branch">Branch</label>
                <div className="input">
                  <MapPin size={19} />
                  <select id="adj-branch" value={adjustForm.branch} onChange={(e) => { setAdjustForm((p) => ({ ...p, branch: e.target.value })); setAdjustError(""); }}>
                    {branches.map((b) => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="field">
                  <label htmlFor="adj-type">Action</label>
                  <div className="input">
                    <select id="adj-type" value={adjustForm.type} onChange={(e) => setAdjustForm((p) => ({ ...p, type: e.target.value }))}>
                      <option value="add-points">Add points</option>
                      <option value="deduct-points">Deduct points</option>
                      <option value="add-stamps">Add stamps</option>
                      <option value="deduct-stamps">Deduct stamps</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="adj-amt">Amount</label>
                  <div className="input"><input id="adj-amt" type="number" min="1" step="1" value={adjustForm.amount} onChange={(e) => { setAdjustForm((p) => ({ ...p, amount: e.target.value })); setAdjustError(""); }} /></div>
                </div>
              </div>
              <div className="field">
                <label htmlFor="adj-reason">Reason <span>(optional)</span></label>
                <div className="input"><input id="adj-reason" value={adjustForm.reason} onChange={(e) => setAdjustForm((p) => ({ ...p, reason: e.target.value }))} placeholder="e.g. Manual correction" /></div>
              </div>
            </div>

            {adjustError && <p className="alert alert-error" role="alert"><TriangleAlert size={18} /> {adjustError}</p>}

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setAdjustOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary"><CheckCircle size={18} /> Apply update</button>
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

      {/* Delete branch confirmation */}
      <ConfirmDialog
        open={Boolean(branchToRemove)}
        icon={Trash2}
        tone="danger"
        title="Remove this branch?"
        text={branchToRemove ? `${branchToRemove.name} will be removed from active branches.` : ""}
        confirmLabel="Yes, remove"
        cancelLabel="Keep"
        onCancel={() => setBranchToRemove(null)}
        onConfirm={confirmRemoveBranch}
      />
    </>
  );
}

export default OwnerDashboard;
