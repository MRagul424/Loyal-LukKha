
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Gift,
  UserRound,
  ChevronDown,
  Menu,
  X,
  LogOut,
  Store,
  Users,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import BrandLogo from "./BrandLogo";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState("Customer");

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [logoutSuccessOpen, setLogoutSuccessOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const links = [
    { label: "Home", path: "/" },
    { label: "How It Works", path: "/how-it-works" },
    { label: "Features", path: "/features" },
    { label: "Explore Shops", path: "/shops" },
    { label: "Contact", path: "/contact" },
  ];

  const roles = [
    {
      name: "Customer",
      description: "Collect stamps and enjoy rewards",
      icon: UserRound,
    },
    {
      name: "Staff",
      description: "Manage customer stamps and rewards",
      icon: Users,
    },
    {
      name: "Cafe Owner",
      description: "Manage your cafe and loyalty program",
      icon: Store,
    },
  ];

  const closeMenus = () => {
    setMenuOpen(false);
    setLoginOpen(false);
    setRoleModalOpen(false);
  };

  const openRoleSelection = () => {
    setLoginOpen(false);
    setMenuOpen(false);
    setSelectedRole("Customer");
    setRoleModalOpen(true);
  };

  const continueToLogin = () => {
    closeMenus();
    navigate(`/login?role=${encodeURIComponent(selectedRole)}`);
  };

  const handleLogoutRequest = () => {
    setLoginOpen(false);
    setMenuOpen(false);
    setLogoutConfirmOpen(true);
  };

  const confirmLogout = () => {
    logout();
    setLogoutConfirmOpen(false);
    setLogoutSuccessOpen(true);
  };

  const cancelLogout = () => {
    setLogoutConfirmOpen(false);
  };

  const backToHome = () => {
    setLogoutSuccessOpen(false);
    closeMenus();
    navigate("/");
  };

  return (
    <>
      <nav className="ll-navbar">
        <div className="ll-nav-container">

          {/* NEW LOYAL LUKKHA LOGO */}
          <BrandLogo variant="navbar" />

          {/* DESKTOP NAVIGATION */}
          <div className="ll-nav-links">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={closeMenus}
                className={
                  location.pathname === link.path ? "active" : ""
                }
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* LOGIN / USER DROPDOWN */}
          <div className="ll-login-wrapper">
            <button
              type="button"
              className="ll-login-button"
              onClick={() => setLoginOpen((previous) => !previous)}
              aria-expanded={loginOpen}
            >
              <span className="ll-login-avatar">
                <UserRound size={20} />
              </span>

              <span>{user ? user.name : "Login"}</span>

              <ChevronDown
                size={17}
                className="ll-login-chevron"
              />
            </button>

            {loginOpen && (
              <div className="ll-login-dropdown">
                {user ? (
                  <>
                    <div className="ll-account-heading">
                      <span className="ll-account-heading-icon">
                        <Gift size={22} />
                      </span>

                      <span>
                        <strong>Your Account</strong>
                        <small>Account information</small>
                      </span>
                    </div>

                    <div className="ll-account-user">
                      <span className="ll-account-user-icon">
                        <UserRound size={24} />
                      </span>

                      <span>
                        <strong>{user.name}</strong>
                        <small>{user.role}</small>
                      </span>
                    </div>

                    <button
                      type="button"
                      className="ll-auth-menu-action"
                      onClick={handleLogoutRequest}
                    >
                      <LogOut size={19} />
                      <span>Logout</span>
                    </button>

                    <p className="ll-account-footer">
                      One Platform, Multiple Shops, Unlimited Rewards.
                    </p>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="ll-login-option"
                      onClick={openRoleSelection}
                    >
                      <span className="ll-dropdown-icon">
                        <UserRound size={21} />
                      </span>

                      <span className="ll-dropdown-content">
                        <strong>Login</strong>
                        <small>Access Your Account</small>
                      </span>
                    </button>

                    <Link
                      to="/register"
                      className="ll-login-option"
                      onClick={closeMenus}
                    >
                      <span className="ll-dropdown-icon register-icon">
                        <Gift size={21} />
                      </span>

                      <span className="ll-dropdown-content">
                        <strong>Create Account</strong>
                        <small>Join Loyal LukKha</small>
                      </span>
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            className="ll-mobile-toggle"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={27} /> : <Menu size={27} />}
          </button>
        </div>

        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <div className="ll-mobile-menu">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={closeMenus}
                className={
                  location.pathname === link.path ? "active" : ""
                }
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <button
                type="button"
                className="ll-mobile-login"
                onClick={handleLogoutRequest}
              >
                <LogOut size={19} />
                Logout
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="ll-mobile-login"
                  onClick={openRoleSelection}
                >
                  <UserRound size={19} />
                  Login
                </button>

                <Link
                  to="/register"
                  onClick={closeMenus}
                  className="ll-mobile-login"
                >
                  <Gift size={19} />
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </nav>

      {/* ROLE SELECTION POPUP */}
      {roleModalOpen && (
        <div
          className="role-modal-overlay"
          onClick={() => setRoleModalOpen(false)}
        >
          <div
            className="role-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="role-modal-close"
              onClick={() => setRoleModalOpen(false)}
              aria-label="Close"
            >
              <X size={21} />
            </button>

            <div className="role-modal-heading-icon">
              <Gift size={27} />
            </div>

            <h2>Welcome to Loyal LukKha!</h2>

            <p className="role-modal-subtitle">
              Select your account type to continue.
            </p>

            <div className="role-options">
              {roles.map((role) => {
                const Icon = role.icon;
                const active = selectedRole === role.name;

                return (
                  <button
                    type="button"
                    key={role.name}
                    className={`role-option ${active ? "selected" : ""}`}
                    onClick={() => setSelectedRole(role.name)}
                  >
                    <span className="role-option-icon">
                      <Icon size={23} />
                    </span>

                    <span className="role-option-text">
                      <strong>{role.name}</strong>
                      <small>{role.description}</small>
                    </span>

                    <span className="role-option-check">
                      {active && <CheckCircle size={21} />}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="role-continue-button"
              onClick={continueToLogin}
            >
              Continue to Login
            </button>

            <p className="role-modal-note">
              Choose the account type you registered with.
            </p>
          </div>
        </div>
      )}

      {/* LOGOUT CONFIRMATION POPUP */}
      {logoutConfirmOpen && (
        <div
          className="logout-modal-overlay"
          onClick={cancelLogout}
        >
          <div
            className="logout-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-confirm-title"
          >
            <button
              type="button"
              className="logout-modal-close"
              onClick={cancelLogout}
              aria-label="Close"
            >
              <X size={21} />
            </button>

            <div className="logout-modal-icon">
              <LogOut size={31} />
            </div>

            <h2 id="logout-confirm-title">Logout Confirmation</h2>

            <p>
              Are you sure you want to logout from your Loyal LukKha
              account?
            </p>

            <div className="logout-modal-actions">
              <button
                type="button"
                className="logout-cancel-button"
                onClick={cancelLogout}
              >
                Cancel
              </button>

              <button
                type="button"
                className="logout-confirm-button"
                onClick={confirmLogout}
              >
                <LogOut size={17} />
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOGOUT SUCCESS POPUP */}
      {logoutSuccessOpen && (
        <div
          className="logout-modal-overlay"
          onClick={backToHome}
        >
          <div
            className="logout-success-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-success-title"
          >
            <button
              type="button"
              className="logout-success-close"
              onClick={() => setLogoutSuccessOpen(false)}
              aria-label="Close"
            >
              <X size={21} />
            </button>

            <div className="logout-success-icon">
              <CheckCircle size={43} />
            </div>

            <h2 id="logout-success-title">
              Logged Out Successfully!
            </h2>

            <p>
              You have safely logged out of Loyal LukKha.
              Thank you for visiting us!
            </p>

            <button
              type="button"
              className="logout-home-button"
              onClick={backToHome}
            >
              Back to Home
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
