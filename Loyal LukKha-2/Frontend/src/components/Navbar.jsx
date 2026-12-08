import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Store,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import BrandLogo from "./BrandLogo";
import AccountMenu from "./AccountMenu";
import ConfirmDialog from "./ConfirmDialog";

const links = [
  { label: "Home", path: "/" },
  { label: "How It Works", path: "/how-it-works" },
  { label: "Features", path: "/features" },
  { label: "Explore Shops", path: "/shops" },
  { label: "Contact", path: "/contact" },
];

const roles = [
  { name: "Customer", description: "Collect stamps and enjoy rewards", icon: UserRound },
  { name: "Staff", description: "Manage customer stamps and rewards", icon: Users },
  { name: "Cafe Owner", description: "Manage your cafe and loyalty programme", icon: Store },
];

const dashboardPath = {
  Customer: "/customer/dashboard",
  Staff: "/staff/dashboard",
  "Cafe Owner": "/owner/dashboard",
};

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleModal, setRoleModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState("Customer");
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [logoutDone, setLogoutDone] = useState(false);

  // Solid navbar after scrolling
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [location.pathname]);

  // Close menus with Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setRoleModal(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const openRoleModal = () => {
    setMenuOpen(false);
    setSelectedRole("Customer");
    setRoleModal(true);
  };

  const continueToLogin = () => {
    setRoleModal(false);
    navigate(`/login?role=${encodeURIComponent(selectedRole)}`);
  };

  const requestLogout = () => {
    setMenuOpen(false);
    setLogoutConfirm(true);
  };

  const confirmLogout = () => {
    logout();
    setLogoutConfirm(false);
    setLogoutDone(true);
  };

  return (
    <>
      <header className={`site-nav ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "is-open" : ""}`}>
        <div className="site-nav-bar container">
          <BrandLogo tone="light" />

          <nav className="site-nav-links" aria-label="Main">
            {links.map((l) => (
              <NavLink key={l.path} to={l.path} end={l.path === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="site-nav-actions">
            {user ? (
              <AccountMenu
                user={user}
                roleLabel={user.role}
                variant="glass"
                onLogout={requestLogout}
                actions={[{ label: "My Dashboard", icon: LayoutDashboard, to: dashboardPath[user.role] || "/" }]}
              />
            ) : (
              <>
                <button type="button" className="nav-login" onClick={openRoleModal}>
                  Login
                </button>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="nav-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {/* Mobile sheet */}
        <div className="mobile-sheet" aria-hidden={!menuOpen}>
          <nav className="mobile-links" aria-label="Mobile">
            {links.map((l) => (
              <NavLink key={l.path} to={l.path} end={l.path === "/"} className={({ isActive }) => (isActive ? "active" : "")}>
                {l.label}
                <ArrowRight size={18} />
              </NavLink>
            ))}
          </nav>
          <div className="mobile-actions">
            {user ? (
              <>
                <Link to={dashboardPath[user.role] || "/"} className="btn btn-primary btn-lg">
                  <LayoutDashboard size={18} /> My Dashboard
                </Link>
                <button type="button" className="btn btn-ghost btn-lg" onClick={requestLogout}>
                  <LogOut size={18} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Create Free Account
                </Link>
                <button type="button" className="btn btn-ghost btn-lg" onClick={openRoleModal}>
                  Login
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Role selection */}
      {roleModal && (
        <div className="modal-overlay" onClick={() => setRoleModal(false)}>
          <div className="modal-card role-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setRoleModal(false)} aria-label="Close">
              <X size={18} />
            </button>
            <h3>Login as</h3>
            <p>Select your account type to continue.</p>
            <div className="role-list">
              {roles.map((r) => {
                const Icon = r.icon;
                return (
                  <button
                    type="button"
                    key={r.name}
                    className={`role-row ${selectedRole === r.name ? "on" : ""}`}
                    onClick={() => setSelectedRole(r.name)}
                  >
                    <span className="role-ico">
                      <Icon size={22} />
                    </span>
                    <span>
                      <strong>{r.name}</strong>
                      <small>{r.description}</small>
                    </span>
                    {selectedRole === r.name && <CheckCircle size={20} className="role-check" />}
                  </button>
                );
              })}
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={continueToLogin}>
                Continue <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout confirm */}
      <ConfirmDialog
        open={logoutConfirm}
        icon={LogOut}
        tone="danger"
        title="Log out of your account?"
        text="You will need to login again to continue."
        confirmLabel="Yes, logout"
        cancelLabel="Stay logged in"
        onCancel={() => setLogoutConfirm(false)}
        onConfirm={confirmLogout}
      />

      {/* Logout success */}
      <ConfirmDialog
        open={logoutDone}
        icon={CheckCircle}
        tone="ok"
        title="Logged out successfully"
        text="Thank you for visiting Loyal LukKha. See you soon!"
        confirmLabel="Back to Home"
        hideCancel
        onCancel={() => setLogoutDone(false)}
        onConfirm={() => {
          setLogoutDone(false);
          navigate("/");
        }}
      />
    </>
  );
}

export default Navbar;
