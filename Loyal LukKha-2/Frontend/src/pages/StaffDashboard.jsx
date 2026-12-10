import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRightLeft, BarChart3, CheckCircle, Coffee, Coins, Gift, History, LayoutDashboard, MapPin, Plus,
  QrCode, Receipt, Search, Sparkles, Star, TriangleAlert, Trophy, UserCheck, UserRound, Users,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import {
  POINTS_PER_STAMP, POINTS_PER_VISIT, REWARD_OPTIONS, STAMPS_FOR_REWARD, addCustomerPoints,
  chooseReward, collectReward, getCustomerBranchLoyalty, getLoyaltyTransactions,
  getRegisteredCustomers, resolveStaffBranch, syncAllRewards,
} from "../utils/loyaltyStore";
import { formatNumber, initialsOf, txLabel, txMeta } from "../utils/format";
import DashboardShell from "../components/dashboard/DashboardShell";
import {
  DataTable, Empty, LiveBadge, Panel, ProfileView, RulesStrip, SearchBox, Stat, TopList, TrendChart, TxRow, WelcomeBanner,
} from "../components/dashboard/ui";

const navigation = [
  { name: "Dashboard", short: "Home", icon: LayoutDashboard },
  { name: "Customer Management", short: "Customers", icon: Users },
  { name: "Give Points", short: "Points", icon: Coins },
  { name: "Transactions", short: "History", icon: History },
  { name: "Staff Profile", short: "Profile", icon: UserRound },
];

const quickPoints = [100, 200, 300, 500];

function StaffDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const assignedBranch = useMemo(() => resolveStaffBranch(user), [user]);
  const staffUser = useMemo(
    () => (user ? { ...user, branch: assignedBranch || user.branch || "" } : null),
    [user, assignedBranch]
  );

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [customerScope, setCustomerScope] = useState("all");
  const [qrEmailInput, setQrEmailInput] = useState("");
  const [customers, setCustomers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [points, setPoints] = useState(String(POINTS_PER_VISIT));
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  const refreshData = useCallback(() => {
    setCustomers(getRegisteredCustomers());
    if (!assignedBranch) {
      setTransactions([]);
      setRewards([]);
      return;
    }
    setTransactions(getLoyaltyTransactions(assignedBranch));
    setRewards(syncAllRewards(assignedBranch));
  }, [assignedBranch]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshData();
    const handle = () => refreshData();
    window.addEventListener("storage", handle);
    window.addEventListener("loyaltyUpdated", handle);
    return () => {
      window.removeEventListener("storage", handle);
      window.removeEventListener("loyaltyUpdated", handle);
    };
  }, [refreshData]);

  const rows = useMemo(
    () =>
      customers.map((c) => {
        const key = String(c.email || "").trim().toLowerCase();
        const l = assignedBranch ? getCustomerBranchLoyalty(key, assignedBranch) : { points: 0, stamps: 0, stampProgress: 0 };
        const hasActivity = transactions.some((t) => String(t.customerEmail || "").trim().toLowerCase() === key);
        return {
          ...c,
          points: Number(l.points) || 0,
          stamps: Number(l.stamps) || 0,
          stampProgress: Number(l.stampProgress) || 0,
          hasBranchActivity: hasActivity || Number(l.points) > 0 || Number(l.stamps) > 0,
          readyRewards: rewards.filter((r) => String(r.email).toLowerCase() === key && r.status === "Ready").length,
        };
      }),
    [customers, assignedBranch, rewards, transactions]
  );

  const scopedRows = useMemo(
    () => (customerScope === "branch" ? rows.filter((c) => c.hasBranchActivity) : rows),
    [rows, customerScope]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return scopedRows;
    return scopedRows.filter((c) => [c.name, c.email, c.phone].some((v) => String(v || "").toLowerCase().includes(q)));
  }, [scopedRows, searchTerm]);

  const totalPoints = rows.reduce((s, i) => s + Number(i.points || 0), 0);
  const totalStamps = rows.reduce((s, i) => s + Number(i.stamps || 0), 0);
  const branchCustomerCount = rows.filter((r) => r.hasBranchActivity).length;
  const today = new Date().toDateString();
  const todayCount = transactions.filter((t) => new Date(t.date).toDateString() === today).length;
  const topCustomers = [...rows].filter((r) => r.points > 0).sort((a, b) => b.points - a.points).slice(0, 5);

  const notifications = useMemo(
    () =>
      transactions.slice(0, 6).map((t) => {
        const m = txMeta(t);
        return {
          id: `st-n-${t.id}`,
          title: `${t.customerName || "Customer"} · ${txLabel(t.type)}`,
          text: `${m.isAdd ? "+" : "-"}${t.amount} ${m.unit} at ${t.branch}`,
          time: t.date,
          tone: m.isAdd ? "sky" : "ok",
        };
      }),
    [transactions]
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const go = (name) => {
    setActiveTab(name);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCustomer = (customer) => {
    setSelectedCustomer(customer);
    setPoints(String(POINTS_PER_VISIT));
    setReason("");
    setNotice(null);
    setActiveTab("Give Points");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleQrLookup = (e) => {
    e.preventDefault();
    const target = qrEmailInput.trim().toLowerCase();
    if (!target) return;
    const match = customers.find((c) => String(c.email || "").trim().toLowerCase() === target);
    if (!match) {
      setNotice({ type: "error", message: "No customer found with that scanned QR / email." });
      return;
    }
    setQrEmailInput("");
    openCustomer(match);
  };

  const handleGivePoints = (e) => {
    e.preventDefault();
    if (!assignedBranch) {
      return setNotice({ type: "error", message: "No branch is assigned to your staff account. Ask the owner to assign a branch." });
    }
    if (!selectedCustomer) return setNotice({ type: "error", message: "Please select a customer first." });
    if (!Number.isInteger(Number(points)) || Number(points) <= 0) return setNotice({ type: "error", message: "Please enter a positive whole number of points." });

    setLoading(true);
    const result = addCustomerPoints({
      email: selectedCustomer.email,
      staffName: user?.name || "Staff",
      staffId: user?.staffId || "",
      points,
      reason: reason.trim(),
      branch: assignedBranch,
    });
    setLoading(false);

    if (!result.success) return setNotice({ type: "error", message: result.message });
    const extra = result.newRewards > 0 ? ` A reward is now unlocked for ${assignedBranch}.` : "";
    setNotice({ type: "success", message: `${result.message}${extra}` });
    setPoints(String(POINTS_PER_VISIT));
    setReason("");
    refreshData();
  };

  const handleStaffChooseReward = (rewardId, choice) => {
    if (!selectedCustomer) return;
    const res = chooseReward({ email: selectedCustomer.email, rewardId, choice });
    setNotice({ type: res.success ? "success" : "error", message: res.message });
    refreshData();
  };

  const handleRedeemAtBranch = (rewardId) => {
    if (!assignedBranch || !selectedCustomer) return;
    const res = collectReward({
      email: selectedCustomer.email,
      rewardId,
      branch: assignedBranch,
      staffName: user?.name || "Staff",
      staffId: user?.staffId || "",
    });
    setNotice({ type: res.success ? "success" : "error", message: res.message });
    refreshData();
  };

  const selectedLoyalty =
    selectedCustomer && assignedBranch
      ? getCustomerBranchLoyalty(selectedCustomer.email, assignedBranch)
      : null;
  const selectedPoints = Number(selectedLoyalty?.points) || 0;
  const selectedProgress = Number.isFinite(Number(selectedLoyalty?.stampProgress))
    ? Number(selectedLoyalty.stampProgress)
    : selectedPoints % POINTS_PER_STAMP;
  const selectedStamps = Number(selectedLoyalty?.stamps) || 0;
  const selectedReadyRewards = useMemo(() => {
    if (!selectedCustomer || !assignedBranch) return [];
    const key = String(selectedCustomer.email || "").trim().toLowerCase();
    return rewards.filter((r) => String(r.email).toLowerCase() === key && r.status === "Ready");
  }, [selectedCustomer, assignedBranch, rewards]);

  const enteredPoints = Number.isInteger(Number(points)) && Number(points) > 0 ? Number(points) : 0;
  const previewStamps = Math.floor((selectedProgress + enteredPoints) / POINTS_PER_STAMP);
  const previewRemain = (selectedProgress + enteredPoints) % POINTS_PER_STAMP;
  const previewRewards = Math.floor((selectedStamps + previewStamps) / STAMPS_FOR_REWARD) - Math.floor(selectedStamps / STAMPS_FOR_REWARD);

  const manageBtn = (c) => (
    <button type="button" className="btn btn-dark btn-sm" onClick={() => openCustomer(c)} disabled={!assignedBranch}>
      Manage
    </button>
  );

  const customerColumns = [
    { key: "name", label: "Customer", render: (c) => (<span className="who2"><i>{initialsOf(c.name)}</i><span><strong>{c.name}</strong><small>{c.email}</small></span></span>) },
    { key: "phone", label: "Phone", render: (c) => c.phone || "—" },
    { key: "points", label: `${assignedBranch || "Branch"} Pts`, render: (c) => formatNumber(c.points) },
    { key: "stamps", label: `${assignedBranch || "Branch"} Stamps`, render: (c) => formatNumber(c.stamps) },
    { key: "reward", label: "Branch Reward", render: (c) => (c.readyRewards ? <span className="status-pill ready"><i /> {c.readyRewards} ready</span> : "—") },
    { key: "action", label: "", render: manageBtn },
  ];

  const noCustomers = (
    <Empty icon={Users} title={searchTerm ? "No matching customers" : "No customers yet"} text={searchTerm ? "Try a different name, email or phone number." : "Customers appear here after they register."} />
  );

  const missingBranchAlert = !assignedBranch && (
    <p className="alert alert-error" role="alert">
      <TriangleAlert size={18} /> No branch is assigned to your staff account. Please ask the cafe owner to assign you to a branch before managing customer loyalty.
    </p>
  );

  const dashboard = (
    <>
      {missingBranchAlert}

      <WelcomeBanner
        art="how"
        side="r"
        name={user?.name?.split(" ")[0] || "Staff"}
        text={
          assignedBranch
            ? `Managing loyalty operations exclusively for ${assignedBranch}.`
            : "Branch assignment required to manage loyalty balances."
        }
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={() => go("Customer Management")}><Users size={18} /> Find a customer</button>
            <button type="button" className="btn btn-ghost" onClick={() => go("Transactions")}><History size={18} /> Branch history</button>
          </>
        }
      />

      <RulesStrip />

      <div className="stat-grid">
        <Stat icon={Users} label="Branch customers" value={formatNumber(branchCustomerCount)} hint={assignedBranch || "Unassigned"} tone="sky" />
        <Stat icon={Star} label="Branch points" value={formatNumber(totalPoints)} hint={assignedBranch || "—"} tone="navy" />
        <Stat icon={Coffee} label="Branch stamps" value={formatNumber(totalStamps)} hint={assignedBranch || "—"} tone="purple" />
        <Stat icon={Receipt} label="Today's updates" value={formatNumber(todayCount)} hint={assignedBranch || "—"} tone="deep" />
      </div>

      <div className="grid-2">
        <Panel icon={Search} title="Quick customer & QR lookup" text={assignedBranch ? `Showing ${assignedBranch} balances only.` : "Branch assignment required."}>
          <form className="qr-lookup-form" onSubmit={handleQrLookup}>
            <div className="input">
              <QrCode size={18} />
              <input
                type="email"
                value={qrEmailInput}
                onChange={(e) => setQrEmailInput(e.target.value)}
                placeholder="Scan QR / enter customer email"
                aria-label="Scan QR or enter customer email"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={!assignedBranch}>Open</button>
          </form>

          <SearchBox value={searchTerm} onChange={setSearchTerm} placeholder="Search name, email or phone" />
          {filtered.length ? (
            <ul className="mini-list">
              {filtered.slice(0, 5).map((c) => (
                <li key={c.email}>
                  <span className="who2"><i>{initialsOf(c.name)}</i><span><strong>{c.name}</strong><small>{formatNumber(c.points)} pts · {formatNumber(c.stamps)} stamps</small></span></span>
                  {manageBtn(c)}
                </li>
              ))}
            </ul>
          ) : (
            noCustomers
          )}
        </Panel>

        <Panel icon={BarChart3} title="This week" text={assignedBranch ? `${assignedBranch} updates in the last 7 days.` : "Last 7 days."}>
          <TrendChart transactions={transactions} />
        </Panel>
      </div>

      <div className="grid-2">
        <Panel icon={Trophy} title="Top branch customers" text={assignedBranch ? `Highest points at ${assignedBranch}.` : "Top customers."}>
          <TopList rows={topCustomers} empty={<Empty icon={Trophy} title="No branch activity yet" text="Top customers at this branch appear after their first visit." />} />
        </Panel>
        <Panel
          icon={Receipt}
          title="Recent branch transactions"
          action={<span className="head-actions"><LiveBadge /><button type="button" className="link-btn" onClick={() => go("Transactions")}>View all</button></span>}
        >
          {transactions.length ? <ul className="tx-list">{transactions.slice(0, 5).map((t) => (<TxRow tx={t} key={t.id} showWho />))}</ul> : <Empty icon={Receipt} title="No transactions yet" text="Points and rewards processed at this branch will show up here." />}
        </Panel>
      </div>
    </>
  );

  const customerPage = (
    <>
      {missingBranchAlert}
      <Panel
        icon={Users}
        title={assignedBranch ? `Customers · ${assignedBranch}` : "Customers"}
        text={`${filtered.length} of ${scopedRows.length} customers (showing ${assignedBranch || "branch"} loyalty only)`}
        action={
          <span className="head-actions wrap">
            <div className="scope-pills" role="group" aria-label="Customer filter">
              <button type="button" className={`filter-chip ${customerScope === "all" ? "on" : ""}`} onClick={() => setCustomerScope("all")}>
                All registered
              </button>
              <button type="button" className={`filter-chip ${customerScope === "branch" ? "on" : ""}`} onClick={() => setCustomerScope("branch")}>
                Active in branch ({branchCustomerCount})
              </button>
            </div>
            <SearchBox value={searchTerm} onChange={setSearchTerm} placeholder="Search customers" />
          </span>
        }
      >
        <DataTable columns={customerColumns} rows={filtered} rowKey={(c) => c.email} empty={noCustomers} />
      </Panel>
    </>
  );

  const pointsPage = !selectedCustomer ? (
    <Panel>
      {missingBranchAlert}
      <Empty
        icon={UserCheck}
        title="Select a customer first"
        text={`Choose a customer or scan their QR code to manage points and rewards at ${assignedBranch || "your branch"}.`}
        action={<button type="button" className="btn btn-primary" onClick={() => go("Customer Management")}>Choose a customer</button>}
      />
    </Panel>
  ) : (
    <>
      {missingBranchAlert}
      <RulesStrip />
      <div className="grid-2 adjust">
        <div className="stack">
          <Panel className="cust-card">
            <div className="profile-top">
              <span className="avatar xl">{initialsOf(selectedCustomer.name)}</span>
              <div>
                <span className="branch-badge" style={{ marginBottom: 6 }}><MapPin size={13} /> {assignedBranch || "Unassigned"}</span>
                <h3>{selectedCustomer.name}</h3>
                <small className="muted">{selectedCustomer.email}</small>
              </div>
            </div>
            <div className="balance">
              <div><small>{assignedBranch || "Branch"} points</small><b>{formatNumber(selectedPoints)}</b></div>
              <div><small>{assignedBranch || "Branch"} stamps</small><b>{formatNumber(selectedStamps)}</b></div>
            </div>
            <div className="stamp-meter">
              <div><span style={{ width: `${selectedProgress}%` }} /></div>
              <small>{selectedProgress} / {POINTS_PER_STAMP} points to the next stamp at {assignedBranch}</small>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => go("Customer Management")}>
              <ArrowRightLeft size={16} /> Change customer
            </button>
          </Panel>

          <Panel icon={Gift} title={`Rewards at ${assignedBranch || "this branch"}`} text="Only rewards earned at this branch can be redeemed here.">
            {selectedReadyRewards.length ? (
              <div className="staff-reward-list">
                {selectedReadyRewards.map((r) => (
                  <div className="staff-reward-item" key={r.id}>
                    <div className="sri-head">
                      <span className="status-pill ready"><i /> Ready at {r.branch}</span>
                      <small>{STAMPS_FOR_REWARD} stamps required</small>
                    </div>
                    <div className="sri-choices">
                      {REWARD_OPTIONS.map((opt) => (
                        <button
                          type="button"
                          key={opt.id}
                          className={`filter-chip ${r.choice === opt.id ? "on" : ""}`}
                          onClick={() => handleStaffChooseReward(r.id, opt.id)}
                        >
                          {opt.title}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={!r.choice}
                      onClick={() => handleRedeemAtBranch(r.id)}
                    >
                      <Gift size={16} /> Redeem at {assignedBranch}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <Empty icon={Gift} title="No ready rewards at this branch" text={`This customer needs ${STAMPS_FOR_REWARD} stamps at ${assignedBranch || "this branch"} to unlock a reward here.`} />
            )}
          </Panel>
        </div>

        <Panel icon={Coins} title={`Give points · ${assignedBranch || "Branch"}`} text="Stamps are added automatically for every 100 points at this branch.">
          <form className="adjust-form" onSubmit={handleGivePoints}>
            <div className="field">
              <label htmlFor="give-points">Points for this visit</label>
              <div className="input">
                <Coins size={19} />
                <input id="give-points" type="number" min="1" step="1" inputMode="numeric" value={points} onChange={(e) => setPoints(e.target.value)} />
              </div>
              <div className="quick">
                {quickPoints.map((q) => (
                  <button type="button" key={q} className={Number(points) === q ? "on" : ""} onClick={() => setPoints(String(q))}>
                    +{q}{q === POINTS_PER_VISIT ? " · 1 visit" : ""}
                  </button>
                ))}
              </div>
            </div>

            <div className="calc" aria-live="polite">
              <div><small>Points</small><b>+{formatNumber(enteredPoints)}</b></div>
              <div><small>Stamps (auto)</small><b>+{previewStamps}</b></div>
              <div><small>To next stamp</small><b>{POINTS_PER_STAMP - previewRemain}</b></div>
            </div>
            {previewRewards > 0 && (
              <p className="alert alert-ok"><Sparkles size={18} /> This will unlock a reward at {assignedBranch} for the customer.</p>
            )}

            <div className="field">
              <label htmlFor="give-reason">Purchase reference <span>(optional)</span></label>
              <div className="input"><input id="give-reason" placeholder="e.g. Purchase bill #1024" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
            </div>

            {notice && (
              <p className={`alert ${notice.type === "error" ? "alert-error" : "alert-ok"}`} role="status">
                {notice.type === "error" ? <TriangleAlert size={18} /> : <CheckCircle size={18} />} {notice.message}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading || !assignedBranch}>
              {loading ? "Saving…" : <><Plus size={18} /> Give points at {assignedBranch || "branch"}</>}
            </button>
          </form>
        </Panel>
      </div>
    </>
  );

  const transactionsPage = (
    <Panel icon={History} title={assignedBranch ? `Transactions · ${assignedBranch}` : "Transactions"} text={`Showing transactions recorded at ${assignedBranch || "your assigned branch"}.`}>
      {transactions.length ? <ul className="tx-list">{transactions.map((t) => (<TxRow tx={t} key={t.id} showWho />))}</ul> : <Empty icon={Receipt} title="No transactions yet" text="Updates at this branch will appear here." />}
    </Panel>
  );

  const profilePage = (
    <ProfileView
      user={staffUser}
      roleLabel="Staff member"
      stats={[
        { label: "Branch customers", value: formatNumber(branchCustomerCount) },
        { label: "Updates today", value: formatNumber(todayCount) },
        { label: "Branch updates", value: formatNumber(transactions.length) },
      ]}
    />
  );

  const pages = { Dashboard: dashboard, "Customer Management": customerPage, "Give Points": pointsPage, Transactions: transactionsPage, "Staff Profile": profilePage };
  const subtitles = {
    Dashboard: assignedBranch ? `Operating ${assignedBranch} loyalty desk.` : "Your loyalty operations at a glance.",
    "Customer Management": assignedBranch ? `Customers and balances for ${assignedBranch}.` : "Search customers.",
    "Give Points": assignedBranch ? `Award points and redeem rewards at ${assignedBranch}.` : "Add points.",
    Transactions: assignedBranch ? `Every loyalty update at ${assignedBranch}.` : "Branch transactions.",
    "Staff Profile": "Your staff account and assigned branch details.",
  };

  return (
    <DashboardShell
      roleLabel="Staff"
      branchBadge={assignedBranch || "Unassigned branch"}
      notifications={notifications}
      allowClearNotifications={true}
      nav={navigation}
      active={activeTab}
      onNav={go}
      user={staffUser}
      onLogout={handleLogout}
      title={activeTab}
      subtitle={subtitles[activeTab]}
      profileTab="Staff Profile"
    >
      {pages[activeTab]}
    </DashboardShell>
  );
}

export default StaffDashboard;
