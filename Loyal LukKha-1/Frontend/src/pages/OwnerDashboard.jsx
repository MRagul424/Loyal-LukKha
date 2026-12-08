
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserRound,
  ReceiptText,
  LogOut,
  Menu,
  X,
  Search,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  Award,
  Coins,
  Stamp,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Store,
  CalendarDays,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  ChartNoAxesCombined,
  CircleDollarSign,
  ArrowRight,
  Clock3,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

import {
  getRegisteredCustomers,
  getRegisteredStaff,
  getLoyaltyRecords,
  getLoyaltyTransactions,
} from "../utils/loyaltyStore";

import "../styles/ownerDashboard.css";

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN").format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getTransactionLabel = (type) => {
  const labels = {
    "add-points": "Points Added",
    "deduct-points": "Points Deducted",
    "add-stamps": "Stamps Added",
    "deduct-stamps": "Stamps Deducted",
  };

  return labels[type] || "Adjustment";
};

const transactionTypes = [
  {
    type: "add-points",
    label: "Points added",
    color: "#1686d9",
  },
  {
    type: "deduct-points",
    label: "Points deducted",
    color: "#ef9a37",
  },
  {
    type: "add-stamps",
    label: "Stamps added",
    color: "#17a77b",
  },
  {
    type: "deduct-stamps",
    label: "Stamps deducted",
    color: "#9270dc",
  },
];

function OwnerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const [customers, setCustomers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loyaltyRecords, setLoyaltyRecords] = useState({});
  const [transactions, setTransactions] = useState([]);

  const refreshData = useCallback(() => {
    setCustomers(getRegisteredCustomers());
    setStaff(getRegisteredStaff());
    setLoyaltyRecords(getLoyaltyRecords());
    setTransactions(getLoyaltyTransactions());
  }, []);

  useEffect(() => {
    refreshData();

    const handleUpdate = () => refreshData();

    window.addEventListener("loyaltyUpdated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("loyaltyUpdated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [refreshData, refreshKey]);

  const handleRefresh = () => {
    setRefreshing(true);
    refreshData();
    setRefreshKey((value) => value + 1);

    window.setTimeout(() => {
      setRefreshing(false);
    }, 500);
  };

  const customerRows = useMemo(
    () =>
      customers.map((customer) => {
        const email = String(customer.email || "")
          .trim()
          .toLowerCase();

        const loyalty = loyaltyRecords[email] || {};

        return {
          ...customer,
          points: Number(loyalty.points) || 0,
          stamps: Number(loyalty.stamps) || 0,
        };
      }),
    [customers, loyaltyRecords]
  );

  const totalPoints = customerRows.reduce(
    (sum, customer) => sum + customer.points,
    0
  );

  const totalStamps = customerRows.reduce(
    (sum, customer) => sum + customer.stamps,
    0
  );

  const pointsIssued = transactions
    .filter((item) => item.type === "add-points")
    .reduce(
      (sum, item) => sum + (Number(item.amount) || 0),
      0
    );

  const stampsIssued = transactions
    .filter((item) => item.type === "add-stamps")
    .reduce(
      (sum, item) => sum + (Number(item.amount) || 0),
      0
    );

  const transactionBreakdown = useMemo(() => {
    return transactionTypes.map((item) => ({
      ...item,
      count: transactions.filter(
        (transaction) => transaction.type === item.type
      ).length,
    }));
  }, [transactions]);

  const totalChartTransactions = transactionBreakdown.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const pieGradient = useMemo(() => {
    if (!totalChartTransactions) {
      return "conic-gradient(#e8eef5 0% 100%)";
    }

    let currentPercentage = 0;

    const segments = transactionBreakdown
      .filter((item) => item.count > 0)
      .map((item) => {
        const start = currentPercentage;
        currentPercentage +=
          (item.count / totalChartTransactions) * 100;

        return `${item.color} ${start}% ${currentPercentage}%`;
      });

    return `conic-gradient(${segments.join(", ")})`;
  }, [transactionBreakdown, totalChartTransactions]);

  const branchSummary = useMemo(() => {
    const summary = {};

    transactions.forEach((transaction) => {
      const branch = transaction.branch || "Main Branch";

      if (!summary[branch]) {
        summary[branch] = {
          name: branch,
          transactions: 0,
          points: 0,
          stamps: 0,
        };
      }

      summary[branch].transactions += 1;

      if (transaction.type?.includes("points")) {
        summary[branch].points += Number(transaction.amount) || 0;
      }

      if (transaction.type?.includes("stamps")) {
        summary[branch].stamps += Number(transaction.amount) || 0;
      }
    });

    return Object.values(summary).sort(
      (a, b) => b.transactions - a.transactions
    );
  }, [transactions]);

  const filteredCustomers = customerRows.filter((customer) => {
    const query = search.toLowerCase();

    return (
      String(customer.name || "").toLowerCase().includes(query) ||
      String(customer.email || "").toLowerCase().includes(query) ||
      String(customer.phone || "").toLowerCase().includes(query)
    );
  });

  const filteredStaff = staff.filter((member) => {
    const query = search.toLowerCase();

    return (
      String(member.name || "").toLowerCase().includes(query) ||
      String(member.email || "").toLowerCase().includes(query) ||
      String(member.staffId || "").toLowerCase().includes(query)
    );
  });

  const filteredTransactions = transactions.filter((transaction) => {
    const query = search.toLowerCase();

    return (
      String(transaction.customerName || "").toLowerCase().includes(query) ||
      String(transaction.customerEmail || "").toLowerCase().includes(query) ||
      String(transaction.staffName || "").toLowerCase().includes(query) ||
      String(transaction.branch || "").toLowerCase().includes(query) ||
      getTransactionLabel(transaction.type).toLowerCase().includes(query)
    );
  });

  const recentTransactions = transactions.slice(0, 6);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearch("");
    setSidebarOpen(false);
    setProfileOpen(false);
  };

  const navigation = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Customers", icon: Users },
    { label: "Staff", icon: UserRound },
    { label: "Transactions", icon: ReceiptText },
  ];

  const firstName = user?.name?.split(" ")[0] || "Owner";

  const renderOverview = () => (
    <>
      {/* WELCOME BANNER */}
      <section className="owner-welcome-banner">
        <div className="owner-welcome-content">
          <div className="owner-welcome-tag">
            <Sparkles size={14} />
            OWNER WORKSPACE
          </div>

          <h1>
            Welcome back, {firstName} <span>👋</span>
          </h1>

          <p>
            Your loyalty programme at a glance. Here's what's
            happening with your business today.
          </p>

          <div className="owner-welcome-details">
            <span>
              <CheckCircle2 size={15} />
              Your dashboard is up to date
            </span>
          </div>
        </div>

        <div className="owner-welcome-art" aria-hidden="true">
          <div className="owner-art-circle owner-art-circle-one" />
          <div className="owner-art-circle owner-art-circle-two" />
          <div className="owner-art-card">
            <Award size={36} />
            <span>LOYALTY</span>
            <strong>REWARDS</strong>
            <div className="owner-art-stars">✦ ✦ ✦</div>
          </div>
        </div>

        <button
          className="owner-refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            className={refreshing ? "owner-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh data"}
        </button>
      </section>

      {/* STATISTICS */}
      <div className="owner-stats-grid">
        <div className="owner-stat-card stat-blue">
          <div className="owner-stat-top">
            <span className="owner-stat-icon blue">
              <Users size={21} />
            </span>
            <span className="owner-stat-badge">Customers</span>
          </div>

          <h2>{formatNumber(customers.length)}</h2>
          <p>Total customers</p>

          <div className="owner-stat-foot">
            <TrendingUp size={14} />
            Registered accounts
          </div>
        </div>

        <div className="owner-stat-card stat-purple">
          <div className="owner-stat-top">
            <span className="owner-stat-icon purple">
              <UserRound size={21} />
            </span>
            <span className="owner-stat-badge">Team</span>
          </div>

          <h2>{formatNumber(staff.length)}</h2>
          <p>Total staff members</p>

          <div className="owner-stat-foot purple-foot">
            <ShieldCheck size={14} />
            Registered accounts
          </div>
        </div>

        <div className="owner-stat-card stat-orange">
          <div className="owner-stat-top">
            <span className="owner-stat-icon orange">
              <Coins size={21} />
            </span>
            <span className="owner-stat-badge">Points</span>
          </div>

          <h2>{formatNumber(totalPoints)}</h2>
          <p>Customer points balance</p>

          <div className="owner-stat-foot orange-foot">
            <TrendingUp size={14} />
            {formatNumber(pointsIssued)} points added
          </div>
        </div>

        <div className="owner-stat-card stat-green">
          <div className="owner-stat-top">
            <span className="owner-stat-icon green">
              <Stamp size={21} />
            </span>
            <span className="owner-stat-badge">Stamps</span>
          </div>

          <h2>{formatNumber(totalStamps)}</h2>
          <p>Customer stamps balance</p>

          <div className="owner-stat-foot green-foot">
            <TrendingUp size={14} />
            {formatNumber(stampsIssued)} stamps added
          </div>
        </div>
      </div>

      {/* ANALYTICS AND RECENT ACTIVITY */}
      <div className="owner-overview-grid">
        <section className="owner-panel owner-activity-panel">
          <div className="owner-panel-heading">
            <div>
              <span className="owner-section-kicker">
                LIVE ACTIVITY
              </span>
              <h3>Recent transactions</h3>
              <p className="owner-panel-subtitle">
                Latest loyalty activity across your business
              </p>
            </div>

            <button
              className="owner-text-btn"
              onClick={() => changeTab("Transactions")}
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          {recentTransactions.length ? (
            <div className="owner-transaction-list">
              {recentTransactions.map((transaction) => {
                const isAddition =
                  transaction.type?.startsWith("add-");

                const unit = transaction.type?.includes("points")
                  ? "points"
                  : "stamps";

                return (
                  <div
                    className="owner-transaction-row"
                    key={transaction.id}
                  >
                    <div
                      className={`owner-transaction-icon ${
                        isAddition ? "positive" : "negative"
                      }`}
                    >
                      {isAddition ? (
                        <ArrowUpRight size={18} />
                      ) : (
                        <ArrowDownRight size={18} />
                      )}
                    </div>

                    <div className="owner-transaction-main">
                      <strong>
                        {transaction.customerName || "Customer"}
                      </strong>
                      <span>
                        {getTransactionLabel(transaction.type)}
                      </span>
                      <small>
                        {transaction.staffName || "Staff"} ·{" "}
                        {transaction.branch || "Main Branch"}
                      </small>
                    </div>

                    <div className="owner-transaction-right">
                      <strong
                        className={
                          isAddition
                            ? "amount-positive"
                            : "amount-negative"
                        }
                      >
                        {isAddition ? "+" : "-"}
                        {formatNumber(transaction.amount)}
                      </strong>
                      <small>{unit}</small>
                      <small>{formatDate(transaction.date)}</small>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="owner-empty-state">
              <Activity size={30} />
              <strong>No transactions yet</strong>
              <span>
                Staff loyalty adjustments will appear here.
              </span>
            </div>
          )}
        </section>

        {/* QUICK OVERVIEW */}
        <section className="owner-panel owner-quick-panel">
          <div className="owner-panel-heading">
            <div>
              <span className="owner-section-kicker">
                YOUR BUSINESS
              </span>
              <h3>Quick overview</h3>
            </div>

            <span className="owner-panel-heading-icon">
              <Store size={20} />
            </span>
          </div>

          <div className="owner-quick-item">
            <div className="owner-quick-icon blue">
              <Users size={18} />
            </div>
            <div>
              <strong>Customer base</strong>
              <span>Registered customer accounts</span>
            </div>
            <b>{formatNumber(customers.length)}</b>
          </div>

          <div className="owner-quick-item">
            <div className="owner-quick-icon purple">
              <UserRound size={18} />
            </div>
            <div>
              <strong>Team members</strong>
              <span>Registered staff accounts</span>
            </div>
            <b>{formatNumber(staff.length)}</b>
          </div>

          <div className="owner-quick-item">
            <div className="owner-quick-icon orange">
              <ReceiptText size={18} />
            </div>
            <div>
              <strong>Transactions</strong>
              <span>Total recorded adjustments</span>
            </div>
            <b>{formatNumber(transactions.length)}</b>
          </div>

          <div className="owner-quick-item">
            <div className="owner-quick-icon green">
              <Store size={18} />
            </div>
            <div>
              <strong>Active branches</strong>
              <span>Branches in transaction records</span>
            </div>
            <b>{formatNumber(branchSummary.length)}</b>
          </div>
        </section>
      </div>

      {/* PIE CHART */}
      <section className="owner-panel owner-chart-panel">
        <div className="owner-panel-heading">
          <div>
            <span className="owner-section-kicker">
              PERFORMANCE INSIGHTS
            </span>
            <h3>Loyalty activity breakdown</h3>
            <p className="owner-panel-subtitle">
              Distribution of recorded points and stamps adjustments
            </p>
          </div>

          <span className="owner-panel-heading-icon">
            <ChartNoAxesCombined size={21} />
          </span>
        </div>

        <div className="owner-chart-layout">
          <div className="owner-pie-chart-area">
            <div
              className={`owner-pie-chart ${
                totalChartTransactions ? "" : "is-empty"
              }`}
              style={{ background: pieGradient }}
              role="img"
              aria-label={`Transaction type distribution across ${totalChartTransactions} recorded transactions`}
            >
              <div className="owner-pie-center">
                <span>Total activity</span>
                <strong>{formatNumber(totalChartTransactions)}</strong>
                <small>Transactions</small>
              </div>
            </div>
          </div>

          <div className="owner-chart-legend">
            {transactionBreakdown.map((item) => {
              const percentage = totalChartTransactions
                ? Math.round(
                    (item.count / totalChartTransactions) * 100
                  )
                : 0;

              return (
                <div className="owner-legend-item" key={item.type}>
                  <span
                    className="owner-legend-dot"
                    style={{ background: item.color }}
                  />

                  <div className="owner-legend-info">
                    <strong>{item.label}</strong>
                    <span>
                      {formatNumber(item.count)} transactions
                    </span>
                  </div>

                  <b>{percentage}%</b>
                </div>
              );
            })}
          </div>
        </div>

        {!totalChartTransactions && (
          <p className="owner-chart-empty-note">
            Your chart will display activity once staff record
            loyalty transactions.
          </p>
        )}
      </section>

      {/* BRANCH ACTIVITY */}
      <section className="owner-panel owner-branch-panel">
        <div className="owner-panel-heading">
          <div>
            <span className="owner-section-kicker">
              BRANCH INSIGHTS
            </span>
            <h3>Branch activity</h3>
            <p className="owner-panel-subtitle">
              Activity grouped by branch from recorded transactions
            </p>
          </div>
        </div>

        {branchSummary.length ? (
          <div className="owner-branch-grid">
            {branchSummary.map((branch) => (
              <div
                className="owner-branch-card"
                key={branch.name}
              >
                <div className="owner-branch-card-icon">
                  <Store size={20} />
                </div>

                <strong>{branch.name}</strong>

                <span>
                  {formatNumber(branch.transactions)} transactions
                </span>

                <div className="owner-branch-metrics">
                  <span>
                    {formatNumber(branch.points)} points adjusted
                  </span>
                  <span>
                    {formatNumber(branch.stamps)} stamps adjusted
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="owner-empty-state compact">
            <Store size={27} />
            <strong>No branch activity recorded</strong>
            <span>
              Branch summaries appear when staff record transactions.
            </span>
          </div>
        )}
      </section>
    </>
  );

  const renderCustomers = () => (
    <section className="owner-panel owner-table-panel">
      <div className="owner-panel-heading">
        <div>
          <span className="owner-section-kicker">
            CUSTOMER DIRECTORY
          </span>
          <h3>Customer management</h3>
          <p className="owner-panel-subtitle">
            {customers.length} registered customers
          </p>
        </div>

        <span className="owner-panel-heading-icon">
          <Users size={20} />
        </span>
      </div>

      <div className="owner-search-box">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, email or phone..."
        />
      </div>

      <div className="owner-table-wrap">
        <table className="owner-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Contact</th>
              <th>Points</th>
              <th>Stamps</th>
              <th>Account</th>
            </tr>
          </thead>

          <tbody>
            {filteredCustomers.map((customer) => (
              <tr key={customer.email}>
                <td>
                  <div className="owner-person-cell">
                    <div className="owner-avatar">
                      {(customer.name || "C")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div>
                      <strong>{customer.name || "Customer"}</strong>
                      <small>{customer.email}</small>
                    </div>
                  </div>
                </td>

                <td>{customer.phone || "Not provided"}</td>

                <td>
                  <span className="owner-balance-pill points">
                    {formatNumber(customer.points)}
                  </span>
                </td>

                <td>
                  <span className="owner-balance-pill stamps">
                    {formatNumber(customer.stamps)}
                  </span>
                </td>

                <td>
                  <span className="owner-status-pill">
                    Registered
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!filteredCustomers.length && (
          <div className="owner-table-empty">
            No customers found.
          </div>
        )}
      </div>
    </section>
  );

  const renderStaff = () => (
    <section className="owner-panel owner-table-panel">
      <div className="owner-panel-heading">
        <div>
          <span className="owner-section-kicker">
            TEAM DIRECTORY
          </span>
          <h3>Staff management</h3>
          <p className="owner-panel-subtitle">
            {staff.length} registered staff members
          </p>
        </div>

        <span className="owner-panel-heading-icon">
          <ShieldCheck size={20} />
        </span>
      </div>

      <div className="owner-search-box">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, email or staff ID..."
        />
      </div>

      <div className="owner-table-wrap">
        <table className="owner-table">
          <thead>
            <tr>
              <th>Staff member</th>
              <th>Staff ID</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Account</th>
            </tr>
          </thead>

          <tbody>
            {filteredStaff.map((member) => (
              <tr key={member.email}>
                <td>
                  <div className="owner-person-cell">
                    <div className="owner-avatar staff-avatar">
                      {(member.name || "S")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div>
                      <strong>{member.name || "Staff"}</strong>
                      <small>Staff member</small>
                    </div>
                  </div>
                </td>

                <td>
                  <span className="owner-id-pill">
                    {member.staffId || "—"}
                  </span>
                </td>

                <td>{member.email}</td>
                <td>{member.phone || "Not provided"}</td>

                <td>
                  <span className="owner-status-pill">
                    Registered
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!filteredStaff.length && (
          <div className="owner-table-empty">
            No staff members found.
          </div>
        )}
      </div>
    </section>
  );

  const renderTransactions = () => (
    <section className="owner-panel owner-table-panel">
      <div className="owner-panel-heading">
        <div>
          <span className="owner-section-kicker">
            LOYALTY RECORDS
          </span>
          <h3>Transaction history</h3>
          <p className="owner-panel-subtitle">
            {transactions.length} recorded transactions
          </p>
        </div>

        <span className="owner-panel-heading-icon">
          <ReceiptText size={20} />
        </span>
      </div>

      <div className="owner-search-box">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search customer, staff or branch..."
        />
      </div>

      <div className="owner-table-wrap">
        <table className="owner-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Activity</th>
              <th>Amount</th>
              <th>Staff</th>
              <th>Branch</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {filteredTransactions.map((transaction) => {
              const isAddition =
                transaction.type?.startsWith("add-");

              const unit = transaction.type?.includes("points")
                ? "points"
                : "stamps";

              return (
                <tr key={transaction.id}>
                  <td>
                    <div className="owner-person-cell">
                      <div className="owner-avatar">
                        {(transaction.customerName || "C")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>
                          {transaction.customerName || "Customer"}
                        </strong>
                        <small>{transaction.customerEmail}</small>
                      </div>
                    </div>
                  </td>

                  <td>{getTransactionLabel(transaction.type)}</td>

                  <td>
                    <strong
                      className={
                        isAddition
                          ? "amount-positive"
                          : "amount-negative"
                      }
                    >
                      {isAddition ? "+" : "-"}
                      {formatNumber(transaction.amount)} {unit}
                    </strong>
                  </td>

                  <td>{transaction.staffName || "Staff"}</td>
                  <td>{transaction.branch || "Main Branch"}</td>
                  <td>{formatDate(transaction.date)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {!filteredTransactions.length && (
          <div className="owner-table-empty">
            No transactions found.
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div className="owner-dashboard">
      {sidebarOpen && (
        <button
          className="owner-mobile-overlay"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`owner-sidebar ${
          sidebarOpen ? "open" : ""
        }`}
      >
        <div className="owner-brand">
  <div className="owner-brand-content">
    <BrandLogo
      variant="navbar"
      className="owner-sidebar-logo"
    />
    <span className="owner-brand-portal">OWNER PORTAL</span>
  </div>

  <button
    className="owner-sidebar-close"
    onClick={() => setSidebarOpen(false)}
    aria-label="Close sidebar"
  >
    <X size={20} />
  </button>
</div>

        <div className="owner-sidebar-label">
          WORKSPACE
        </div>

        <nav className="owner-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`owner-nav-item ${
                  activeTab === item.label ? "active" : ""
                }`}
                onClick={() => changeTab(item.label)}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {activeTab === item.label && (
                  <span className="owner-nav-active-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="owner-sidebar-bottom">
          <div className="owner-sidebar-help">
            <div className="owner-help-icon">
              <Award size={20} />
            </div>

            <strong>Your loyalty ecosystem</strong>

            <p>
              Manage your customers and team from one place.
            </p>
          </div>

          <button
            className="owner-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="owner-main">
        <header className="owner-topbar">
          <div className="owner-topbar-left">
            <button
              className="owner-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div className="owner-breadcrumb">
              <span>Workspace</span>
              <b>/</b>
              <strong>{activeTab}</strong>
            </div>
          </div>

          <div className="owner-topbar-right">
            <div className="owner-date-display">
              <CalendarDays size={16} />

              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </div>

            <div className="owner-profile-wrap">
              <button
                className="owner-profile-button"
                onClick={() =>
                  setProfileOpen((value) => !value)
                }
              >
                <div className="owner-profile-avatar">
                  {(user?.name || "O")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="owner-profile-info">
                  <strong>{user?.name || "Owner"}</strong>
                  <span>Cafe Owner</span>
                </div>

                <ChevronDown size={16} />
              </button>

              {profileOpen && (
                <div className="owner-profile-dropdown">
                  <div className="owner-dropdown-user">
                    <strong>{user?.name || "Owner"}</strong>
                    <span>{user?.email || ""}</span>
                  </div>

                  <button onClick={handleLogout}>
                    <LogOut size={16} />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="owner-content">
          {activeTab === "Dashboard" && renderOverview()}
          {activeTab === "Customers" && renderCustomers()}
          {activeTab === "Staff" && renderStaff()}
          {activeTab === "Transactions" && renderTransactions()}

          <footer className="owner-footer">
            <span>
              <span className="owner-footer-dot" />
              Loyal LukKha Owner Portal
            </span>
            <span>Making every visit rewarding.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default OwnerDashboard;
