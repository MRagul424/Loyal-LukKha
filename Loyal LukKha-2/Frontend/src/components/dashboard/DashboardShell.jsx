import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CheckCircle,
  Home,
  LogOut,
  MapPin,
  Sparkles,
  UserRound,
  Trash2,
} from "lucide-react";
import BrandLogo from "../BrandLogo";
import AccountMenu from "../AccountMenu";
import ConfirmDialog from "../ConfirmDialog";
import { formatDate, initialsOf } from "../../utils/format";


function NotificationBell({
  items = [],
  variant = "light",
  allowClear = false,
}) {
  const [open, setOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(0);
  const [clearedIds, setClearedIds] = useState([]);
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const visibleItems = items.filter(
    (item) => !clearedIds.includes(String(item.id))
  );

  const unread = Math.max(0, visibleItems.length - seenCount);

  const toggle = () => {
    setOpen((previous) => {
      const next = !previous;

      if (next) {
        setSeenCount(visibleItems.length);
      }

      return next;
    });
  };

  const clearAll = () => {
    setClearedIds((previous) => [
      ...new Set([
        ...previous,
        ...visibleItems.map((item) => String(item.id)),
      ]),
    ]);

    setSeenCount(0);
  };

  return (
    <div
      className={`notif ${variant} ${open ? "is-open" : ""}`}
      ref={ref}
    >
      <button
        type="button"
        className="notif-btn"
        onClick={toggle}
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={18} />

        {unread > 0 && (
          <span className="notif-dot">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="notif-pop" role="region" aria-label="Notifications">

          <header className="notif-header">
            <div>
              <strong>Notifications</strong>
              <span>{visibleItems.length} recent</span>
            </div>

            {allowClear && visibleItems.length > 0 && (
              <button
                type="button"
                className="notif-clear"
                onClick={clearAll}
              >
                <Trash2 size={15} />
                Clear All
              </button>
            )}
          </header>

          {visibleItems.length > 0 ? (
            <ul className="notif-list">
              {visibleItems.slice(0, 6).map((n) => (
                <li key={n.id} className="notif-item">
                  <span className={`ni ${n.tone || "sky"}`}>
                    {n.tone === "ok" ? (
                      <CheckCircle size={16} />
                    ) : (
                      <Sparkles size={16} />
                    )}
                  </span>

                  <div>
                    <strong>{n.title}</strong>
                    <small>{n.text}</small>
                    {n.time && <em>{formatDate(n.time)}</em>}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="notif-empty">
              <span className="notif-empty-icon">
                <CheckCircle size={28} />
              </span>

              <strong>All caught up!</strong>
              <p>
                You have no notifications right now.
                New updates will appear here.
              </p>
            </div>
          )}

        </div>
      )}
    </div>
  );
}


/* Shared dashboard layout.
   layout="side" (default): navy sidebar + top bar  (Staff, Owner)
   layout="top":            navigation in the top bar (Customer)
   On phones both use a bottom tab bar.
   Logging out always asks for confirmation first. */
export default function DashboardShell({
  roleLabel,
  branchBadge = "",
  notifications = [],
  allowClearNotifications = false,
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
              <NotificationBell
  items={notifications}
  variant="glass"
  allowClear={allowClearNotifications}
/>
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
        <div className="side-badges">
          <div className="side-role">{roleLabel}</div>
          {branchBadge && (
            <div className="side-branch">
              <MapPin size={13} /> {branchBadge}
            </div>
          )}
        </div>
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
              <small>{branchBadge || user?.email || user?.staffId}</small>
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
            {branchBadge && (
              <span className="top-branch-pill">
                <MapPin size={14} /> {branchBadge}
              </span>
            )}
            {actions}
            <NotificationBell
  items={notifications}
  variant="light"
  allowClear={allowClearNotifications}
/>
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
