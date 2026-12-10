import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, IdCard, LogOut, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { initialsOf } from "../utils/format";

/* Profile pop-down used in the public navbar and in every dashboard.
   actions: [{ label, icon, to?, onClick? }] */
export default function AccountMenu({ user, roleLabel, variant = "glass", actions = [], onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const initials = initialsOf(user?.name);
  const rows = [
    { icon: Mail, label: "Email", value: user?.email },
    user?.phone ? { icon: Phone, label: "Phone", value: user.phone } : null,
    user?.staffId ? { icon: IdCard, label: "Staff ID", value: user.staffId } : null,
    user?.branch ? { icon: MapPin, label: "Assigned Branch", value: user.branch } : null,
  ].filter(Boolean);

  return (
    <div className={`account ${variant} ${open ? "is-open" : ""}`} ref={ref}>
      <button type="button" className="account-btn" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="menu">
        <span className="avatar">{initials}</span>
        <span className="account-name">{user?.name}</span>
        <ChevronDown size={16} className="chev" />
      </button>

      {open && (
        <div className="acct-pop" role="menu">
          <div className="acct-cover" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="acct-id">
            <span className="acct-avatar">
              {initials}
              <em className="online" />
            </span>
            <strong>{user?.name}</strong>
            <span className="acct-role">
              <ShieldCheck size={14} /> {roleLabel}
            </span>
          </div>

          {rows.length > 0 && (
            <ul className="acct-details">
              {rows.map((r) => {
                const Icon = r.icon;
                return (
                  <li key={r.label}>
                    <span><Icon size={16} /></span>
                    <div>
                      <small>{r.label}</small>
                      <strong>{r.value}</strong>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="acct-actions">
            {actions.map((a) => {
              const Icon = a.icon;
              const body = (
                <>
                  <span className="ai"><Icon size={18} /></span>
                  {a.label}
                </>
              );
              return a.to ? (
                <Link key={a.label} to={a.to} className="acct-item" role="menuitem" onClick={() => setOpen(false)}>
                  {body}
                </Link>
              ) : (
                <button
                  type="button"
                  key={a.label}
                  className="acct-item"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    a.onClick?.();
                  }}
                >
                  {body}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="acct-logout"
            onClick={() => {
              setOpen(false);
              onLogout?.();
            }}
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
