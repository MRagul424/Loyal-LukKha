import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, Coffee, Coins, Gift, IdCard, LogOut, Mail, MapPin, Phone, Search, ShieldCheck, Star, UserRound } from "lucide-react";
import Particles from "../Particles";
import { ArtSide } from "../HeroArt";
import { formatDate, formatNumber, greeting, initialsOf, todayLabel, txLabel, txMeta } from "../../utils/format";

/* Animated count-up (skipped for people who prefer reduced motion). */
function useCountUp(target, duration = 1000) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setN(target));
      return () => cancelAnimationFrame(id);
    }
    let raf;
    const start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / duration);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return n;
}

export function Stat({ icon: Icon, label, value, hint, tone = "sky" }) {
  const raw = String(value).replace(/,/g, "");
  const numeric = /^\d+$/.test(raw) ? Number(raw) : null;
  const animated = useCountUp(numeric ?? 0);
  const shown = numeric === null ? value : formatNumber(animated);
  return (
    <div className={`stat stat-${tone}`}>
      <span className="stat-ico"><Icon size={22} /></span>
      <div>
        <small>{label}</small>
        <b>{shown}</b>
        {hint && <em>{hint}</em>}
      </div>
    </div>
  );
}

export function Panel({ title, text, action, icon: Icon, children, className = "" }) {
  return (
    <section className={`panel ${className}`.trim()}>
      {(title || action) && (
        <header className="panel-head">
          <div className="panel-title">
            {Icon && <span className="panel-ico"><Icon size={20} /></span>}
            <div>
              {title && <h3>{title}</h3>}
              {text && <p>{text}</p>}
            </div>
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Empty({ icon: Icon, title, text, action }) {
  return (
    <div className="empty-state">
      <span><Icon size={30} /></span>
      <h4>{title}</h4>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search…" }) {
  return (
    <label className="search-box">
      <Search size={18} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  );
}

export function TxRow({ tx, showWho = false }) {
  const { isStamp, isAdd, unit } = txMeta(tx);
  return (
    <li className="tx-row">
      <span className={`tx-ico ${isAdd ? "up" : "down"}`}>
        {isStamp ? <Coffee size={18} /> : <Star size={18} />}
      </span>
      <div className="tx-main">
        <strong>{showWho ? tx.customerName || "Customer" : tx.branch || "Branch"}</strong>
        <small>
          {txLabel(tx.type)} · {tx.reason || "Loyalty adjustment"}
          {showWho && tx.branch ? ` · ${tx.branch}` : ""}
          {showWho && tx.staffName ? ` · by ${tx.staffName}` : ""}
        </small>
        <small className="tx-date">{formatDate(tx.date)}</small>
      </div>
      <b className={isAdd ? "plus" : "minus"}>
        {isAdd ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
        {isAdd ? "+" : "-"}{tx.amount} {unit}
      </b>
    </li>
  );
}

/* Table that turns into a stack of cards on phones (uses data-label). */
export function DataTable({ columns, rows, rowKey, empty }) {
  if (!rows.length) return empty;
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>{columns.map((c) => (<th key={c.key}>{c.label}</th>))}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={rowKey ? rowKey(row, i) : i}>
              {columns.map((c) => (
                <td key={c.key} data-label={c.label}>
                  {c.render ? c.render(row) : row[c.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* Deterministic QR-style pattern generated from text (visual only). */
export function QrArt({ value = "loyal-lukkha", size = 220 }) {
  const n = 21;
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619) >>> 0;
  const rnd = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296);
  const finder = (x, y) => (
    <g key={`f${x}${y}`}>
      <rect x={x} y={y} width="7" height="7" fill="#0B1F4B" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" fill="#0B1F4B" />
    </g>
  );
  const cells = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const inFinder = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inFinder && rnd() > 0.5) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0B1F4B" />);
    }
  return (
    <svg className="qr-art" width={size} height={size} viewBox={`-1 -1 ${n + 2} ${n + 2}`} role="img" aria-label="QR code">
      <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#fff" />
      {cells}
      {finder(0, 0)}
      {finder(n - 7, 0)}
      {finder(0, n - 7)}
    </svg>
  );
}

export function Donut({ gradient, total, label = "Transactions" }) {
  return (
    <div className="donut" style={{ background: gradient }} role="img" aria-label={`${total} ${label}`}>
      <div className="donut-hole">
        <b>{total}</b>
        <small>{label}</small>
      </div>
    </div>
  );
}

/* ---------- Premium blocks ---------- */

export function WelcomeBanner({ name, text, actions, art, side = "r" }) {
  return (
    <section className="welcome">
      <div className="welcome-bg" aria-hidden="true">
        <i className="wb1" />
        <i className="wb2" />
      </div>
      <div className="welcome-copy">
        <span className="chip chip-glass"><CalendarDays size={15} /> {todayLabel()}</span>
        <h2>{greeting()}, <span className="grad">{name}</span></h2>
        <p>{text}</p>
        {actions && <div className="welcome-actions">{actions}</div>}
      </div>
      <ArtSide name={art} side={side} />
    </section>
  );
}

export function ActionTile({ icon: Icon, title, text, onClick, tone = "sky" }) {
  return (
    <button type="button" className={`action-tile tone-${tone}`} onClick={onClick}>
      <span className="action-ico"><Icon size={24} /></span>
      <span className="action-text">
        <strong>{title}</strong>
        <small>{text}</small>
      </span>
      <ArrowRight size={20} className="action-arrow" />
    </button>
  );
}

export function LiveBadge() {
  return (
    <span className="live"><i /> Live</span>
  );
}

/* Last 7 days of real loyalty activity (adds vs deductions). */
export function TrendChart({ transactions }) {
  const days = useMemo(() => {
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      out.push({ time: d.getTime(), label: d.toLocaleDateString("en-IN", { weekday: "short" }), add: 0, deduct: 0, today: i === 0 });
    }
    transactions.forEach((t) => {
      const d = new Date(t.date);
      d.setHours(0, 0, 0, 0);
      const slot = out.find((x) => x.time === d.getTime());
      if (!slot) return;
      if (t.type?.startsWith("add-")) slot.add += 1;
      else slot.deduct += 1;
    });
    return out;
  }, [transactions]);

  const max = Math.max(1, ...days.map((d) => d.add + d.deduct));
  const total = days.reduce((s, d) => s + d.add + d.deduct, 0);
  const H = 150;

  return (
    <div className="trend-wrap">
      <div className="trend" role="img" aria-label={`${total} updates in the last 7 days`}>
        {days.map((d, i) => (
          <div className={`trend-col ${d.today ? "today" : ""}`} key={d.time} title={`${d.label}: ${d.add} added, ${d.deduct} deducted`}>
            <div className="trend-stack" style={{ height: H }}>
              {d.deduct > 0 && <i className="trend-seg deduct" style={{ height: Math.max(8, (d.deduct / max) * H), "--i": i }} />}
              {d.add > 0 && <i className="trend-seg add" style={{ height: Math.max(8, (d.add / max) * H), "--i": i }} />}
              {d.add + d.deduct === 0 && <i className="trend-seg none" style={{ height: 6, "--i": i }} />}
            </div>
            <span>{d.label}</span>
          </div>
        ))}
      </div>
      <div className="trend-legend">
        <span><i className="dot add" /> Added</span>
        <span><i className="dot deduct" /> Deducted</span>
        <strong>{total} {total === 1 ? "update" : "updates"} this week</strong>
      </div>
    </div>
  );
}

/* Ranked customers by points. */
export function TopList({ rows, empty }) {
  if (!rows.length) return empty;
  const max = Math.max(1, ...rows.map((r) => r.points));
  return (
    <ol className="toplist">
      {rows.map((r, i) => (
        <li key={r.email}>
          <span className={`rank r${i + 1}`}>{i + 1}</span>
          <span className="who2">
            <i>{initialsOf(r.name)}</i>
            <span>
              <strong>{r.name}</strong>
              <small>{formatNumber(r.stamps)} stamps</small>
            </span>
          </span>
          <div className="top-meter">
            <b>{formatNumber(r.points)} pts</b>
            <span className="bar"><i style={{ width: `${(r.points / max) * 100}%` }} /></span>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* Centred profile card — same layout for Customer, Staff and Owner. */

export function ProfileView({
  user,
  roleLabel,
  stats = [],
  onLogout,
}) {
  const roleClass =
    roleLabel.toLowerCase().includes("owner")
      ? "owner"
      : roleLabel.toLowerCase().includes("staff")
        ? "staff"
        : "customer";

  const details = [
    {
      icon: UserRound,
      label: "Full name",
      value: user?.name || "Not available",
    },
    {
      icon: Mail,
      label: "Email address",
      value: user?.email || "Not available",
    },
    {
      icon: Phone,
      label: "Phone number",
      value: user?.phone || "Not provided",
    },
    ...(user?.staffId
      ? [{
          icon: IdCard,
          label: "Staff ID",
          value: user.staffId,
        }]
      : []),
    ...(user?.branch
      ? [{
          icon: MapPin,
          label: "Assigned branch",
          value: user.branch,
        }]
      : []),
    {
      icon: ShieldCheck,
      label: "Account type",
      value: roleLabel,
    },
  ];

  return (
    <div className={`profile-stage profile-${roleClass}`}>
      <div className="profile-card">

        <div className="profile-hero" aria-hidden="true">
          <Particles count={12} />
          <i />
          <i />
          <span className="profile-hero-text">
            LOYAL LUKKHA
          </span>
        </div>

        <div className="profile-id">

          <span className="profile-avatar">
            {initialsOf(user?.name)}
            <em className="online" />
          </span>

          <span className="profile-welcome">
            YOUR ACCOUNT
          </span>

          <h2>{user?.name || "Loyal LukKha User"}</h2>

          <span className={`chip profile-role-${roleClass}`}>
            <ShieldCheck size={14} />
            {roleLabel}
          </span>

          <p className="profile-description">
            Welcome to your Loyal LukKha profile.
            Manage and view your account information here.
          </p>
        </div>

        {stats.length > 0 && (
          <div className="profile-stats">
            {stats.map((s, index) => (
              <div
                key={s.label}
                className="profile-stat-card"
                style={{ "--profile-delay": `${index * 0.1}s` }}
              >
                <b>{s.value}</b>
                <small>{s.label}</small>
              </div>
            ))}
          </div>
        )}

        <div className="profile-section-heading">
          <h3>Personal Information</h3>
          <p>Your registered account details</p>
        </div>

        <ul className="profile-grid">
          {details.map((d, index) => {
            const Icon = d.icon;

            return (
              <li
                key={d.label}
                style={{ "--profile-delay": `${index * 0.07}s` }}
              >
                <span className="pi">
                  <Icon size={21} />
                </span>

                <div>
                  <small>{d.label}</small>
                  <strong>{d.value}</strong>
                </div>
              </li>
            );
          })}
        </ul>

        {onLogout && (
          <button
            type="button"
            className="btn btn-outline profile-logout"
            onClick={onLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        )}

      </div>
    </div>
  );
}


/* The three loyalty rules, shown to customers and staff. */
export function RulesStrip() {
  const rules = [
    { icon: Coffee, big: "1 visit", small: "= 100 points", tone: "sky" },
    { icon: Coins, big: "100 points", small: "= 1 stamp", tone: "purple" },
    { icon: Gift, big: "10 stamps", small: "= 1 reward", tone: "navy" },
  ];
  return (
    <div className="rules-strip">
      {rules.map((r, i) => {
        const Icon = r.icon;
        return (
          <div className={`rule tone-${r.tone}`} key={r.big} style={{ "--i": i }}>
            <span><Icon size={22} /></span>
            <div>
              <b>{r.big}</b>
              <small>{r.small}</small>
            </div>
          </div>
        );
      })}
    </div>
  );
}
