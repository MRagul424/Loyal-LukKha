import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, Cake, CalendarDays, Check, CheckCircle, Coffee, CreditCard, Gift, History, LayoutDashboard,
  MapPin, PartyPopper, Percent, QrCode, Receipt, Sparkles, Star, Target, TriangleAlert, UserRound, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  POINTS_PER_STAMP, REWARD_OPTIONS, STAMPS_FOR_REWARD, chooseReward, collectReward,
  getCustomerLoyalty, getCustomerRewards, getCustomerTransactions, getRewardOption,
} from "../utils/loyaltyStore";
import { formatDate, formatNumber, greeting, todayLabel } from "../utils/format";
import DashboardShell from "../components/dashboard/DashboardShell";
import { ActionTile, Empty, LiveBadge, Panel, ProfileView, QrArt, RulesStrip, Stat, TrendChart, TxRow } from "../components/dashboard/ui";
import StampCard from "../components/StampCard";
import ConfirmDialog from "../components/ConfirmDialog";
import Confetti from "../components/Confetti";

const TOTAL_STAMPS = STAMPS_FOR_REWARD;

const navigation = [
  { name: "Dashboard", short: "Home", icon: LayoutDashboard },
  { name: "My Loyalty Card", short: "Card", icon: CreditCard },
  { name: "My Rewards", short: "Rewards", icon: Gift },
  { name: "Transactions", short: "History", icon: History },
  { name: "My Profile", short: "Profile", icon: UserRound },
];

const rewardIcons = { "free-drink": Coffee, "free-treat": Cake, discount: Percent, special: PartyPopper };

function CustomerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [scanOpen, setScanOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("All Branches");
  const [loyalty, setLoyalty] = useState({ points: 0, stamps: 0, stampProgress: 0 });
  const [transactions, setTransactions] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [notice, setNotice] = useState(null);
  const [collectId, setCollectId] = useState(null);
  const [celebrate, setCelebrate] = useState(null);

  const email = user?.email;

  const refresh = useCallback(() => {
    if (!email) {
      setLoyalty({ points: 0, stamps: 0, stampProgress: 0 });
      setTransactions([]);
      setRewards([]);
      return;
    }
    const l = getCustomerLoyalty(email);
    const points = Number(l?.points || 0);
    setLoyalty({
      points,
      stamps: Number(l?.stamps || 0),
      stampProgress: Number.isFinite(Number(l?.stampProgress)) ? Number(l.stampProgress) : points % POINTS_PER_STAMP,
    });
    setTransactions(getCustomerTransactions(email));
    setRewards(getCustomerRewards(email));
  }, [email]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    const me = String(email || "").trim().toLowerCase();
    const onLoyalty = (e) => {
      const updated = e.detail?.email;
      if (!updated || updated.trim().toLowerCase() === me) refresh();
    };
    const onStorage = (e) => {
      if (!e.key || e.key.startsWith("loyalLukkha")) refresh();
    };
    const onVisible = () => document.visibilityState === "visible" && refresh();
    window.addEventListener("loyaltyUpdated", onLoyalty);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("loyaltyUpdated", onLoyalty);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh, email]);

  const branches = useMemo(() => ["All Branches", ...new Set(transactions.map((t) => t.branch).filter(Boolean))], [transactions]);
  const visible = useMemo(
    () => (selectedBranch === "All Branches" ? transactions : transactions.filter((t) => t.branch === selectedBranch)),
    [transactions, selectedBranch]
  );
  const ready = rewards.filter((r) => r.status === "Ready");
  const collected = rewards.filter((r) => r.status === "Collected");

  const go = (name) => {
    setActiveTab(name);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleChoose = (rewardId, choice) => {
    const res = chooseReward({ email, rewardId, choice });
    setNotice({ type: res.success ? "ok" : "error", message: res.message });
    refresh();
  };
  const requestCollect = (rewardId) => {
    const reward = rewards.find((r) => r.id === rewardId);
    if (!reward?.choice) {
      setNotice({ type: "error", message: "Choose your reward first, then mark it as collected." });
      return;
    }
    setCollectId(rewardId);
  };
  const confirmCollect = () => {
    const res = collectReward({ email, rewardId: collectId });
    setCollectId(null);
    if (res.success) {
      setNotice(null);
      setCelebrate(res);
    } else {
      setNotice({ type: "error", message: res.message });
    }
    refresh();
  };

  const stamps = loyalty.stamps;
  const toNext = Math.max(0, TOTAL_STAMPS - stamps);
  const progressPct = Math.min(100, (stamps / TOTAL_STAMPS) * 100);
  const toStampPoints = POINTS_PER_STAMP - loyalty.stampProgress;
  const firstName = user?.name?.split(" ")[0] || "there";
  const pendingOption = collectId ? getRewardOption(rewards.find((r) => r.id === collectId)?.choice) : null;

  const BranchSelect = (
    <label className="select-pill">
      <MapPin size={17} />
      <select value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} aria-label="Branch">
        {branches.map((b) => (<option key={b}>{b}</option>))}
      </select>
    </label>
  );

  const titles = {
    Dashboard: [`${greeting()}, ${firstName}!`, "Here is your loyalty summary."],
    "My Loyalty Card": ["My Loyalty Card", "Show this card at the counter."],
    "My Rewards": ["My Rewards", "Choose and collect your rewards."],
    Transactions: ["Transactions", "Points and stamps recorded for you."],
    "My Profile": ["My Profile", "Your Loyal LukKha membership."],
  };

  const noticeBox = notice && (
    <p className={`alert ${notice.type === "error" ? "alert-error" : "alert-ok"}`} role="status">
      {notice.type === "error" ? <TriangleAlert size={18} /> : <CheckCircle size={18} />} {notice.message}
    </p>
  );

  /* ---------------- Dashboard ---------------- */
  const dashboard = (
    <>
      {ready.length > 0 && (
        <div className="reward-banner">
          <Confetti count={22} />
          <span className="gift-glow"><Gift size={30} /></span>
          <div>
            <h3>Reward unlocked!</h3>
            <p>
              You have {ready.length} {ready.length === 1 ? "reward" : "rewards"} ready. Choose any one and collect it at the counter.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => go("My Rewards")}>
            <Sparkles size={18} /> Choose reward
          </button>
        </div>
      )}

      <div className="hero-card-row">
        <div className="loyalty-hero">
          <div className="lh-copy">
            <span className="chip chip-glass"><CalendarDays size={15} /> {todayLabel()}</span>
            <h2>{formatNumber(loyalty.points)} <small>points</small></h2>
            <div className="lh-progress" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL_STAMPS} aria-valuenow={Math.min(stamps, TOTAL_STAMPS)}>
              <span style={{ width: `${progressPct}%` }} />
            </div>
            <div className="lh-meta">
              <span>{Math.min(stamps, TOTAL_STAMPS)} of {TOTAL_STAMPS} stamps</span>
              <span>{stamps >= TOTAL_STAMPS ? "Reward ready!" : `${toNext} to go`}</span>
            </div>
            <p>
              {stamps >= TOTAL_STAMPS
                ? "You have enough stamps for a reward. Open My Rewards to choose it."
                : `${toStampPoints} more points to your next stamp.`}
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setScanOpen(true)}>
              <QrCode size={18} /> Show my QR
            </button>
          </div>
          <StampCard filled={Math.min(stamps, TOTAL_STAMPS)} total={TOTAL_STAMPS} name="Your loyalty stamps" className="lh-card" />
        </div>
      </div>

      <RulesStrip />

      <div className="action-grid">
        <ActionTile icon={QrCode} tone="sky" title="Show my QR" text="Scan at the counter" onClick={() => setScanOpen(true)} />
        <ActionTile icon={CreditCard} tone="purple" title="My loyalty card" text="See all your stamps" onClick={() => go("My Loyalty Card")} />
        <ActionTile icon={Gift} tone="navy" title="My rewards" text="Choose and collect" onClick={() => go("My Rewards")} />
        <ActionTile icon={History} tone="deep" title="Transactions" text="Every update, in order" onClick={() => go("Transactions")} />
      </div>

      <div className="stat-grid">
        <Stat icon={Star} label="Total points" value={formatNumber(loyalty.points)} tone="sky" />
        <Stat icon={Coffee} label="Stamps collected" value={formatNumber(stamps)} hint={`of ${TOTAL_STAMPS} per reward`} tone="navy" />
        <Stat icon={Gift} label="Rewards ready" value={ready.length} tone="purple" />
        <Stat icon={Target} label="Rewards collected" value={collected.length} tone="deep" />
      </div>

      <div className="grid-2">
        <Panel
          icon={Receipt}
          title="Recent activity"
          text="Your latest loyalty updates."
          action={<span className="head-actions"><LiveBadge /><button type="button" className="link-btn" onClick={() => go("Transactions")}>View all</button></span>}
        >
          {transactions.length ? (
            <ul className="tx-list">{transactions.slice(0, 5).map((t) => (<TxRow tx={t} key={t.id} />))}</ul>
          ) : (
            <Empty icon={Receipt} title="No activity yet" text="Your stamps and points will appear here after your first visit." />
          )}
        </Panel>

        <Panel icon={BarChart3} title="This week" text="Your last 7 days of activity.">
          <TrendChart transactions={transactions} />
        </Panel>
      </div>
    </>
  );

  /* ---------------- Loyalty card ---------------- */
  const cardPage = (
    <div className="grid-2 card-page">
      <Panel className="card-big">
        <StampCard filled={Math.min(stamps, TOTAL_STAMPS)} total={TOTAL_STAMPS} name="Your loyalty stamps" />
        <p className="muted center">
          {stamps >= TOTAL_STAMPS ? "Card complete! Open My Rewards to choose your reward." : `${toNext} more ${toNext === 1 ? "stamp" : "stamps"} to go.`}
        </p>
        <div className="stamp-meter">
          <div><span style={{ width: `${loyalty.stampProgress}%` }} /></div>
          <small>{loyalty.stampProgress} / {POINTS_PER_STAMP} points to your next stamp</small>
        </div>
      </Panel>
      <Panel title="Your QR code" text="Show this to the staff when you pay.">
        <div className="qr-box"><QrArt value={user?.email || "loyal-lukkha"} /></div>
        <ul className="kv">
          <li><span>Member</span><strong>{user?.name}</strong></li>
          <li><span>Email</span><strong>{user?.email}</strong></li>
          <li><span>Points</span><strong>{formatNumber(loyalty.points)}</strong></li>
        </ul>
      </Panel>
    </div>
  );

  /* ---------------- Rewards ---------------- */
  const rewardsPage = (
    <>
      <RulesStrip />
      {noticeBox}

      <div className="grid-2 rewards-top">
        <Panel icon={Target} title="Next reward" text={`Collect ${TOTAL_STAMPS} stamps to unlock a reward.`}>
          <div className="ring-wrap">
            <div className="ring" style={{ "--p": Math.min(100, (stamps / TOTAL_STAMPS) * 100) }}>
              <div><b>{Math.min(stamps, TOTAL_STAMPS)}</b><small>of {TOTAL_STAMPS}</small></div>
            </div>
          </div>
          <p className="muted center">{ready.length ? "Reward unlocked! Choose it on the right." : `${toStampPoints} more points to your next stamp.`}</p>
        </Panel>

        <Panel icon={Gift} title="Ready to collect" text="Choose any one reward, then collect it.">
          {ready.length ? (
            <div className="ready-list">
              {ready.map((reward) => (
                <article className="reward-ready" key={reward.id}>
                  <Confetti count={16} />
                  <header>
                    <span className="gift-glow"><Gift size={28} /></span>
                    <div>
                      <h4>Reward unlocked!</h4>
                      <p>You collected {TOTAL_STAMPS} stamps. Choose any one reward.</p>
                    </div>
                  </header>

                  <div className="reward-options" role="radiogroup" aria-label="Choose your reward">
                    {REWARD_OPTIONS.map((o) => {
                      const Icon = rewardIcons[o.id];
                      const on = reward.choice === o.id;
                      return (
                        <button type="button" key={o.id} role="radio" aria-checked={on} className={`reward-option ${on ? "on" : ""}`} onClick={() => handleChoose(reward.id, o.id)}>
                          <span><Icon size={22} /></span>
                          <strong>{o.title}</strong>
                          <small>{o.text}</small>
                          {on && <i className="ro-check"><Check size={14} /></i>}
                        </button>
                      );
                    })}
                  </div>

                  <footer>
                    <div className="status-switch" role="radiogroup" aria-label="Reward status">
                      <button type="button" role="radio" aria-checked="true" className="on"><i /> Ready to collect</button>
                      <button type="button" role="radio" aria-checked="false" onClick={() => requestCollect(reward.id)}><Check size={15} /> Collected</button>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={() => requestCollect(reward.id)}>
                      <Gift size={18} /> Collect reward
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <Empty icon={Gift} title="No reward ready yet" text={`Collect ${TOTAL_STAMPS} stamps and a reward unlocks automatically.`} />
          )}
        </Panel>
      </div>

      <Panel icon={CheckCircle} title="Collected rewards" text="Your reward history.">
        {collected.length ? (
          <ul className="reward-history">
            {collected.map((r) => {
              const option = getRewardOption(r.choice);
              const Icon = rewardIcons[r.choice] || Gift;
              return (
                <li key={r.id}>
                  <span className="rh-ico"><Icon size={20} /></span>
                  <div>
                    <strong>{option?.title || "Reward"}</strong>
                    <small>Collected {formatDate(r.collectedAt)}</small>
                  </div>
                  <span className="status-pill done"><Check size={14} /> Collected</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty icon={CheckCircle} title="Nothing collected yet" text="Rewards you collect will be listed here." />
        )}
      </Panel>
    </>
  );

  /* ---------------- Transactions ---------------- */
  const transactionsPage = (
    <Panel icon={History} title="All transactions" text="Points and stamps recorded for your account." action={BranchSelect}>
      {visible.length ? (
        <ul className="tx-list">{visible.map((t) => (<TxRow tx={t} key={t.id} />))}</ul>
      ) : (
        <Empty icon={Receipt} title="No transactions" text="No transactions available for this branch." />
      )}
    </Panel>
  );

  const profilePage = (
    <ProfileView
      user={user}
      roleLabel="Loyalty member"
      stats={[
        { label: "Points", value: formatNumber(loyalty.points) },
        { label: "Stamps", value: formatNumber(stamps) },
        { label: "Rewards collected", value: collected.length },
      ]}
    />
  );

  const pages = { Dashboard: dashboard, "My Loyalty Card": cardPage, "My Rewards": rewardsPage, Transactions: transactionsPage, "My Profile": profilePage };
  const [title, subtitle] = titles[activeTab];

  return (
    <>
      <DashboardShell layout="top" roleLabel="Customer" nav={navigation} active={activeTab} onNav={go} user={user} onLogout={handleLogout} title={title} subtitle={subtitle} profileTab="My Profile">
        {pages[activeTab]}
      </DashboardShell>

      {scanOpen && (
        <div className="modal-overlay" onClick={() => setScanOpen(false)}>
          <div className="modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setScanOpen(false)} aria-label="Close"><X size={18} /></button>
            <h3>Your QR code</h3>
            <p>Show this to the staff when you pay.</p>
            <div className="qr-box"><QrArt value={user?.email || "loyal-lukkha"} size={230} /></div>
            <strong className="qr-name">{user?.name}</strong>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(collectId)}
        icon={Gift}
        title="Mark reward as collected?"
        text={`${pendingOption?.title || "Your reward"} will be marked as collected and ${TOTAL_STAMPS} stamps will be used up.`}
        confirmLabel="Yes, collected"
        cancelLabel="Not yet"
        onCancel={() => setCollectId(null)}
        onConfirm={confirmCollect}
      />

      <ConfirmDialog
        open={Boolean(celebrate)}
        icon={PartyPopper}
        tone="ok"
        confetti
        title="Reward collected!"
        text={celebrate ? `Enjoy your ${celebrate.reward.title.toLowerCase()}. Your stamps were reset to ${celebrate.loyalty.stamps}.` : ""}
        confirmLabel="Awesome"
        hideCancel
        onCancel={() => setCelebrate(null)}
        onConfirm={() => setCelebrate(null)}
      />
    </>
  );
}

export default CustomerDashboard;
