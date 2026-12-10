import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, Cake, CalendarDays, Check, CheckCircle, Coffee, CreditCard, Gift, History, LayoutDashboard,
  MapPin, PartyPopper, Percent, QrCode, Receipt, Sparkles, Star, Target, TriangleAlert, UserRound, X,
} from "lucide-react";
import { useAuth } from "../context/useAuth";
import {
  POINTS_PER_STAMP, REWARD_OPTIONS, STAMPS_FOR_REWARD, chooseReward, collectReward,
  getCustomerBranchCards, getCustomerRewards, getCustomerTransactions, getRewardOption,
} from "../utils/loyaltyStore";
import { formatDate, formatNumber, greeting, todayLabel, txLabel, txMeta } from "../utils/format";
import DashboardShell from "../components/dashboard/DashboardShell";
import { ActionTile, Empty, LiveBadge, Panel, ProfileView, QrArt, RulesStrip, Stat, TrendChart, TxRow } from "../components/dashboard/ui";
import StampCard from "../components/StampCard";
import ConfirmDialog from "../components/ConfirmDialog";
import Confetti from "../components/Confetti";

const TOTAL_STAMPS = STAMPS_FOR_REWARD;

const navigation = [
  { name: "Dashboard", short: "Home", icon: LayoutDashboard },
  { name: "My Loyalty Card", short: "Cards", icon: CreditCard },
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
  const [branchCards, setBranchCards] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [notice, setNotice] = useState(null);
  const [collectId, setCollectId] = useState(null);
  const [celebrate, setCelebrate] = useState(null);

  const email = user?.email;

  const refresh = useCallback(() => {
    if (!email) {
      setBranchCards([]);
      setTransactions([]);
      setRewards([]);
      return;
    }
    setBranchCards(getCustomerBranchCards(email));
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

  const branchNames = useMemo(
    () => ["All Branches", ...branchCards.map((b) => b.branch)],
    [branchCards]
  );

  const visibleTx = useMemo(
    () => (selectedBranch === "All Branches" ? transactions : transactions.filter((t) => t.branch === selectedBranch)),
    [transactions, selectedBranch]
  );

  const visibleRewards = useMemo(
    () => (selectedBranch === "All Branches" ? rewards : rewards.filter((r) => r.branch === selectedBranch)),
    [rewards, selectedBranch]
  );

  const ready = visibleRewards.filter((r) => r.status === "Ready");
  const collected = visibleRewards.filter((r) => r.status === "Collected");
  const allReady = rewards.filter((r) => r.status === "Ready");
  const allCollected = rewards.filter((r) => r.status === "Collected");

  const activeCard = useMemo(() => {
    if (selectedBranch !== "All Branches") {
      return branchCards.find((b) => b.branch === selectedBranch) || branchCards[0] || { branch: selectedBranch, points: 0, stamps: 0, stampProgress: 0 };
    }
    const sorted = [...branchCards].sort((a, b) => (b.stamps - a.stamps) || (b.points - a.points));
    return sorted[0] || { branch: "Chennai Branch", points: 0, stamps: 0, stampProgress: 0 };
  }, [branchCards, selectedBranch]);

  const totalPoints = useMemo(() => {
    if (selectedBranch !== "All Branches") return Number(activeCard?.points) || 0;
    return branchCards.reduce((s, b) => s + (Number(b.points) || 0), 0);
  }, [branchCards, selectedBranch, activeCard]);

  const totalStamps = useMemo(() => {
    if (selectedBranch !== "All Branches") return Number(activeCard?.stamps) || 0;
    return branchCards.reduce((s, b) => s + (Number(b.stamps) || 0), 0);
  }, [branchCards, selectedBranch, activeCard]);

  const notifications = useMemo(() => {
    const rewardNotifs = allReady.map((r) => ({
      id: `n-${r.id}`,
      title: `Reward ready at ${r.branch}`,
      text: "Collect 10 stamps reward exclusively at this branch.",
      time: r.createdAt,
      tone: "ok",
    }));
    const txNotifs = transactions.slice(0, 4).map((t) => {
      const m = txMeta(t);
      return {
        id: `n-${t.id}`,
        title: `${txLabel(t.type)} (${t.branch || "Branch"})`,
        text: `${m.isAdd ? "+" : "-"}${t.amount} ${m.unit} · ${t.reason || "Loyalty update"}`,
        time: t.date,
        tone: "sky",
      };
    });
    return [...rewardNotifs, ...txNotifs].slice(0, 6);
  }, [allReady, transactions]);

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

  const heroStamps = Number(activeCard?.stamps) || 0;
  const heroProgress = Number(activeCard?.stampProgress) || 0;
  const toNext = Math.max(0, TOTAL_STAMPS - heroStamps);
  const progressPct = Math.min(100, (heroStamps / TOTAL_STAMPS) * 100);
  const toStampPoints = POINTS_PER_STAMP - heroProgress;
  const firstName = user?.name?.split(" ")[0] || "there";
  const pendingReward = collectId ? rewards.find((r) => r.id === collectId) : null;
  const pendingOption = pendingReward ? getRewardOption(pendingReward.choice) : null;

  const BranchSelect = (
    <label className="select-pill">
      <MapPin size={17} />
      <select value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} aria-label="Filter by branch">
        {branchNames.map((b) => (<option key={b}>{b}</option>))}
      </select>
    </label>
  );

  const renderBranchCardsGrid = () => (
    <div className="branch-cards-grid">
      {branchCards.map((card) => {
        const bStamps = Number(card.stamps) || 0;
        const bPoints = Number(card.points) || 0;
        const bProg = Number(card.stampProgress) || 0;
        const bReady = rewards.filter((r) => r.branch === card.branch && r.status === "Ready").length;
        const bCollected = rewards.filter((r) => r.branch === card.branch && r.status === "Collected").length;
        const stampsToNext = Math.max(0, TOTAL_STAMPS - (bStamps % TOTAL_STAMPS || (bStamps >= TOTAL_STAMPS ? TOTAL_STAMPS : 0)));

        return (
          <article className={`branch-loyalty-card ${selectedBranch === card.branch ? "active" : ""}`} key={card.branch}>
            <div className="blc-head">
              <span className="branch-badge"><MapPin size={14} /> {card.branch}</span>
              {bReady > 0 ? (
                <button type="button" className="status-pill ready" onClick={() => { setSelectedBranch(card.branch); go("My Rewards"); }}>
                  <i /> {bReady} reward{bReady > 1 ? "s" : ""} ready
                </button>
              ) : (
                <span className="blc-collected">{bCollected} redeemed</span>
              )}
            </div>

            <StampCard filled={Math.min(bStamps, TOTAL_STAMPS)} total={TOTAL_STAMPS} name={`${card.branch} Loyalty`} compact />

            <div className="blc-metrics">
              <div>
                <small>Points</small>
                <strong>{formatNumber(bPoints)}</strong>
              </div>
              <div>
                <small>Stamps</small>
                <strong>{formatNumber(bStamps)}</strong>
              </div>
              <div>
                <small>To reward</small>
                <strong>{bReady > 0 ? "Ready!" : `${stampsToNext} left`}</strong>
              </div>
            </div>

            <div className="stamp-meter">
              <div><span style={{ width: `${bProg}%` }} /></div>
              <small>{bProg} / {POINTS_PER_STAMP} points to next stamp at {card.branch}</small>
            </div>
          </article>
        );
      })}
    </div>
  );

  const titles = {
    Dashboard: [`${greeting()}, ${firstName}!`, "Separate loyalty balances and rewards for each cafe branch."],
    "My Loyalty Card": ["My Loyalty Cards", "Show your QR at the counter. Each branch tracks its own stamps."],
    "My Rewards": ["My Rewards", "Rewards are earned and redeemed per branch."],
    Transactions: ["Transactions", "Branch-wise points and stamps recorded for your account."],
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
      {allReady.length > 0 && (
        <div className="reward-banner">
          <Confetti count={22} />
          <span className="gift-glow"><Gift size={30} /></span>
          <div>
            <h3>Reward unlocked!</h3>
            <p>
              You have {allReady.length} {allReady.length === 1 ? "reward" : "rewards"} ready across{" "}
              {[...new Set(allReady.map((r) => r.branch))].join(", ")}. Redeem each reward at the branch where it was earned.
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => go("My Rewards")}>
            <Sparkles size={18} /> View rewards
          </button>
        </div>
      )}

      <div className="hero-card-row">
        <div className="loyalty-hero">
          <div className="lh-copy">
            <div className="lh-top-chips">
              <span className="chip chip-glass"><CalendarDays size={15} /> {todayLabel()}</span>
              <span className="chip chip-glass"><MapPin size={15} /> {activeCard.branch}</span>
            </div>
            <h2>{formatNumber(totalPoints)} <small>{selectedBranch === "All Branches" ? "total points" : `pts · ${activeCard.branch}`}</small></h2>
            <div className="lh-progress" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL_STAMPS} aria-valuenow={Math.min(heroStamps, TOTAL_STAMPS)}>
              <span style={{ width: `${progressPct}%` }} />
            </div>
            <div className="lh-meta">
              <span>{activeCard.branch}: {Math.min(heroStamps, TOTAL_STAMPS)} of {TOTAL_STAMPS} stamps</span>
              <span>{heroStamps >= TOTAL_STAMPS ? "Reward ready!" : `${toNext} to go`}</span>
            </div>
            <p>
              {heroStamps >= TOTAL_STAMPS
                ? `You unlocked a reward at ${activeCard.branch}. Open My Rewards to choose and redeem it there.`
                : `${toStampPoints} more points at ${activeCard.branch} to earn your next stamp.`}
            </p>
            <div className="lh-actions">
              <button type="button" className="btn btn-primary" onClick={() => setScanOpen(true)}>
                <QrCode size={18} /> Show my QR
              </button>
              {BranchSelect}
            </div>
          </div>
          <StampCard filled={Math.min(heroStamps, TOTAL_STAMPS)} total={TOTAL_STAMPS} name={`${activeCard.branch} stamps`} className="lh-card" />
        </div>
      </div>

      <RulesStrip />

      <div className="action-grid">
        <ActionTile icon={QrCode} tone="sky" title="Show my QR" text="Scan at any branch counter" onClick={() => setScanOpen(true)} />
        <ActionTile icon={CreditCard} tone="purple" title="Branch cards" text="View each branch balance" onClick={() => go("My Loyalty Card")} />
        <ActionTile icon={Gift} tone="navy" title="My rewards" text="Choose & redeem per branch" onClick={() => go("My Rewards")} />
        <ActionTile icon={History} tone="deep" title="Transactions" text="Branch-wise history" onClick={() => go("Transactions")} />
      </div>

      <div className="stat-grid">
        <Stat icon={Star} label={selectedBranch === "All Branches" ? "Total points (all branches)" : `Points (${selectedBranch})`} value={formatNumber(totalPoints)} tone="sky" />
        <Stat icon={Coffee} label={selectedBranch === "All Branches" ? "Total stamps (all branches)" : `Stamps (${selectedBranch})`} value={formatNumber(totalStamps)} hint={`of ${TOTAL_STAMPS} per reward`} tone="navy" />
        <Stat icon={Gift} label="Rewards ready" value={ready.length} tone="purple" />
        <Stat icon={Target} label="Rewards collected" value={collected.length} tone="deep" />
      </div>

      <Panel
        icon={MapPin}
        title="Branch-wise loyalty cards"
        text="Points, stamps and rewards are tracked separately at each Loyal LukKha branch."
        action={BranchSelect}
      >
        {renderBranchCardsGrid()}
      </Panel>

      <div className="grid-2">
        <Panel
          icon={Receipt}
          title="Recent activity"
          text={selectedBranch === "All Branches" ? "Your latest updates across all branches." : `Updates at ${selectedBranch}.`}
          action={<span className="head-actions"><LiveBadge /><button type="button" className="link-btn" onClick={() => go("Transactions")}>View all</button></span>}
        >
          {visibleTx.length ? (
            <ul className="tx-list">{visibleTx.slice(0, 5).map((t) => (<TxRow tx={t} key={t.id} />))}</ul>
          ) : (
            <Empty icon={Receipt} title="No activity yet" text="Your stamps and points will appear here after your first branch visit." />
          )}
        </Panel>

        <Panel icon={BarChart3} title="This week" text="Your last 7 days of activity.">
          <TrendChart transactions={visibleTx} />
        </Panel>
      </div>
    </>
  );

  /* ---------------- Loyalty cards ---------------- */
  const cardPage = (
    <div className="stack">
      <div className="grid-2 card-page">
        <Panel title="Your member QR code" text="Show this same QR code when paying at any Loyal LukKha branch.">
          <div className="qr-box"><QrArt value={user?.email || "loyal-lukkha"} /></div>
          <ul className="kv">
            <li><span>Member</span><strong>{user?.name}</strong></li>
            <li><span>Email</span><strong>{user?.email}</strong></li>
            <li><span>Total points (all branches)</span><strong>{formatNumber(branchCards.reduce((s, b) => s + (Number(b.points) || 0), 0))}</strong></li>
          </ul>
        </Panel>

        <Panel className="card-big" title={`${activeCard.branch} card`} text="Select a branch to inspect its stamp progress." action={BranchSelect}>
          <StampCard filled={Math.min(heroStamps, TOTAL_STAMPS)} total={TOTAL_STAMPS} name={`${activeCard.branch} Loyalty`} />
          <p className="muted center" style={{ marginTop: 14 }}>
            {heroStamps >= TOTAL_STAMPS ? `Card complete at ${activeCard.branch}! Open My Rewards to redeem.` : `${toNext} more ${toNext === 1 ? "stamp" : "stamps"} to go at ${activeCard.branch}.`}
          </p>
          <div className="stamp-meter">
            <div><span style={{ width: `${heroProgress}%` }} /></div>
            <small>{heroProgress} / {POINTS_PER_STAMP} points to your next stamp</small>
          </div>
        </Panel>
      </div>

      <Panel icon={MapPin} title="All branch cards" text="Each branch maintains its own separate points, stamps and rewards.">
        {renderBranchCardsGrid()}
      </Panel>
    </div>
  );

  /* ---------------- Rewards ---------------- */
  const rewardsPage = (
    <>
      <RulesStrip />
      {noticeBox}

      <div className="grid-2 rewards-top">
        <Panel icon={Target} title="Branch stamp progress" text={`Collect ${TOTAL_STAMPS} stamps at a single branch to unlock a reward there.`} action={BranchSelect}>
          <div className="ring-wrap">
            <div className="ring" style={{ "--p": Math.min(100, (heroStamps / TOTAL_STAMPS) * 100) }}>
              <div><b>{Math.min(heroStamps, TOTAL_STAMPS)}</b><small>of {TOTAL_STAMPS}</small></div>
            </div>
          </div>
          <p className="muted center">
            <strong>{activeCard.branch}:</strong>{" "}
            {heroStamps >= TOTAL_STAMPS ? "Reward unlocked! Choose and redeem it at this branch." : `${toStampPoints} more points to your next stamp.`}
          </p>
        </Panel>

        <Panel icon={Gift} title="Ready to redeem" text="Each reward can only be redeemed at the branch where it was earned.">
          {ready.length ? (
            <div className="ready-list">
              {ready.map((reward) => (
                <article className="reward-ready" key={reward.id}>
                  <Confetti count={16} />
                  <header>
                    <span className="gift-glow"><Gift size={28} /></span>
                    <div>
                      <div className="reward-branch-row">
                        <span className="branch-badge"><MapPin size={13} /> Earned at {reward.branch}</span>
                        <span className="redeem-only-badge">Redeem only at {reward.branch}</span>
                      </div>
                      <h4>Reward unlocked!</h4>
                      <p>You collected {TOTAL_STAMPS} stamps at {reward.branch}. Choose any one reward.</p>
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
                      <button type="button" role="radio" aria-checked="true" className="on"><i /> Ready at {reward.branch}</button>
                      <button type="button" role="radio" aria-checked="false" onClick={() => requestCollect(reward.id)}><Check size={15} /> Collected</button>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={() => requestCollect(reward.id)}>
                      <Gift size={18} /> Redeem at {reward.branch}
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          ) : (
            <Empty icon={Gift} title="No reward ready yet" text={`Collect ${TOTAL_STAMPS} stamps at any branch and a reward unlocks for that branch automatically.`} />
          )}
        </Panel>
      </div>

      <Panel icon={CheckCircle} title="Collected rewards" text="Your branch-wise reward history.">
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
                    <small>{r.branch} · Collected {formatDate(r.collectedAt)}</small>
                  </div>
                  <span className="status-pill done"><Check size={14} /> Collected</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty icon={CheckCircle} title="Nothing collected yet" text="Rewards you collect will be listed here with their branch." />
        )}
      </Panel>
    </>
  );

  /* ---------------- Transactions ---------------- */
  const transactionsPage = (
    <Panel icon={History} title="All transactions" text="Points and stamps recorded per branch." action={BranchSelect}>
      {visibleTx.length ? (
        <ul className="tx-list">{visibleTx.map((t) => (<TxRow tx={t} key={t.id} />))}</ul>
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
        { label: "Total points", value: formatNumber(branchCards.reduce((s, b) => s + (Number(b.points) || 0), 0)) },
        { label: "Total stamps", value: formatNumber(branchCards.reduce((s, b) => s + (Number(b.stamps) || 0), 0)) },
        { label: "Rewards collected", value: allCollected.length },
      ]}
    />
  );

  const pages = { Dashboard: dashboard, "My Loyalty Card": cardPage, "My Rewards": rewardsPage, Transactions: transactionsPage, "My Profile": profilePage };
  const [title, subtitle] = titles[activeTab];

  return (
    <>
      <DashboardShell
        layout="top"
        roleLabel="Customer"
        notifications={notifications}
        allowClearNotifications={true}
        nav={navigation}
        active={activeTab}
        onNav={go}
        user={user}
        onLogout={handleLogout}
        title={title}
        subtitle={subtitle}
        profileTab="My Profile"
      >
        {pages[activeTab]}
      </DashboardShell>

      {scanOpen && (
        <div className="modal-overlay" onClick={() => setScanOpen(false)}>
          <div className="modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setScanOpen(false)} aria-label="Close"><X size={18} /></button>
            <h3>Your QR code</h3>
            <p>Show this to the staff at any Loyal LukKha branch when you pay.</p>
            <div className="qr-box"><QrArt value={user?.email || "loyal-lukkha"} size={230} /></div>
            <strong className="qr-name">{user?.name}</strong>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(collectId)}
        icon={Gift}
        title="Mark reward as collected?"
        text={
          pendingReward
            ? `${pendingOption?.title || "Your reward"} earned at ${pendingReward.branch} will be collected and ${TOTAL_STAMPS} stamps will be used from your ${pendingReward.branch} balance.`
            : ""
        }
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
        text={
          celebrate
            ? `Enjoy your ${celebrate.reward.title.toLowerCase()} at ${celebrate.branch}. 10 stamps have been used for your reward. Remaining stamps: ${celebrate.loyalty.stamps}.`
            : ""
        }
        confirmLabel="Awesome"
        hideCancel
        onCancel={() => setCelebrate(null)}
        onConfirm={() => setCelebrate(null)}
      />
    </>
  );
}

export default CustomerDashboard;
