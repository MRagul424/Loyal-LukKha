
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Search,
  Coins,
  Stamp,
  History,
  UserRound,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Gift,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import BrandLogo from "../components/BrandLogo";

import {
  getRegisteredCustomers,
  getLoyaltyRecords,
  getLoyaltyTransactions,
  getCustomerLoyalty,
  adjustCustomerLoyalty,
} from "../utils/loyaltyStore";

import "../styles/staffDashboard.css";

function StaffDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [customers, setCustomers] = useState([]);
  const [records, setRecords] = useState({});
  const [transactions, setTransactions] = useState([]);

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [adjustmentType, setAdjustmentType] = useState("add-points");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");

  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Customer Management", icon: Users },
    { name: "Points & Stamps", icon: Coins },
    { name: "Transactions", icon: History },
    { name: "Staff Profile", icon: UserRound },
  ];

  // REFRESH DASHBOARD DATA
  const refreshData = () => {
    setCustomers(getRegisteredCustomers());
    setRecords(getLoyaltyRecords());
    setTransactions(getLoyaltyTransactions());
  };

  useEffect(() => {
    refreshData();

    const handleStorage = () => refreshData();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("loyaltyUpdated", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("loyaltyUpdated", handleStorage);
    };
  }, []);

  // CUSTOMER SEARCH
  const filteredCustomers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter((customer) =>
      [customer.name, customer.email, customer.phone].some((value) =>
        String(value || "").toLowerCase().includes(query)
      )
    );
  }, [customers, searchTerm]);

  // DASHBOARD STATISTICS
  const totalPoints = Object.values(records).reduce(
    (sum, item) => sum + Number(item.points || 0),
    0
  );

  const totalStamps = Object.values(records).reduce(
    (sum, item) => sum + Number(item.stamps || 0),
    0
  );

  const today = new Date().toDateString();

  const todayTransactions = transactions.filter(
    (item) => new Date(item.date).toDateString() === today
  );

  // LOGOUT
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // NAVIGATION
  const handleNavigation = (name) => {
    setActiveTab(name);
    setMobileMenuOpen(false);
    setNotice(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // OPEN CUSTOMER
  const openCustomer = (customer) => {
    setSelectedCustomer(customer);
    setAdjustmentType("add-points");
    setAmount("");
    setReason("");
    setNotice(null);
    setActiveTab("Points & Stamps");
  };

  // LOYALTY ADJUSTMENT
  const handleAdjustment = (event) => {
    event.preventDefault();

    if (!selectedCustomer) {
      setNotice({
        type: "error",
        message: "Please select a customer first.",
      });
      return;
    }

    if (!Number.isInteger(Number(amount)) || Number(amount) <= 0) {
      setNotice({
        type: "error",
        message: "Please enter a valid positive whole number.",
      });
      return;
    }

    if (!reason.trim()) {
      setNotice({
        type: "error",
        message: "Please enter a reason or purchase reference.",
      });
      return;
    }

    setLoading(true);

    const result = adjustCustomerLoyalty({
      email: selectedCustomer.email,
      staffName: user?.name || "Staff",
      staffId: user?.staffId || "",
      type: adjustmentType,
      amount,
      reason: reason.trim(),
      branch: user?.branch || "Main Branch",
    });

    setLoading(false);

    if (!result.success) {
      setNotice({
        type: "error",
        message: result.message,
      });
      return;
    }

    setNotice({
      type: "success",
      message: result.message,
    });

    setAmount("");
    setReason("");

    refreshData();
  };

  // SELECTED CUSTOMER LOYALTY
  const selectedLoyalty = selectedCustomer
    ? getCustomerLoyalty(selectedCustomer.email)
    : null;

  // STAT CARD
  const renderStat = (icon, label, value, description) => {
    const Icon = icon;

    return (
      <article className="staff-stat-card">
        <div className="staff-stat-icon">
          <Icon size={23} />
        </div>

        <div className="staff-stat-copy">
          <span>{label}</span>
          <h2>{value}</h2>
          <p>{description}</p>
        </div>
      </article>
    );
  };

  // CUSTOMER TABLE
  const renderCustomerTable = (items) => (
    <div className="staff-table-wrap">
      <table className="staff-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Email</th>
            <th>Points</th>
            <th>Stamps</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {items.map((customer) => {
            const loyalty =
              records[customer.email?.toLowerCase()] || {
                points: 0,
                stamps: 0,
              };

            return (
              <tr key={customer.email}>
                <td>
                  <div className="staff-customer-cell">
                    <span className="staff-avatar">
                      {(customer.name || "C").charAt(0).toUpperCase()}
                    </span>
                    <strong>{customer.name}</strong>
                  </div>
                </td>

                <td>{customer.email}</td>
                <td><strong>{loyalty.points}</strong></td>
                <td><strong>{loyalty.stamps}</strong></td>

                <td>
                  <button
                    type="button"
                    className="staff-small-action"
                    onClick={() => openCustomer(customer)}
                  >
                    Manage <ChevronRight size={15} />
                  </button>
                </td>
              </tr>
            );
          })}

          {items.length === 0 && (
            <tr>
              <td colSpan="5" className="staff-empty-cell">
                No customers found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  // TRANSACTION LIST
  const renderTransactionList = (items) => (
    <div className="staff-transaction-list">
      {items.map((item) => {
        const positive = item.type.startsWith("add-");

        return (
          <article className="staff-transaction-row" key={item.id}>
            <div
              className={`staff-transaction-icon ${
                positive ? "positive" : "negative"
              }`}
            >
              {positive ? (
                <ArrowUpRight size={21} />
              ) : (
                <ArrowDownRight size={21} />
              )}
            </div>

            <div className="staff-transaction-info">
              <strong>{item.customerName}</strong>

              <span>
                {item.type.replace("-", " ")} · {item.reason}
              </span>

              <small>
                By {item.staffName} · {item.branch}
              </small>
            </div>

            <div className="staff-transaction-value">
              <strong className={positive ? "positive-text" : "negative-text"}>
                {positive ? "+" : "-"}{item.amount}
              </strong>

              <span>
                {item.type.includes("points") ? "Points" : "Stamps"}
              </span>
            </div>
          </article>
        );
      })}

      {items.length === 0 && (
        <p className="staff-empty-cell">
          No transactions recorded yet.
        </p>
      )}
    </div>
  );

  // DASHBOARD PAGE
  const renderDashboard = () => (
    <>
      <section className="staff-welcome-banner">
        <div>
          <span className="staff-eyebrow">STAFF WORKSPACE</span>

          <h1>Welcome back, {user?.name || "Staff"}!</h1>

          <p>
            Manage customer loyalty, reward points and stamps from one place.
          </p>

          <button
            type="button"
            className="staff-primary-button"
            onClick={() => handleNavigation("Customer Management")}
          >
            <Users size={18} />
            Find a Customer
          </button>
        </div>

        <div className="staff-banner-art">
          <div className="staff-banner-circle">
            <Gift size={65} />
          </div>
        </div>
      </section>

      <section className="staff-stats-grid">
        {renderStat(
          Users,
          "REGISTERED CUSTOMERS",
          customers.length,
          "Customer accounts"
        )}

        {renderStat(
          Coins,
          "TOTAL POINTS",
          totalPoints.toLocaleString(),
          "Across registered customers"
        )}

        {renderStat(
          Stamp,
          "TOTAL STAMPS",
          totalStamps.toLocaleString(),
          "Across registered customers"
        )}

        {renderStat(
          History,
          "TODAY'S ADJUSTMENTS",
          todayTransactions.length,
          "Recorded today"
        )}
      </section>

      <section className="staff-content-panel">
        <div className="staff-section-heading">
          <div>
            <span className="staff-eyebrow">CUSTOMER DIRECTORY</span>
            <h2>Recent Customers</h2>
            <p>Quickly access customer loyalty accounts.</p>
          </div>

          <button
            type="button"
            className="staff-text-button"
            onClick={() => handleNavigation("Customer Management")}
          >
            View all <ChevronRight size={16} />
          </button>
        </div>

        {renderCustomerTable(customers.slice(0, 5))}
      </section>

      <section className="staff-content-panel">
        <div className="staff-section-heading">
          <div>
            <span className="staff-eyebrow">LATEST ACTIVITY</span>
            <h2>Recent Adjustments</h2>
            <p>Latest points and stamp changes.</p>
          </div>

          <button
            type="button"
            className="staff-text-button"
            onClick={() => handleNavigation("Transactions")}
          >
            View history <ChevronRight size={16} />
          </button>
        </div>

        {renderTransactionList(transactions.slice(0, 5))}
      </section>
    </>
  );

  // CUSTOMER MANAGEMENT PAGE
  const renderCustomerManagement = () => (
    <section className="staff-content-panel">
      <div className="staff-section-heading">
        <div>
          <span className="staff-eyebrow">CUSTOMER DIRECTORY</span>
          <h2>Customer Management</h2>
          <p>Search customers and manage their loyalty accounts.</p>
        </div>
      </div>

      <div className="staff-search-box">
        <Search size={20} />

        <input
          type="search"
          placeholder="Search by customer name, email or phone..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      {renderCustomerTable(filteredCustomers)}
    </section>
  );

  // POINTS & STAMPS MANAGEMENT PAGE
  const renderPointsManagement = () => (
    <section className="staff-content-panel staff-points-panel">
      <div className="staff-section-heading">
        <div>
          <span className="staff-eyebrow">LOYALTY OPERATIONS</span>
          <h2>Points & Stamps Management</h2>
          <p>
            Manage customer loyalty balances securely after verifying purchases.
          </p>
        </div>
      </div>

      {!selectedCustomer ? (
        <div className="staff-select-customer">
          <div className="staff-empty-icon">
            <Users size={34} />
          </div>

          <h3>Select a customer first</h3>

          <p>
            Find a customer to view their balance and make loyalty adjustments.
          </p>

          <button
            type="button"
            className="staff-primary-button"
            onClick={() => handleNavigation("Customer Management")}
          >
            <Search size={18} />
            Find Customer
          </button>
        </div>
      ) : (
        <>
          <div className="staff-balance-heading">
            <div>
              <span className="staff-eyebrow">ACCOUNT OVERVIEW</span>
              <h3>Current Loyalty Balance</h3>
            </div>

            <span className="staff-balance-live">
              <span />
              Live balance
            </span>
          </div>

          <div className="staff-balance-grid">
            <div className="staff-balance-card">
              <div className="staff-balance-icon">
                <Coins size={23} />
              </div>

              <span>AVAILABLE POINTS</span>

              <strong>
                {(selectedLoyalty?.points || 0).toLocaleString()}
              </strong>

              <small>Customer reward points</small>
            </div>

            <div className="staff-balance-card">
              <div className="staff-balance-icon">
                <Stamp size={23} />
              </div>

              <span>COLLECTED STAMPS</span>

              <strong>
                {(selectedLoyalty?.stamps || 0).toLocaleString()}
              </strong>

              <small>Customer collected stamps</small>
            </div>
          </div>

          <div className="staff-adjustment-wrapper">
            <form
              className="staff-adjustment-form"
              onSubmit={handleAdjustment}
            >
              <div className="staff-adjustment-header">
                <div className="staff-adjustment-title-icon">
                  <Gift size={25} />
                </div>

                <div className="staff-adjustment-heading">
                  <h3>Adjust Loyalty Balance</h3>
                  <p>
                    Add or deduct points and stamps for this customer.
                  </p>
                </div>
              </div>

              <div className="staff-adjustment-customer">
                <div className="staff-adjustment-customer-avatar">
                  {(selectedCustomer.name || "C")
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part.charAt(0).toUpperCase())
                    .join("")}
                </div>

                <div className="staff-adjustment-customer-info">
                  <strong>{selectedCustomer.name}</strong>
                  <span>{selectedCustomer.email}</span>
                </div>

                <button
                  type="button"
                  className="staff-adjustment-customer-action"
                  onClick={() => {
                    setSelectedCustomer(null);
                    handleNavigation("Customer Management");
                  }}
                >
                  Change Customer
                  <ChevronRight size={15} />
                </button>
              </div>

              <div className="staff-form-fields">
                <div className="staff-form-group">
                  <label htmlFor="adjustment-type">Adjustment Type</label>

                  <div className="staff-input-shell staff-select-shell">
                    <select
                      id="adjustment-type"
                      value={adjustmentType}
                      onChange={(event) =>
                        setAdjustmentType(event.target.value)
                      }
                    >
                      <option value="add-points">Add Points</option>
                      <option value="deduct-points">Deduct Points</option>
                      <option value="add-stamps">Add Stamps</option>
                      <option value="deduct-stamps">Deduct Stamps</option>
                    </select>
                  </div>
                </div>

                <div className="staff-form-group">
                  <label htmlFor="adjustment-amount">Amount</label>

                  <div className="staff-input-shell">
                    <input
                      id="adjustment-amount"
                      type="number"
                      min="1"
                      step="1"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      required
                    />
                  </div>

                  <small className="staff-field-hint">
                    Enter a positive whole number.
                  </small>
                </div>

                <div className="staff-form-group">
                  <label htmlFor="adjustment-reason">
                    Reason / Purchase Reference
                  </label>

                  <div className="staff-input-shell">
                    <input
                      id="adjustment-reason"
                      type="text"
                      placeholder="e.g. Purchase bill #1024"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      maxLength={120}
                      required
                    />
                  </div>
                </div>
              </div>

              {notice && (
                <div className={`staff-notice ${notice.type}`}>
                  {notice.type === "success" ? (
                    <CheckCircle2 size={19} />
                  ) : (
                    <AlertCircle size={19} />
                  )}

                  <span>{notice.message}</span>
                </div>
              )}

              <button
                type="submit"
                className="staff-primary-button staff-submit-button"
                disabled={loading}
              >
                {loading ? (
                  <RefreshCw size={18} className="staff-spinning" />
                ) : (
                  <CheckCircle2 size={19} />
                )}

                {loading ? "Updating Balance..." : "Confirm Adjustment"}
              </button>

              <div className="staff-form-security">
                <CheckCircle2 size={14} />

                <span>
                  All adjustments are recorded with staff details and timestamp.
                </span>
              </div>
            </form>
          </div>
        </>
      )}
    </section>
  );

  // TRANSACTIONS PAGE
  const renderTransactions = () => (
    <section className="staff-content-panel">
      <div className="staff-section-heading">
        <div>
          <span className="staff-eyebrow">AUDIT HISTORY</span>
          <h2>Transaction History</h2>
          <p>
            Review points and stamp adjustments made by staff.
          </p>
        </div>
      </div>

      {renderTransactionList(transactions)}
    </section>
  );

  // STAFF PROFILE PAGE
  const renderProfile = () => (
    <section className="staff-content-panel">
      <div className="staff-section-heading">
        <div>
          <span className="staff-eyebrow">ACCOUNT INFORMATION</span>
          <h2>Staff Profile</h2>
          <p>Your staff account details.</p>
        </div>
      </div>

      <div className="staff-profile-card">
        <div className="staff-profile-avatar">
          <UserRound size={38} />
        </div>

        <h2>{user?.name || "Staff Member"}</h2>

        <span className="staff-profile-role">
          LOYAL LUKKHA STAFF
        </span>

        <div className="staff-profile-details">
          <div>
            <span>Staff Name</span>
            <strong>{user?.name || "Not available"}</strong>
          </div>

          <div>
            <span>Staff ID</span>
            <strong>{user?.staffId || "Not available"}</strong>
          </div>

          <div>
            <span>Email</span>
            <strong>{user?.email || "Not available"}</strong>
          </div>

          <div>
            <span>Branch</span>
            <strong>{user?.branch || "Main Branch"}</strong>
          </div>
        </div>
      </div>
    </section>
  );

  // ACTIVE PAGE RENDERING
  const renderActivePage = () => {
    switch (activeTab) {
      case "Customer Management":
        return renderCustomerManagement();

      case "Points & Stamps":
        return renderPointsManagement();

      case "Transactions":
        return renderTransactions();

      case "Staff Profile":
        return renderProfile();

      default:
        return renderDashboard();
    }
  };

  // MAIN DASHBOARD LAYOUT
  return (
    <div className="staff-dashboard">
      {/* SIDEBAR */}

      <aside className={`staff-sidebar ${mobileMenuOpen ? "open" : ""}`}>

        {/* UPDATED BRAND LOGO */}

        <div className="staff-sidebar-brand">
          <BrandLogo
            variant="navbar"
            className="staff-brand-logo"
          />

          <div className="staff-brand-subtitle">
            STAFF PORTAL
          </div>

          <button
            type="button"
            className="staff-sidebar-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="staff-sidebar-label">
          WORKSPACE
        </div>

        <nav className="staff-sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.name}
                className={activeTab === item.name ? "active" : ""}
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="staff-sidebar-bottom">
          <div className="staff-sidebar-user">
            <div className="staff-avatar">
              {(user?.name || "S").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user?.name || "Staff"}</strong>
              <span>{user?.staffId || "Staff Member"}</span>
            </div>
          </div>

          <button
            type="button"
            className="staff-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* MOBILE BACKDROP */}

      {mobileMenuOpen && (
        <button
          type="button"
          className="staff-mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* MAIN AREA */}

      <div className="staff-main-area">
        {/* TOPBAR */}

        <header className="staff-topbar">
          <button
            type="button"
            className="staff-mobile-toggle"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={23} />
          </button>

          <div className="staff-topbar-title">
            <span>LOYAL LUKKHA / STAFF</span>
            <strong>{activeTab}</strong>
          </div>

          <div className="staff-topbar-right">
            <div className="staff-status-indicator">
              <span />
              Staff workspace
            </div>

            <div className="staff-topbar-avatar">
              {(user?.name || "S").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <main className="staff-page-content">
          {renderActivePage()}
        </main>

        {/* FOOTER */}

        <footer className="staff-footer">
          <span>
            © {new Date().getFullYear()} Loyal LukKha
          </span>

          <span>
            Staff Portal · Loyalty Operations
          </span>
        </footer>
      </div>
    </div>
  );
}

export default StaffDashboard;
