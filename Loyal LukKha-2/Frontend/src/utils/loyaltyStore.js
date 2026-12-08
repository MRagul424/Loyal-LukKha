
const USERS_KEY = "loyalLukkhaUsers";
const LOYALTY_KEY = "loyalLukkhaLoyalty";
const TRANSACTIONS_KEY = "loyalLukkhaTransactions";
const REWARDS_KEY = "loyalLukkhaRewards";

// =====================================
// LOYALTY RULES
// 1 visit = 100 points · 100 points = 1 stamp · 10 stamps = 1 reward
// =====================================
export const POINTS_PER_VISIT = 100;
export const POINTS_PER_STAMP = 100;
export const STAMPS_FOR_REWARD = 10;

export const REWARD_OPTIONS = [
  { id: "free-drink", title: "Free drink", text: "A coffee, tea or cold drink on the house" },
  { id: "free-treat", title: "Free treat", text: "A pastry, cake slice or dessert" },
  { id: "discount", title: "Discount voucher", text: "Money off your next bill" },
  { id: "special", title: "Special offer", text: "A surprise perk from the shop" },
];

export const getRewardOption = (id) => REWARD_OPTIONS.find((o) => o.id === id) || null;

const readJSON = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const normalizeEmail = (email) =>
  String(email || "").trim().toLowerCase();

export const getRegisteredUsers = () => {
  const users = readJSON(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
};

export const getRegisteredCustomers = () =>
  getRegisteredUsers().filter(
    (user) => String(user.role || "").trim().toLowerCase() === "customer"
  );

export const getRegisteredStaff = () =>
  getRegisteredUsers().filter(
    (user) => String(user.role || "").trim().toLowerCase() === "staff"
  );

export const getRegisteredOwners = () =>
  getRegisteredUsers().filter((user) => {
    const role = String(user.role || "").trim().toLowerCase();
    return role === "cafe owner" || role === "owner";
  });

export const getLoyaltyRecords = () => {
  const savedRecords = readJSON(LOYALTY_KEY, {});
  const records =
    savedRecords && typeof savedRecords === "object"
      ? { ...savedRecords }
      : {};

  let changed = false;

  getRegisteredCustomers().forEach((customer) => {
    const email = normalizeEmail(customer.email);
    if (!email) return;

    if (!records[email]) {
      records[email] = {
        email,
        points: 0,
        stamps: 0,
        updatedAt: new Date().toISOString(),
      };
      changed = true;
    }
  });

  if (changed) {
    localStorage.setItem(LOYALTY_KEY, JSON.stringify(records));
  }

  return records;
};

export const getCustomerLoyalty = (email) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return null;

  const records = getLoyaltyRecords();

  return (
    records[normalizedEmail] || {
      email: normalizedEmail,
      points: 0,
      stamps: 0,
    }
  );
};

export const getLoyaltyTransactions = () => {
  const transactions = readJSON(TRANSACTIONS_KEY, []);
  return Array.isArray(transactions) ? transactions : [];
};

export const getCustomerTransactions = (email) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return [];

  return getLoyaltyTransactions().filter(
    (transaction) =>
      normalizeEmail(transaction.customerEmail) === normalizedEmail
  );
};

export const adjustCustomerLoyalty = ({
  email,
  staffName,
  staffId,
  type,
  amount,
  reason,
  branch,
}) => {
  const normalizedEmail = normalizeEmail(email);
  const value = Number(amount);

  if (!normalizedEmail || !Number.isSafeInteger(value) || value <= 0) {
    return {
      success: false,
      message: "Enter a valid customer and positive whole number.",
    };
  }

  const customer = getRegisteredCustomers().find(
    (item) => normalizeEmail(item.email) === normalizedEmail
  );

  if (!customer) {
    return {
      success: false,
      message: "Customer account not found.",
    };
  }

  const validTypes = [
    "add-points",
    "deduct-points",
    "add-stamps",
    "deduct-stamps",
  ];

  if (!validTypes.includes(type)) {
    return {
      success: false,
      message: "Invalid adjustment type.",
    };
  }

  const records = getLoyaltyRecords();

  const current = records[normalizedEmail] || {
    email: normalizedEmail,
    points: 0,
    stamps: 0,
  };

  const next = {
    ...current,
    points: Number(current.points) || 0,
    stamps: Number(current.stamps) || 0,
  };

  if (type === "add-points") {
    next.points += value;
  } else if (type === "deduct-points") {
    if (next.points < value) {
      return {
        success: false,
        message: "Customer does not have enough points.",
      };
    }
    next.points -= value;
  } else if (type === "add-stamps") {
    next.stamps += value;
  } else if (type === "deduct-stamps") {
    if (next.stamps < value) {
      return {
        success: false,
        message: "Customer does not have enough stamps.",
      };
    }
    next.stamps -= value;
  }

  next.updatedAt = new Date().toISOString();
  records[normalizedEmail] = next;

  const transaction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    customerEmail: normalizedEmail,
    customerName: customer.name || "Customer",
    staffName: staffName || "Staff",
    staffId: staffId || "",
    type,
    amount: value,
    reason: String(reason || "Staff adjustment").trim(),
    branch: String(branch || "Main Branch").trim(),
    date: new Date().toISOString(),
  };

  const transactions = getLoyaltyTransactions();

  localStorage.setItem(LOYALTY_KEY, JSON.stringify(records));
  localStorage.setItem(
    TRANSACTIONS_KEY,
    JSON.stringify([transaction, ...transactions])
  );

  window.dispatchEvent(
    new CustomEvent("loyaltyUpdated", {
      detail: {
        email: normalizedEmail,
        loyalty: next,
        transaction,
      },
    })
  );

  return {
    success: true,
    message: "Customer loyalty balance updated successfully.",
    loyalty: next,
    transaction,
  };
};

