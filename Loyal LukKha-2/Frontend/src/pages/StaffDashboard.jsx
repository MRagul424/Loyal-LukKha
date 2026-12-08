import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRightLeft, BarChart3, CheckCircle, Coffee, Coins, History, LayoutDashboard, Plus,
  Receipt, Search, Sparkles, Star, TriangleAlert, Trophy, UserCheck, UserRound, Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  POINTS_PER_STAMP, POINTS_PER_VISIT, STAMPS_FOR_REWARD, addCustomerPoints, getCustomerLoyalty,
  getLoyaltyRecords, getLoyaltyTransactions, getRegisteredCustomers, syncAllRewards,
} from "../utils/loyaltyStore";
import { formatNumber, initialsOf } from "../utils/format";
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

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [customers, setCustomers] = useState([]);
  const [records, setRecords] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [points, setPoints] = useState(String(POINTS_PER_VISIT));
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  const refreshData = () => {
    setCustomers(getRegisteredCustomers());
    setRecords(getLoyaltyRecords());
    setTransactions(getLoyaltyTransactions());
    setRewards(syncAllRewards());
  };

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
  }, []);

  const rows = useMemo(
    () =>
      customers.map((c) => {
        const key = String(c.email || "").trim().toLowerCase();
        const l = records[key] || {};
        return {
          ...c,
          points: Number(l.points) || 0,
          stamps: Number(l.stamps) || 0,
          readyRewards: rewards.filter((r) => String(r.email).toLowerCase() === key && r.status === "Ready").length,
        };
      }),
    [customers, records, rewards]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((c) => [c.name, c.email, c.phone].some((v) => String(v || "").toLowerCase().includes(q)));
  }, [rows, searchTerm]);

  const totalPoints = Object.values(records).reduce((s, i) => s + Number(i.points || 0), 0);
  const totalStamps = Object.values(records).reduce((s, i) => s + Number(i.stamps || 0), 0);
  const today = new Date().toDateString();
  const todayCount = transactions.filter((t) => new Date(t.date).toDateString() === today).length;
  const topCustomers = [...rows].sort((a, b) => b.points - a.points).slice(0, 5);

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

  const handleGivePoints = (e) => {
    e.preventDefault();
    if (!selectedCustomer) return setNotice({ type: "error", message: "Please select a customer first." });
    if (!Number.isInteger(Number(points)) || Number(points) <= 0) return setNotice({ type: "error", message: "Please enter a positive whole number of points." });

    setLoading(true);
    const result = addCustomerPoints({
      email: selectedCustomer.email,
      staffName: user?.name || "Staff",
      staffId: user?.staffId || "",
      points,
      reason: reason.trim(),
      branch: user?.branch || "Main Branch",
    });
    setLoading(false);

    if (!result.success) return setNotice({ type: "error", message: result.message });
    const extra = result.newRewards > 0 ? " A reward is now unlocked for this customer." : "";
    setNotice({ type: "success", message: `${result.message}${extra}` });
    setPoints(String(POINTS_PER_VISIT));
    setReason("");
    refreshData();
  };

  const selectedLoyalty = selectedCustomer ? getCustomerLoyalty(selectedCustomer.email) : null;
  const selectedPoints = Number(selectedLoyalty?.points) || 0;
  const selectedProgress = Number.isFinite(Number(selectedLoyalty?.stampProgress)) ? Number(selectedLoyalty.stampProgress) : selectedPoints % POINTS_PER_STAMP;
  const selectedStamps = Number(selectedLoyalty?.stamps) || 0;
  const enteredPoints = Number.isInteger(Number(points)) && Number(points) > 0 ? Number(points) : 0;
  const previewStamps = Math.floor((selectedProgress + enteredPoints) / POINTS_PER_STAMP);
  const previewRemain = (selectedProgress + enteredPoints) % POINTS_PER_STAMP;
  const previewRewards = Math.floor((selectedStamps + previewStamps) / STAMPS_FOR_REWARD) - Math.floor(selectedStamps / STAMPS_FOR_REWARD);

  const manageBtn = (c) => (
    <button type="button" className="btn btn-dark btn-sm" onClick={() => openCustomer(c)}>
      Give points
    </button>
  );

  const customerColumns = [
    { key: "name", label: "Customer", render: (c) => (<span className="who2"><i>{initialsOf(c.name)}</i><span><strong>{c.name}</strong><small>{c.email}</small></span></span>) },
    { key: "phone", label: "Phone", render: (c) => c.phone || "—" },
    { key: "points", label: "Points", render: (c) => formatNumber(c.points) },
    { key: "stamps", label: "Stamps", render: (c) => formatNumber(c.stamps) },
    { key: "reward", label: "Reward", render: (c) => (c.readyRewards ? <span className="status-pill ready"><i /> {c.readyRewards} ready</span> : "—") },
    { key: "action", label: "", render: manageBtn },
  ];

  const noCustomers = (
    <Empty icon={Users} title={searchTerm ? "No matching customers" : "No customers yet"} text={searchTerm ? "Try a different name, email or phone number." : "Customers appear here after they register."} />
  );

  const dashboard = (
    <>
      <WelcomeBanner
        art="how"
        side="r"
        name={user?.name?.split(" ")[0] || "Staff"}
        text="Find a customer, give points for their visit, and stamps are added automatically."
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={() => go("Customer Management")}><Users size={18} /> Find a customer</button>
            <button type="button" className="btn btn-ghost" onClick={() => go("Transactions")}><History size={18} /> View transactions</button>
          </>
        }
      />

      <RulesStrip />

      <div className="stat-grid">
        <Stat icon={Users} label="Customers" value={formatNumber(rows.length)} tone="sky" />
        <Stat icon={Star} label="Total points" value={formatNumber(totalPoints)} tone="navy" />
        <Stat icon={Coffee} label="Total stamps" value={formatNumber(totalStamps)} tone="purple" />
        <Stat icon={Receipt} label="Today's updates" value={formatNumber(todayCount)} tone="deep" />
      </div>

      <div className="grid-2">
        <Panel icon={Search} title="Find a customer" text="Search, then give points for their visit.">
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
        <Panel icon={BarChart3} title="This week" text="Updates in the last 7 days.">
          <TrendChart transactions={transactions} />
        </Panel>
      </div>

      <div className="grid-2">
        <Panel icon={Trophy} title="Top customers" text="Highest points balances.">
          <TopList rows={topCustomers} empty={<Empty icon={Trophy} title="No customers yet" text="Top customers appear here once people register." />} />
        </Panel>
        <Panel
          icon={Receipt}
          title="Recent transactions"
          action={<span className="head-actions"><LiveBadge /><button type="button" className="link-btn" onClick={() => go("Transactions")}>View all</button></span>}
        >
          {transactions.length ? <ul className="tx-list">{transactions.slice(0, 5).map((t) => (<TxRow tx={t} key={t.id} showWho />))}</ul> : <Empty icon={Receipt} title="No transactions yet" text="Points you give will show up here." />}
        </Panel>
      </div>
    </>
  );

  const customerPage = (
    <Panel icon={Users} title="Customers" text={`${filtered.length} of ${rows.length} customers`} action={<SearchBox value={searchTerm} onChange={setSearchTerm} placeholder="Search customers" />}>
      <DataTable columns={customerColumns} rows={filtered} rowKey={(c) => c.email} empty={noCustomers} />
    </Panel>
  );

  const pointsPage = !selectedCustomer ? (
    <Panel>
      <Empty
        icon={UserCheck}
        title="Select a customer first"
        text="Choose a customer to see their balance and give points for a visit."
        action={<button type="button" className="btn btn-primary" onClick={() => go("Customer Management")}>Choose a customer</button>}
      />
    </Panel>
  ) : (
    <>
      <RulesStrip />
      <div className="grid-2 adjust">
        <Panel className="cust-card">
          <div className="profile-top">
            <span className="avatar xl">{initialsOf(selectedCustomer.name)}</span>
            <div>
              <h3>{selectedCustomer.name}</h3>
              <small className="muted">{selectedCustomer.email}</small>
            </div>
          </div>
          <div className="balance">
            <div><small>Available points</small><b>{formatNumber(selectedPoints)}</b></div>
            <div><small>Collected stamps</small><b>{formatNumber(selectedStamps)}</b></div>
          </div>
          <div className="stamp-meter">
            <div><span style={{ width: `${selectedProgress}%` }} /></div>
            <small>{selectedProgress} / {POINTS_PER_STAMP} points to the next stamp</small>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => go("Customer Management")}>
            <ArrowRightLeft size={16} /> Change customer
          </button>
        </Panel>

        <Panel icon={Coins} title="Give points" text="Stamps are added automatically for every 100 points.">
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
              <p className="alert alert-ok"><Sparkles size={18} /> This will unlock a reward for the customer.</p>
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

            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
              {loading ? "Saving…" : <><Plus size={18} /> Give points</>}
            </button>
          </form>
        </Panel>
      </div>
    </>
  );

  const transactionsPage = (
    <Panel icon={History} title="All transactions" text="Every update made by the team.">
      {transactions.length ? <ul className="tx-list">{transactions.map((t) => (<TxRow tx={t} key={t.id} showWho />))}</ul> : <Empty icon={Receipt} title="No transactions yet" text="Updates will appear here." />}
    </Panel>
  );

  const profilePage = (
    <ProfileView
      user={user}
      roleLabel="Staff member"
      stats={[
        { label: "Customers", value: formatNumber(rows.length) },
        { label: "Updates today", value: formatNumber(todayCount) },
        { label: "Total updates", value: formatNumber(transactions.length) },
      ]}
    />
  );

  const pages = { Dashboard: dashboard, "Customer Management": customerPage, "Give Points": pointsPage, Transactions: transactionsPage, "Staff Profile": profilePage };
  const subtitles = {
    Dashboard: "Your loyalty operations at a glance.",
    "Customer Management": "Search customers and give points.",
    "Give Points": "Add points. Stamps are calculated for you.",
    Transactions: "Every update made by the team.",
    "Staff Profile": "Your staff account details.",
  };

  return (
    <DashboardShell roleLabel="Staff" nav={navigation} active={activeTab} onNav={go} user={user} onLogout={handleLogout} title={activeTab} subtitle={subtitles[activeTab]} profileTab="Staff Profile">
      {pages[activeTab]}
    </DashboardShell>
  );
}

export default StaffDashboard;
