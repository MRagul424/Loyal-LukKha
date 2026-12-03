
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  CreditCard,
  Gift,
  History,
  UserRound,
  LogOut,
  Menu,
  X,
  QrCode,
  Star,
  Coffee,
  Award,
  ArrowRight,
  MapPin,
  CheckCircle2,
  ScanLine,
  Building2,
  ChevronDown,
  ShieldCheck,
  Clock,
  Sparkles,
  Store,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
  getCustomerLoyalty,
  getCustomerTransactions,
} from "../utils/loyaltyStore";

import "../styles/customerDashboard.css";
import logoIcon from "../assets/loyal-lukkha-gift-icon.png";

function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [branchDetailsOpen, setBranchDetailsOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("All Branches");

  // =====================================
  // CUSTOMER LOYALTY STATE
  // =====================================

  const [loyalty, setLoyalty] = useState({
    points: 0,
    stamps: 0,
  });

  const [transactions, setTransactions] = useState([]);

  const totalStamps = 10;

  const collectedStamps = loyalty.stamps;
  const totalPoints = loyalty.points;

  // Rewards are not yet stored by the current loyalty system.
  const rewards = [];
  const rewardsEarned = 0;

  const shopName = "Loyal LukKha";

  // =====================================
  // LOAD CUSTOMER LOYALTY DATA
  // =====================================

  const refreshCustomerData = useCallback(() => {
    if (!user?.email) {
      setLoyalty({ points: 0, stamps: 0 });
      setTransactions([]);
      return;
    }

    const customerLoyalty = getCustomerLoyalty(user.email);

    setLoyalty({
      points: Number(customerLoyalty?.points || 0),
      stamps: Number(customerLoyalty?.stamps || 0),
    });

    const customerTransactions = getCustomerTransactions(user.email);

    setTransactions(customerTransactions);
  }, [user?.email]);

  useEffect(() => {
    refreshCustomerData();

    const handleLoyaltyUpdate = (event) => {
      const updatedEmail = event.detail?.email;

      if (
        !updatedEmail ||
        updatedEmail.trim().toLowerCase() ===
          String(user?.email || "").trim().toLowerCase()
      ) {
        refreshCustomerData();
      }
    };

    const handleStorageUpdate = (event) => {
      if (
        !event.key ||
        event.key === "loyalLukkhaLoyalty" ||
        event.key === "loyalLukkhaTransactions"
      ) {
        refreshCustomerData();
      }
    };

    window.addEventListener("loyaltyUpdated", handleLoyaltyUpdate);
    window.addEventListener("storage", handleStorageUpdate);

    // Also refresh when the customer returns to this tab.
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refreshCustomerData();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener(
        "loyaltyUpdated",
        handleLoyaltyUpdate
      );

      window.removeEventListener(
        "storage",
        handleStorageUpdate
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [refreshCustomerData, user?.email]);

  // =====================================
  // NAVIGATION
  // =====================================

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Loyalty Card", icon: CreditCard },
    { name: "My Rewards", icon: Gift },
    { name: "Transactions", icon: History },
    { name: "My Profile", icon: UserRound },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleNavigation = (name) => {
    setActiveTab(name);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // =====================================
  // DYNAMIC BRANCHES
  // =====================================

  const branches = useMemo(() => {
    const actualBranches = transactions
      .map((item) => item.branch)
      .filter(Boolean);

    return [
      "All Branches",
      ...new Set(actualBranches),
    ];
  }, [transactions]);

  const currentBranchInfo = useMemo(() => {
    if (selectedBranch === "All Branches") {
      return {
        address: "Your loyalty membership works across participating branches.",
        hours: "Contact your shop for branch timings.",
        description:
          "Your loyalty balance is shared across all participating branches.",
      };
    }

    return {
      address: selectedBranch,
      hours: "Contact your shop for branch timings.",
      description:
        "Your loyalty card and balance are shared across participating branches.",
    };
  }, [selectedBranch]);

  const visibleTransactions = useMemo(() => {
    if (selectedBranch === "All Branches") {
      return transactions;
    }

    return transactions.filter(
      (item) => item.branch === selectedBranch
    );
  }, [transactions, selectedBranch]);

  const handleBranchChange = (event) => {
    setSelectedBranch(event.target.value);
  };

  const openBranchDetails = () => {
    setBranchDetailsOpen(true);
  };

  const viewBranchTransactions = () => {
    setBranchDetailsOpen(false);
    handleNavigation("Transactions");
  };

  // =====================================
  // STAMP CARD
  // =====================================

  const renderStampCard = () => (
    <article className="premium-loyalty-card">
      <div className="loyalty-card-decoration decoration-one" />
      <div className="loyalty-card-decoration decoration-two" />

      <div className="premium-card-header">
        <div className="premium-card-brand">
          <div className="premium-card-logo">
            <Gift size={23} />
          </div>

          <div>
            <strong>LOYAL LUKKHA</strong>
            <span>PREMIUM MEMBERSHIP</span>
          </div>
        </div>

        <div className="premium-card-chip">
          <Award size={25} />
        </div>
      </div>

      <div className="premium-card-member">
        <span>MEMBER NAME</span>
        <h3>{user?.name || "Loyalty Member"}</h3>
      </div>

      <div className="premium-card-divider" />

      <div className="premium-stamp-heading">
        <div>
          <span>YOUR LOYALTY STAMPS</span>
          <h3>Collect. Enjoy. Repeat.</h3>
        </div>

        <div className="premium-stamp-count">
          <strong>{collectedStamps}</strong>
          <span>/ {totalStamps}</span>
        </div>
      </div>

      <div className="premium-stamp-grid">
        {Array.from({ length: totalStamps }, (_, index) => {
          const collected = index < collectedStamps;

          return (
            <div
              className={`premium-stamp ${
                collected ? "collected" : "empty"
              }`}
              key={index}
              aria-label={
                collected
                  ? `Stamp ${index + 1} collected`
                  : `Stamp ${index + 1} remaining`
              }
            >
              {collected ? (
                <Coffee size={23} strokeWidth={2.2} />
              ) : (
                <span>{index + 1}</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="premium-card-progress">
        <div className="premium-card-progress-track">
          <div
            className="premium-card-progress-fill"
            style={{
              width: `${Math.min(
                (collectedStamps / totalStamps) * 100,
                100
              )}%`,
            }}
          />
        </div>

        <span>
          {Math.max(totalStamps - collectedStamps, 0)} more stamps
          to unlock your reward
        </span>
      </div>

      <div className="premium-card-footer">
        <span>ONE CARD · ALL BRANCHES</span>
        <span>LOYALTY MEMBER</span>
      </div>
    </article>
  );

  // =====================================
  // BRANCH SELECTOR
  // =====================================

  const renderBranchSelector = () => (
    <div className="customer-branch-selector">
      <MapPin size={19} />

      <select
        value={selectedBranch}
        onChange={handleBranchChange}
        aria-label="Filter activity by branch"
      >
        {branches.map((branch) => (
          <option key={branch} value={branch}>
            {branch}
          </option>
        ))}
      </select>

      <ChevronDown size={17} />
    </div>
  );

  // =====================================
  // BRANCH INFORMATION
  // =====================================

  const renderBranchInfo = () => (
    <div className="customer-branch-info">
      <div className="branch-info-icon">
        <Building2 size={25} />
      </div>

      <div className="branch-info-copy">
        <strong>
          {selectedBranch === "All Branches"
            ? shopName
            : selectedBranch}
        </strong>

        <span>{currentBranchInfo.address}</span>
      </div>

      <span className="branch-active-label">
        <CheckCircle2 size={14} />
        Unified
      </span>

      <button
        type="button"
        className="branch-details-button"
        onClick={openBranchDetails}
      >
        Branch Details
        <ArrowRight size={15} />
      </button>
    </div>
  );

  // =====================================
  // CUSTOMER TRANSACTION ITEM
  // =====================================

  const renderTransactionItem = (item) => {
    const isStamp = item.type?.includes("stamps");
    const isAddition = item.type?.startsWith("add-");

    return (
      <div className="premium-transaction-item" key={item.id}>
        <div className="premium-transaction-icon">
          {isStamp ? (
            <Coffee size={20} />
          ) : (
            <Star size={20} />
          )}
        </div>

        <div>
          <strong>{item.branch || "Branch"}</strong>
          <span>
            {item.reason || "Loyalty adjustment"} ·{" "}
            {new Date(item.date).toLocaleString()}
          </span>
        </div>

        <b>
          {isAddition ? "+" : "-"}
          {item.amount}{" "}
          {item.type?.includes("points") ? "Points" : "Stamps"}
        </b>
      </div>
    );
  };

  // =====================================
  // DASHBOARD PAGE
  // =====================================

  const renderDashboard = () => (
    <>
      <section className="customer-hero">
        <div className="customer-hero-content">
          <span className="customer-hero-label">
            <Sparkles size={14} />
            YOUR PERSONAL LOYALTY SPACE
          </span>

          <h1>
            Welcome back,
            <br />
            {user?.name || "Loyalty Member"}!
          </h1>

          <p>
            Every visit brings you closer to exciting rewards.
            Enjoy one loyalty membership across all participating branches.
          </p>

          <button
            type="button"
            className="customer-primary-button"
            onClick={() => setScanOpen(true)}
          >
            <QrCode size={19} />
            Scan Shop QR
            <ArrowRight size={17} />
          </button>
        </div>

        <div className="customer-hero-decoration">
          <div className="hero-circle hero-circle-one" />
          <div className="hero-circle hero-circle-two" />

          <div className="hero-gift-icon">
            <Gift size={88} strokeWidth={1.2} />
          </div>

          <span className="hero-floating-star star-one">✦</span>
          <span className="hero-floating-star star-two">✧</span>
        </div>
      </section>

      {/* REAL CUSTOMER LOYALTY TOTALS */}

      <section className="customer-stats-grid">
        <article className="customer-stat-card">
          <div className="stat-icon stat-blue">
            <Star size={23} />
          </div>

          <div>
            <span>TOTAL POINTS</span>
            <h2>{totalPoints.toLocaleString()}</h2>
            <p>Your actual loyalty points</p>
          </div>
        </article>

        <article className="customer-stat-card">
          <div className="stat-icon stat-sky">
            <Coffee size={23} />
          </div>

          <div>
            <span>TOTAL STAMPS</span>
            <h2>{collectedStamps}/{totalStamps}</h2>
            <p>Across all branches</p>
          </div>
        </article>

        <article className="customer-stat-card">
          <div className="stat-icon stat-blue">
            <Gift size={23} />
          </div>

          <div>
            <span>REWARDS EARNED</span>
            <h2>{rewardsEarned}</h2>
            <p>Recorded rewards</p>
          </div>
        </article>
      </section>

      {/* LOYALTY CARD */}

      <section className="customer-main-card-section">
        <div className="customer-section-title">
          <div>
            <span className="section-overline">YOUR MEMBERSHIP</span>
            <h2>My Loyalty Card</h2>
            <p>Your stamps are shared across participating branches.</p>
          </div>

          <button
            type="button"
            className="customer-outline-button"
            onClick={() => handleNavigation("My Loyalty Card")}
          >
            View Card <ArrowRight size={16} />
          </button>
        </div>

        {renderStampCard()}
      </section>

      {/* BRANCH ACTIVITY */}

      <section className="customer-branch-section">
        <div className="customer-section-title">
          <div>
            <span className="section-overline">
              ONE SHOP · MANY LOCATIONS
            </span>

            <h2>Your Branch Activity</h2>

            <p>
              Choose a branch to filter your actual transaction history.
            </p>
          </div>

          <div className="branch-heading-icon">
            <Store size={22} />
          </div>
        </div>

        {renderBranchSelector()}
        {renderBranchInfo()}

        <div className="branch-activity-summary">
          <div>
            <span>ACTIVITY SHOWN</span>
            <strong>{visibleTransactions.length}</strong>
          </div>

          <div>
            <span>SHARED STAMPS</span>
            <strong>{collectedStamps}/{totalStamps}</strong>
          </div>

          <div>
            <span>SHARED POINTS</span>
            <strong>{totalPoints}</strong>
          </div>
        </div>

        <button
          type="button"
          className="branch-view-activity-button"
          onClick={() => handleNavigation("Transactions")}
        >
          View{" "}
          {selectedBranch === "All Branches" ? "All" : "Branch"}{" "}
          Transactions
          <ArrowRight size={17} />
        </button>
      </section>

      {/* REWARDS AND RECENT ACTIVITY */}

      <section className="customer-bottom-grid">
        <div className="customer-white-panel">
          <div className="customer-section-title compact">
            <div>
              <span className="section-overline">
                EXCLUSIVE BENEFITS
              </span>
              <h2>My Rewards</h2>
            </div>

            <button
              type="button"
              className="customer-icon-link"
              onClick={() => handleNavigation("My Rewards")}
              aria-label="View all rewards"
              title="View all rewards"
            >
              <ArrowRight size={19} />
            </button>
          </div>

          {rewards.length > 0 ? (
            rewards.slice(0, 2).map((reward) => (
              <div className="premium-reward-item" key={reward.title}>
                <div className="premium-reward-icon">
                  <Gift size={22} />
                </div>

                <div>
                  <strong>{reward.title}</strong>
                  <span>{reward.description}</span>
                </div>

                <span className="premium-status">
                  {reward.status}
                </span>
              </div>
            ))
          ) : (
            <p className="customer-empty-state">
              No rewards have been recorded yet.
            </p>
          )}
        </div>

        <div className="customer-white-panel">
          <div className="customer-section-title compact">
            <div>
              <span className="section-overline">RECENT UPDATES</span>
              <h2>Recent Activity</h2>
            </div>

            <button
              type="button"
              className="customer-icon-link"
              onClick={() => handleNavigation("Transactions")}
              aria-label="View all transactions"
              title="View all transactions"
            >
              <ArrowRight size={19} />
            </button>
          </div>

          {visibleTransactions.length > 0 ? (
            visibleTransactions
              .slice(0, 3)
              .map(renderTransactionItem)
          ) : (
            <p className="customer-empty-state">
              No loyalty transactions yet.
            </p>
          )}
        </div>
      </section>
    </>
  );

  // =====================================
  // LOYALTY CARD PAGE
  // =====================================

  const renderLoyaltyCardPage = () => (
    <section className="customer-inner-page">
      <div className="customer-section-title">
        <div>
          <span className="section-overline">YOUR MEMBERSHIP</span>
          <h2>My Loyalty Card</h2>
          <p>One card, one reward balance, all participating branches.</p>
        </div>
      </div>

      {renderStampCard()}

      <div className="customer-card-explanation">
        <ShieldCheck size={23} />

        <div>
          <strong>
            Your stamps are connected across branches
          </strong>

          <p>
            A qualifying visit at any participating branch contributes
            to this same loyalty card. You don't need a separate card
            for each location.
          </p>
        </div>
      </div>
    </section>
  );

  // =====================================
  // REWARDS PAGE
  // =====================================

  const renderRewardsPage = () => (
    <section className="customer-inner-page">
      <div className="customer-section-title">
        <div>
          <span className="section-overline">EXCLUSIVE BENEFITS</span>
          <h2>My Rewards</h2>
          <p>Rewards recorded for your loyalty membership.</p>
        </div>
      </div>

      <div className="customer-white-panel customer-full-panel">
        {rewards.length > 0 ? (
          rewards.map((reward) => (
            <div className="premium-reward-item" key={reward.title}>
              <div className="premium-reward-icon">
                <Gift size={22} />
              </div>

              <div>
                <strong>{reward.title}</strong>
                <span>{reward.description}</span>
              </div>

              <span className="premium-status">
                {reward.status}
              </span>
            </div>
          ))
        ) : (
          <p className="customer-empty-state">
            No rewards have been recorded for your account yet.
          </p>
        )}
      </div>
    </section>
  );

  // =====================================
  // TRANSACTIONS PAGE
  // =====================================

  const renderTransactionsPage = () => (
    <section className="customer-inner-page">
      <div className="customer-section-title">
        <div>
          <span className="section-overline">
            YOUR LOYALTY HISTORY
          </span>

          <h2>Transactions</h2>

          <p>Actual points and stamp adjustments recorded by staff.</p>
        </div>
      </div>

      {renderBranchSelector()}

      <div className="customer-white-panel customer-full-panel">
        {visibleTransactions.length > 0 ? (
          visibleTransactions.map(renderTransactionItem)
        ) : (
          <p className="customer-empty-state">
            No transactions available for this branch.
          </p>
        )}
      </div>
    </section>
  );

  // =====================================
  // PROFILE PAGE
  // =====================================

  const renderProfilePage = () => (
    <section className="customer-inner-page">
      <div className="customer-section-title">
        <div>
          <span className="section-overline">YOUR ACCOUNT</span>
          <h2>My Profile</h2>
          <p>Your Loyal LukKha membership information.</p>
        </div>
      </div>

      <div className="customer-profile-panel">
        <div className="customer-profile-top">
          <div className="customer-profile-avatar">
            <UserRound size={34} />
          </div>

          <div>
            <h3>{user?.name || "Customer"}</h3>
            <span>LOYALTY MEMBER</span>
          </div>
        </div>

        <div className="customer-profile-details">
          <div>
            <span>Full Name</span>
            <strong>{user?.name || "Not available"}</strong>
          </div>

          <div>
            <span>Email Address</span>
            <strong>{user?.email || "Not available"}</strong>
          </div>

          <div>
            <span>Phone Number</span>
            <strong>{user?.phone || "Not provided"}</strong>
          </div>

          <div>
            <span>Membership Type</span>
            <strong>Customer</strong>
          </div>
        </div>
      </div>
    </section>
  );

  // =====================================
  // ACTIVE PAGE
  // =====================================

  const renderActivePage = () => {
    switch (activeTab) {
      case "My Loyalty Card":
        return renderLoyaltyCardPage();

      case "My Rewards":
        return renderRewardsPage();

      case "Transactions":
        return renderTransactionsPage();

      case "My Profile":
        return renderProfilePage();

      default:
        return renderDashboard();
    }
  };

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="customer-dashboard">
      <header className="customer-topbar">
        <div className="customer-brand">
          <img
            src={logoIcon}
            alt="Loyal LukKha Logo"
            className="customer-brand-icon"
          />

          <div className="customer-brand-name">
            <h2>LOYAL LUKKHA</h2>
            <span>CUSTOMER PORTAL</span>
          </div>
        </div>

        <button
          type="button"
          className="customer-mobile-menu"
          onClick={() =>
            setMobileMenuOpen((previous) => !previous)
          }
          aria-label="Toggle navigation"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <X size={23} />
          ) : (
            <Menu size={23} />
          )}
        </button>

        <nav
          className={`customer-nav ${
            mobileMenuOpen ? "open" : ""
          }`}
        >
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.name}
                className={
                  activeTab === item.name ? "active" : ""
                }
                onClick={() => handleNavigation(item.name)}
              >
                <Icon size={17} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          className="customer-logout"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <main className="customer-main">
        {renderActivePage()}
      </main>

      <footer className="customer-footer">
        <div>
          <strong>LOYAL LUKKHA</strong>
          <span>
            Your loyalty. Your rewards. Every branch.
          </span>
        </div>

        <p>
          © {new Date().getFullYear()} Loyal LukKha.
          All rights reserved.
        </p>
      </footer>

      {/* =====================================
          QR INFORMATION MODAL
      ===================================== */}

      {scanOpen && (
        <div
          className="customer-modal-overlay"
          onClick={() => setScanOpen(false)}
        >
          <div
            className="customer-scan-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="customer-modal-close"
              onClick={() => setScanOpen(false)}
              aria-label="Close scanner information"
            >
              <X size={21} />
            </button>

            <div className="customer-scan-icon">
              <ScanLine size={38} />
            </div>

            <span className="section-overline">
              LOYAL LUKKHA SCANNER
            </span>

            <h2>Scan Shop QR</h2>

            <p>
              Scan the official QR code at any participating branch.
              Your eligible stamps and points will be added to your
              single loyalty membership.
            </p>

            <div className="customer-scan-notice">
              <ShieldCheck size={21} />

              <span>
                Live camera scanning and secure QR verification
                have not yet been connected.
              </span>
            </div>

            <button
              type="button"
              className="customer-primary-button scan-done"
              onClick={() => setScanOpen(false)}
            >
              Got It
            </button>
          </div>
        </div>
      )}

      {/* =====================================
          BRANCH DETAILS MODAL
      ===================================== */}

      {branchDetailsOpen && (
        <div
          className="customer-modal-overlay"
          onClick={() => setBranchDetailsOpen(false)}
        >
          <div
            className="customer-scan-modal branch-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="customer-modal-close"
              onClick={() => setBranchDetailsOpen(false)}
              aria-label="Close branch details"
            >
              <X size={21} />
            </button>

            <div className="customer-scan-icon">
              <Building2 size={36} />
            </div>

            <span className="section-overline">
              BRANCH INFORMATION
            </span>

            <h2>
              {selectedBranch === "All Branches"
                ? shopName
                : selectedBranch}
            </h2>

            <p>{currentBranchInfo.description}</p>

            <div className="branch-modal-details">
              <div>
                <MapPin size={19} />
                <span>{currentBranchInfo.address}</span>
              </div>

              <div>
                <Clock size={19} />
                <span>{currentBranchInfo.hours}</span>
              </div>

              <div>
                <ShieldCheck size={19} />
                <span>
                  One shared loyalty card across participating branches
                </span>
              </div>
            </div>

            <button
              type="button"
              className="customer-primary-button scan-done"
              onClick={viewBranchTransactions}
            >
              View Transactions
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="branch-modal-secondary"
              onClick={() => setBranchDetailsOpen(false)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerDashboard;