// =====================================
// REWARDS
// A reward is issued automatically for every 10 stamps. The customer
// chooses one reward, collects it, and 10 stamps are used up.
// =====================================
export const getRewards = () => {
  const rewards = readJSON(REWARDS_KEY, []);
  return Array.isArray(rewards) ? rewards : [];
};

const notify = (email, extra = {}) => {
  window.dispatchEvent(
    new CustomEvent("loyaltyUpdated", {
      detail: { email: normalizeEmail(email), ...extra },
    })
  );
};

// Keep the number of "Ready" rewards equal to floor(stamps / 10)
function syncRewards(email, stamps) {
  const key = normalizeEmail(email);
  if (!key) return getRewards();
  const all = getRewards();
  const ready = all.filter(
    (r) => normalizeEmail(r.email) === key && r.status === "Ready"
  );
  const needed = Math.floor((Number(stamps) || 0) / STAMPS_FOR_REWARD);
  let next = all;

  if (ready.length < needed) {
    const created = Array.from({ length: needed - ready.length }, () => ({
      id: `rw-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      email: key,
      choice: "",
      status: "Ready",
      createdAt: new Date().toISOString(),
      collectedAt: null,
    }));
    next = [...created, ...all];
  } else if (ready.length > needed) {
    // stamps were removed: drop the rewards that have no choice first
    const order = [...ready].sort((a, b) => Number(Boolean(a.choice)) - Number(Boolean(b.choice)));
    const drop = new Set(order.slice(0, ready.length - needed).map((r) => r.id));
    next = all.filter((r) => !drop.has(r.id));
  }

  if (next !== all) localStorage.setItem(REWARDS_KEY, JSON.stringify(next));
  return next;
}

export const syncAllRewards = () => {
  const records = getLoyaltyRecords();
  Object.values(records).forEach((r) => syncRewards(r.email, r.stamps));
  return getRewards();
};

export const getCustomerRewards = (email) => {
  const key = normalizeEmail(email);
  if (!key) return [];
  syncRewards(key, getCustomerLoyalty(key)?.stamps);
  return getRewards()
    .filter((r) => normalizeEmail(r.email) === key)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

export const chooseReward = ({ email, rewardId, choice }) => {
  const key = normalizeEmail(email);
  if (!getRewardOption(choice)) {
    return { success: false, message: "Please choose a valid reward." };
  }
  const all = getRewards();
  const reward = all.find(
    (r) => r.id === rewardId && normalizeEmail(r.email) === key && r.status === "Ready"
  );
  if (!reward) return { success: false, message: "Reward not found." };
  const next = all.map((r) => (r.id === rewardId ? { ...r, choice } : r));
  localStorage.setItem(REWARDS_KEY, JSON.stringify(next));
  notify(key);
  return { success: true, message: `${getRewardOption(choice).title} selected.` };
};

export const collectReward = ({ email, rewardId }) => {
  const key = normalizeEmail(email);
  const all = getRewards();
  const reward = all.find(
    (r) => r.id === rewardId && normalizeEmail(r.email) === key && r.status === "Ready"
  );
  if (!reward) return { success: false, message: "Reward not found or already collected." };
  if (!reward.choice) return { success: false, message: "Choose your reward first." };

  const records = getLoyaltyRecords();
  const current = records[key];
  const stamps = Number(current?.stamps) || 0;
  if (stamps < STAMPS_FOR_REWARD) {
    return { success: false, message: `You need ${STAMPS_FOR_REWARD} stamps to collect a reward.` };
  }

  const customer = getRegisteredCustomers().find((c) => normalizeEmail(c.email) === key);
  const option = getRewardOption(reward.choice);
  const nextLoyalty = { ...current, stamps: stamps - STAMPS_FOR_REWARD, updatedAt: new Date().toISOString() };
  records[key] = nextLoyalty;

  const transaction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    customerEmail: key,
    customerName: customer?.name || "Customer",
    staffName: "Customer",
    staffId: "",
    type: "deduct-stamps",
    amount: STAMPS_FOR_REWARD,
    reason: `Reward collected: ${option.title}`,
    branch: "Main Branch",
    date: new Date().toISOString(),
  };

  const collected = all.map((r) =>
    r.id === rewardId ? { ...r, status: "Collected", collectedAt: new Date().toISOString() } : r
  );

  localStorage.setItem(LOYALTY_KEY, JSON.stringify(records));
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([transaction, ...getLoyaltyTransactions()]));
  localStorage.setItem(REWARDS_KEY, JSON.stringify(collected));
  syncRewards(key, nextLoyalty.stamps);
  notify(key, { loyalty: nextLoyalty, transaction });

  return {
    success: true,
    message: `${option.title} collected. Your stamps were reset.`,
    reward: option,
    loyalty: nextLoyalty,
  };
};

// =====================================
// STAFF GIVES POINTS ONLY — stamps are calculated automatically
// every 100 points = 1 stamp
// =====================================
export const addCustomerPoints = ({ email, staffName, staffId, points, reason, branch }) => {
  const key = normalizeEmail(email);
  const value = Number(points);
  if (!key || !Number.isSafeInteger(value) || value <= 0) {
    return { success: false, message: "Enter a valid customer and a positive whole number of points." };
  }
  const customer = getRegisteredCustomers().find((c) => normalizeEmail(c.email) === key);
  if (!customer) return { success: false, message: "Customer account not found." };

  const records = getLoyaltyRecords();
  const current = records[key] || { email: key, points: 0, stamps: 0 };
  const startPoints = Number(current.points) || 0;
  const startProgress = Number.isFinite(Number(current.stampProgress))
    ? Number(current.stampProgress)
    : startPoints % POINTS_PER_STAMP;

  const progress = startProgress + value;
  const earnedStamps = Math.floor(progress / POINTS_PER_STAMP);

  const next = {
    ...current,
    points: startPoints + value,
    stamps: (Number(current.stamps) || 0) + earnedStamps,
    stampProgress: progress % POINTS_PER_STAMP,
    updatedAt: new Date().toISOString(),
  };
  records[key] = next;

  const now = new Date().toISOString();
  const base = {
    customerEmail: key,
    customerName: customer.name || "Customer",
    staffName: staffName || "Staff",
    staffId: staffId || "",
    branch: String(branch || "Main Branch").trim(),
    date: now,
  };
  const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const created = [];
  if (earnedStamps > 0) {
    created.push({
      ...base,
      id: uid(),
      type: "add-stamps",
      amount: earnedStamps,
      reason: `Auto stamps (${POINTS_PER_STAMP} points = 1 stamp)`,
    });
  }
  created.push({
    ...base,
    id: uid(),
    type: "add-points",
    amount: value,
    reason: String(reason || "Cafe visit").trim() || "Cafe visit",
  });

  localStorage.setItem(LOYALTY_KEY, JSON.stringify(records));
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([...created, ...getLoyaltyTransactions()]));
  const before = getRewards().filter((r) => normalizeEmail(r.email) === key && r.status === "Ready").length;
  const after = syncRewards(key, next.stamps).filter((r) => normalizeEmail(r.email) === key && r.status === "Ready").length;
  notify(key, { loyalty: next, transaction: created[0] });

  return {
    success: true,
    message:
      earnedStamps > 0
        ? `${value} points added. ${earnedStamps} ${earnedStamps === 1 ? "stamp" : "stamps"} added automatically.`
        : `${value} points added. ${POINTS_PER_STAMP - next.stampProgress} more points to the next stamp.`,
    loyalty: next,
    earnedStamps,
    newRewards: Math.max(0, after - before),
  };
};

// =====================================
// OWNER MANAGES STAFF
// =====================================
const saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

export const addStaffMember = ({ name, email, phone, staffId, password }) => {
  const cleanName = String(name || "").trim();
  const cleanEmail = normalizeEmail(email);
  const cleanId = String(staffId || "").trim();
  if (!cleanName || !cleanEmail || !cleanId || !password) {
    return { success: false, message: "Please fill in name, email, Staff ID and password." };
  }
  if (!cleanEmail.includes("@")) return { success: false, message: "Please enter a valid email address." };
  if (String(password).length < 6) return { success: false, message: "Password must contain at least 6 characters." };

  const users = getRegisteredUsers();
  if (users.some((u) => normalizeEmail(u.email) === cleanEmail)) {
    return { success: false, message: "This email is already registered." };
  }
  if (users.some((u) => String(u.staffId || "").trim().toLowerCase() === cleanId.toLowerCase())) {
    return { success: false, message: "This Staff ID is already in use." };
  }
  saveUsers([...users, { name: cleanName, email: cleanEmail, phone: String(phone || "").trim(), role: "Staff", staffId: cleanId, password }]);
  notify("");
  return { success: true, message: `${cleanName} was added to your team.` };
};

export const removeStaffMember = (staffId) => {
  const id = String(staffId || "").trim().toLowerCase();
  const users = getRegisteredUsers();
  const target = users.find((u) => String(u.role || "").toLowerCase() === "staff" && String(u.staffId || "").trim().toLowerCase() === id);
  if (!target) return { success: false, message: "Staff member not found." };
  saveUsers(users.filter((u) => u !== target));
  notify("");
  return { success: true, message: `${target.name} was removed from your team.` };
};
