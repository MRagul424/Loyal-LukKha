import { useState } from "react";
import { Home, LogOut, UserRound } from "lucide-react";
import BrandLogo from "../BrandLogo";
import AccountMenu from "../AccountMenu";
import ConfirmDialog from "../ConfirmDialog";
import { initialsOf } from "../../utils/format";

/* Shared dashboard layout.
   layout="side" (default): navy sidebar + top bar  (Staff, Owner)
   layout="top":            navigation in the top bar (Customer)
   On phones both use a bottom tab bar.
   Logging out always asks for confirmation first. */
export default function DashboardShell({
  roleLabel,
  nav,
  active,
  onNav,
  user,
  onLogout,
  title,
  subtitle,
  actions,
  profileTab,
  layout = "side",
  children,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const requestLogout = () => setConfirmOpen(true);

  const menuActions = [
    profileTab ? { label: "My Profile", icon: UserRound, onClick: () => onNav(profileTab) } : null,
    { label: "Back to website", icon: Home, to: "/" },
  ].filter(Boolean);

  const accountMenu = (
    <AccountMenu
      user={user}
      roleLabel={roleLabel}
      variant={layout === "top" ? "glass" : "light"}
      actions={menuActions}
      onLogout={requestLogout}
    />
  );

  const bg = (
    <div className="dash-bg" aria-hidden="true">
      <i /><i /><i /><i />
    </div>
  );

  const tabbar = (
    <nav className="dash-tabbar" aria-label="Dashboard">
      {nav.map((item) => {
        const Icon = item.icon;
        return (
          <button type="button" key={item.name} className={active === item.name ? "on" : ""} onClick={() => onNav(item.name)}>
            <Icon size={22} />
            <span>{item.short || item.name}</span>
          </button>
        );
      })}
    </nav>
  );

  const logoutDialog = (
    <ConfirmDialog
      open={confirmOpen}
      icon={LogOut}
      tone="danger"
      title="Log out of your account?"
      text="You will need to login again to continue."
      confirmLabel="Yes, logout"
      cancelLabel="Stay logged in"
      onCancel={() => setConfirmOpen(false)}
      onConfirm={() => {
        setConfirmOpen(false);
        onLogout();
      }}
    />
  );

  /* ---------- Navigation in the top bar (Customer) ---------- */
  if (layout === "top") {
    return (
      <div className="dash dash-topnav">
        {bg}
        <header className="dnav">
          <div className="container dnav-bar">
            <BrandLogo tone="light" />
            <nav className="dnav-links" aria-label="Dashboard">
              {nav.map((item) => {
                const Icon = item.icon;
                return (
                  <button type="button" key={item.name} className={active === item.name ? "on" : ""} onClick={() => onNav(item.name)} aria-current={active === item.name ? "page" : undefined}>
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>
            <div className="dnav-actions">
              {actions}
              {accountMenu}
            </div>
          </div>
        </header>

        <main className="container dnav-main">
          <div className="dnav-intro">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {children}
        </main>

        {tabbar}
        {logoutDialog}
      </div>
    );
  }

  /* ---------- Sidebar layout (Staff, Owner) ---------- */
  return (
    <div className="dash">
      {bg}
      <aside className="dash-side">
        <BrandLogo tone="light" />
        <div className="side-role">{roleLabel}</div>
        <nav aria-label="Dashboard">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button type="button" key={item.name} className={active === item.name ? "on" : ""} onClick={() => onNav(item.name)} aria-current={active === item.name ? "page" : undefined}>
                <Icon size={20} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
        <div className="side-foot">
          <button type="button" className="side-user" onClick={() => profileTab && onNav(profileTab)}>
            <span className="avatar">{initialsOf(user?.name)}</span>
            <div>
              <strong>{user?.name || "User"}</strong>
              <small>{user?.email || user?.staffId}</small>
            </div>
          </button>
          <button type="button" className="side-logout" onClick={requestLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <header className="dash-top">
          <div className="dash-title">
            <BrandLogo tone="dark" className="dash-mobile-brand" />
            <div>
              <h1>{title}</h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
          </div>
          <div className="dash-top-actions">
            {actions}
            {accountMenu}
          </div>
        </header>

        <main className="dash-content">{children}</main>
      </div>

      {tabbar}
      {logoutDialog}
    </div>
  );
}
