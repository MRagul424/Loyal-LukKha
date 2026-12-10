const USERS_KEY = "loyalLukkhaUsers";
const LOYALTY_KEY = "loyalLukkhaLoyalty";
const TRANSACTIONS_KEY = "loyalLukkhaTransactions";
const REWARDS_KEY = "loyalLukkhaRewards";
const BRANCHES_KEY = "loyalLukkhaBranches";

// =====================================
// LOYALTY RULES
// 1 visit = 100 points · 100 points = 1 stamp · 10 stamps = 1 reward
// =====================================
export const POINTS_PER_VISIT = 100;
export const POINTS_PER_STAMP = 100;
export const STAMPS_FOR_REWARD = 10;

export const DEFAULT_BRANCHES = [
  { id: "br-chennai", name: "Chennai Branch", city: "Chennai", address: "Anna Nagar, Chennai" },
  { id: "br-bangalore", name: "Bangalore Branch", city: "Bangalore", address: "Indiranagar, Bangalore" },
  { id: "br-coimbatore", name: "Coimbatore Branch", city: "Coimbatore", address: "RS Puram, Coimbatore" },
];

export const REWARD_OPTIONS = [
  { id: "free-drink", title: "Free drink", text: "A coffee, tea or cold drink on the house" },
  { id: "free-treat", title: "Free treat", text: "A pastry, cake slice or dessert" },
  { id: "discount", title: "Discount voucher", text: "Money off your next bill" },
  { id: "special", title: "Special offer", text: "A surprise perk from the branch" },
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

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
const normalizeBranch = (branch) => String(branch || "").trim();
const branchKeyOf = (branch) => normalizeBranch(branch).toLowerCase();

const notify = (email = "", extra = {}) => {
  window.dispatchEvent(
    new CustomEvent("loyaltyUpdated", {
      detail: { email: normalizeEmail(email), ...extra },
    })
  );
};

// =====================================
// BRANCHES (ONE CAFE, MULTIPLE BRANCHES)
// =====================================
export const getBranches = () => {
  const saved = readJSON(BRANCHES_KEY, null);
  if (Array.isArray(saved) && saved.length > 0) {
    return saved;
  }
  const seeded = DEFAULT_BRANCHES.map((b) => ({
    ...b,
    createdAt: new Date().toISOString(),
  }));
  localStorage.setItem(BRANCHES_KEY, JSON.stringify(seeded));
  return seeded;
};

export const getBranchNames = () => getBranches().map((b) => b.name);

export const addBranch = ({ name, city, address }) => {
  const cleanName = normalizeBranch(name);
  const cleanCity = String(city || "").trim();
  const cleanAddress = String(address || "").trim();

  if (!cleanName) {
    return { success: false, message: "Please enter a branch name." };
  }

  const branches = getBranches();
  if (branches.some((b) => branchKeyOf(b.name) === branchKeyOf(cleanName))) {
    return { success: false, message: `${cleanName} already exists.` };
  }

  const nextBranch = {
    id: `br-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    city: cleanCity || cleanName.replace(/\s*branch$/i, "").trim(),
    address: cleanAddress,
    createdAt: new Date().toISOString(),
  };

  const next = [...branches, nextBranch];
  localStorage.setItem(BRANCHES_KEY, JSON.stringify(next));
  notify("", { branch: nextBranch.name });

  return {
    success: true,
    message: `${cleanName} added to your cafe branches.`,
    branch: nextBranch,
  };
};

export const removeBranch = (branchName) => {
  const key = branchKeyOf(branchName);
  const branches = getBranches();
  if (branches.length <= 1) {
    return { success: false, message: "At least one branch must remain active." };
  }
  const target = branches.find((b) => branchKeyOf(b.name) === key || b.id === branchName);
  if (!target) {
    return { success: false, message: "Branch not found." };
  }
  const assignedStaff = getRegisteredStaff().filter(
    (s) => branchKeyOf(s.branch) === branchKeyOf(target.name)
  );
  if (assignedStaff.length > 0) {
    return {
      success: false,
      message: `Reassign or remove the ${assignedStaff.length} staff member(s) in ${target.name} first.`,
    };
  }
  const next = branches.filter((b) => b.id !== target.id);
  localStorage.setItem(BRANCHES_KEY, JSON.stringify(next));
  notify("");
  return { success: true, message: `${target.name} was removed.` };
};

// =====================================
// USERS
// =====================================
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

export const resolveStaffBranch = (user) => {
  const direct = normalizeBranch(user?.branch);
  if (direct) return direct;
  const staffList = getRegisteredStaff();
  const match = staffList.find(
    (s) =>
      (user?.staffId && String(s.staffId || "").trim().toLowerCase() === String(user.staffId).trim().toLowerCase()) ||
      (user?.email && normalizeEmail(s.email) === normalizeEmail(user.email))
  );
  return normalizeBranch(match?.branch);
};

// =====================================
// BRANCH-WISE LOYALTY RECORDS
// =====================================
const emptyBranchBalance = (branch) => ({
  branch,
  points: 0,
  stamps: 0,
  stampProgress: 0,
  updatedAt: null,
});

const sanitizeCustomerRecord = (email, raw) => {
  const branches = {};
  if (raw?.branches && typeof raw.branches === "object") {
    Object.entries(raw.branches).forEach(([branchName, data]) => {
      const cleanName = normalizeBranch(data?.branch || branchName);
      if (!cleanName) return;
      const pts = Math.max(0, Number(data?.points) || 0);
      const st = Math.max(0, Number(data?.stamps) || 0);
      const prog = Number.isFinite(Number(data?.stampProgress))
        ? Math.max(0, Number(data.stampProgress) % POINTS_PER_STAMP)
        : pts % POINTS_PER_STAMP;
      branches[cleanName] = {
        branch: cleanName,
        points: pts,
        stamps: st,
        stampProgress: prog,
        updatedAt: data?.updatedAt || null,
      };
    });
  }
  return {
    email,
    branches,
    updatedAt: raw?.updatedAt || new Date().toISOString(),
  };
};

export const getLoyaltyRecords = () => {
  const savedRecords = readJSON(LOYALTY_KEY, {});
  const raw =
    savedRecords && typeof savedRecords === "object"
      ? { ...savedRecords }
      : {};

  const records = {};
  let changed = false;

  Object.entries(raw).forEach(([key, value]) => {
    const email = normalizeEmail(value?.email || key);
    if (!email) return;
    const sanitized = sanitizeCustomerRecord(email, value);
    records[email] = sanitized;
    if (!value?.branches) changed = true;
  });

  getRegisteredCustomers().forEach((customer) => {
    const email = normalizeEmail(customer.email);
    if (!email) return;
    if (!records[email]) {
      records[email] = sanitizeCustomerRecord(email, null);
      changed = true;
    }
  });

  if (changed) {
    localStorage.setItem(LOYALTY_KEY, JSON.stringify(records));
  }

  return records;
};

const findBranchEntry = (branchesObj, branchName) => {
  const targetKey = branchKeyOf(branchName);
  if (!targetKey || !branchesObj) return null;
  const exact = branchesObj[branchName];
  if (exact) return exact;
  const matchedKey = Object.keys(branchesObj).find((k) => branchKeyOf(k) === targetKey);
  return matchedKey ? branchesObj[matchedKey] : null;
};

export const getCustomerBranchLoyalty = (email, branch) => {
  const normalizedEmail = normalizeEmail(email);
  const cleanBranch = normalizeBranch(branch);
  if (!normalizedEmail || !cleanBranch) {
    return emptyBranchBalance(cleanBranch);
  }
  const records = getLoyaltyRecords();
  const rec = records[normalizedEmail];
  return findBranchEntry(rec?.branches, cleanBranch) || emptyBranchBalance(cleanBranch);
};

export const getCustomerBranchCards = (email) => {
  const normalizedEmail = normalizeEmail(email);
  const knownNames = getBranchNames();
  if (!normalizedEmail) {
    return knownNames.map((name) => emptyBranchBalance(name));
  }

  const records = getLoyaltyRecords();
  const rec = records[normalizedEmail];
  const branchesMap = rec?.branches || {};

  const seen = new Map();
  knownNames.forEach((name) => {
    const entry = findBranchEntry(branchesMap, name) || emptyBranchBalance(name);
    seen.set(branchKeyOf(name), { ...entry, branch: name });
  });

  Object.entries(branchesMap).forEach(([name, entry]) => {
    const key = branchKeyOf(name);
    if (!seen.has(key)) {
      seen.set(key, { ...entry, branch: name });
    }
  });

  return Array.from(seen.values());
};

export const getCustomerLoyalty = (email, branch = "") => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return null;

  if (normalizeBranch(branch)) {
    return getCustomerBranchLoyalty(normalizedEmail, branch);
  }

  const cards = getCustomerBranchCards(normalizedEmail);
  const points = cards.reduce((s, c) => s + (Number(c.points) || 0), 0);
  const stamps = cards.reduce((s, c) => s + (Number(c.stamps) || 0), 0);
  return {
    email: normalizedEmail,
    points,
    stamps,
    stampProgress: 0,
    branches: cards,
  };
};

// =====================================
// TRANSACTIONS
// =====================================
export const getLoyaltyTransactions = (branch = "") => {
  const transactions = readJSON(TRANSACTIONS_KEY, []);
  const list = Array.isArray(transactions) ? transactions : [];
  const cleanBranch = normalizeBranch(branch);
  if (!cleanBranch || cleanBranch === "All Branches") return list;
  const target = branchKeyOf(cleanBranch);
  return list.filter((t) => branchKeyOf(t.branch) === target);
};

export const getCustomerTransactions = (email, branch = "") => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return [];

  return getLoyaltyTransactions(branch).filter(
    (transaction) => normalizeEmail(transaction.customerEmail) === normalizedEmail
  );
};

// =====================================
// MANUAL LOYALTY ADJUSTMENT (BRANCH-SCOPED + SYNC REWARDS)
// =====================================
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
  const cleanBranch = normalizeBranch(branch);
  const value = Number(amount);

  if (!cleanBranch) {
    return {
      success: false,
      message: "Branch assignment is required to update loyalty balance.",
    };
  }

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
  const customerRecord = records[normalizedEmail] || sanitizeCustomerRecord(normalizedEmail, null);
  const current = findBranchEntry(customerRecord.branches, cleanBranch) || emptyBranchBalance(cleanBranch);

  const nextBranch = {
    ...current,
    branch: cleanBranch,
    points: Number(current.points) || 0,
    stamps: Number(current.stamps) || 0,
    stampProgress: Number.isFinite(Number(current.stampProgress))
      ? Number(current.stampProgress)
      : (Number(current.points) || 0) % POINTS_PER_STAMP,
  };

  if (type === "add-points") {
    const progress = nextBranch.stampProgress + value;
    const autoStamps = Math.floor(progress / POINTS_PER_STAMP);
    nextBranch.points += value;
    nextBranch.stamps += autoStamps;
    nextBranch.stampProgress = progress % POINTS_PER_STAMP;
  } else if (type === "deduct-points") {
    if (nextBranch.points < value) {
      return {
        success: false,
        message: `Customer does not have enough points at ${cleanBranch}.`,
      };
    }
    nextBranch.points -= value;
    nextBranch.stampProgress = nextBranch.points % POINTS_PER_STAMP;
  } else if (type === "add-stamps") {
    nextBranch.stamps += value;
  } else if (type === "deduct-stamps") {
    if (nextBranch.stamps < value) {
      return {
        success: false,
        message: `Customer does not have enough stamps at ${cleanBranch}.`,
      };
    }
    nextBranch.stamps -= value;
  }

  const now = new Date().toISOString();
  nextBranch.updatedAt = now;
  customerRecord.branches[cleanBranch] = nextBranch;
  customerRecord.updatedAt = now;
  records[normalizedEmail] = customerRecord;

  const transaction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    customerEmail: normalizedEmail,
    customerName: customer.name || "Customer",
    staffName: staffName || "Staff",
    staffId: staffId || "",
    type,
    amount: value,
    reason: String(reason || "Staff adjustment").trim(),
    branch: cleanBranch,
    date: now,
  };

  const transactions = getLoyaltyTransactions();

  localStorage.setItem(LOYALTY_KEY, JSON.stringify(records));
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([transaction, ...transactions]));

  // Issue 3 fix: Always synchronize rewards after manual loyalty adjustments
  syncRewards(normalizedEmail, cleanBranch, nextBranch.stamps);

  notify(normalizedEmail, {
    branch: cleanBranch,
    loyalty: nextBranch,
    transaction,
  });

  return {
    success: true,
    message: `Customer loyalty balance updated for ${cleanBranch}.`,
    loyalty: nextBranch,
    transaction,
  };
};

// =====================================
// BRANCH-WISE REWARDS
// A reward is issued automatically for every 10 stamps earned at a branch,
// and can only be redeemed at that same branch.
// =====================================
export const getRewards = (branch = "") => {
  const rewards = readJSON(REWARDS_KEY, []);
  const list = Array.isArray(rewards) ? rewards : [];
  const cleanBranch = normalizeBranch(branch);
  if (!cleanBranch || cleanBranch === "All Branches") return list;
  const target = branchKeyOf(cleanBranch);
  return list.filter((r) => branchKeyOf(r.branch) === target);
};

// Keep the number of "Ready" rewards for (email, branch) equal to floor(stamps / 10)
function syncRewards(email, branch, stamps) {
  const key = normalizeEmail(email);
  const cleanBranch = normalizeBranch(branch);
  if (!key || !cleanBranch) return getRewards();
  const bKey = branchKeyOf(cleanBranch);

  const all = getRewards();
  const ready = all.filter(
    (r) =>
      normalizeEmail(r.email) === key &&
      branchKeyOf(r.branch) === bKey &&
      r.status === "Ready"
  );
  const needed = Math.floor((Number(stamps) || 0) / STAMPS_FOR_REWARD);
  let next = all;

  if (ready.length < needed) {
    const created = Array.from({ length: needed - ready.length }, () => ({
      id: `rw-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      email: key,
      branch: cleanBranch,
      choice: "",
      status: "Ready",
      createdAt: new Date().toISOString(),
      collectedAt: null,
    }));
    next = [...created, ...all];
  } else if (ready.length > needed) {
    const order = [...ready].sort((a, b) => Number(Boolean(a.choice)) - Number(Boolean(b.choice)));
    const drop = new Set(order.slice(0, ready.length - needed).map((r) => r.id));
    next = all.filter((r) => !drop.has(r.id));
  }

  if (next !== all) localStorage.setItem(REWARDS_KEY, JSON.stringify(next));
  return next;
}

export const syncAllRewards = (branchFilter = "") => {
  const records = getLoyaltyRecords();
  Object.values(records).forEach((rec) => {
    Object.values(rec.branches || {}).forEach((b) => {
      syncRewards(rec.email, b.branch, b.stamps);
    });
  });
  return getRewards(branchFilter);
};

export const getCustomerRewards = (email, branch = "") => {
  const key = normalizeEmail(email);
  if (!key) return [];
  const cards = getCustomerBranchCards(key);
  cards.forEach((c) => syncRewards(key, c.branch, c.stamps));
  return getRewards(branch)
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
  notify(key, { branch: reward.branch });
  return { success: true, message: `${getRewardOption(choice).title} selected for ${reward.branch}.` };
};

export const collectReward = ({ email, rewardId, branch = "", staffName = "", staffId = "" }) => {
  const key = normalizeEmail(email);
  const all = getRewards();
  const reward = all.find(
    (r) => r.id === rewardId && normalizeEmail(r.email) === key && r.status === "Ready"
  );
  if (!reward) return { success: false, message: "Reward not found or already collected." };

  const rewardBranch = normalizeBranch(reward.branch);
  if (!rewardBranch) {
    return { success: false, message: "This reward does not have a valid branch assignment." };
  }

  const actingBranch = normalizeBranch(branch);
  if (actingBranch && branchKeyOf(actingBranch) !== branchKeyOf(rewardBranch)) {
    return {
      success: false,
      message: `This reward was earned at ${rewardBranch} and can only be redeemed at ${rewardBranch}.`,
    };
  }

  if (!reward.choice) return { success: false, message: "Choose your reward first." };

  const records = getLoyaltyRecords();
  const customerRecord = records[key];
  const currentBranch = findBranchEntry(customerRecord?.branches, rewardBranch);
  const stamps = Number(currentBranch?.stamps) || 0;
  if (stamps < STAMPS_FOR_REWARD) {
    return {
      success: false,
      message: `You need ${STAMPS_FOR_REWARD} stamps at ${rewardBranch} to collect a reward.`,
    };
  }

  const customer = getRegisteredCustomers().find((c) => normalizeEmail(c.email) === key);
  const option = getRewardOption(reward.choice);
  const now = new Date().toISOString();
  const remainingStamps = stamps - STAMPS_FOR_REWARD;

  const nextBranchLoyalty = {
    ...currentBranch,
    branch: rewardBranch,
    stamps: remainingStamps,
    updatedAt: now,
  };
  customerRecord.branches[rewardBranch] = nextBranchLoyalty;
  customerRecord.updatedAt = now;
  records[key] = customerRecord;

  const transaction = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    customerEmail: key,
    customerName: customer?.name || "Customer",
    staffName: staffName || "Customer",
    staffId: staffId || "",
    type: "deduct-stamps",
    amount: STAMPS_FOR_REWARD,
    reason: `Reward redeemed (${rewardBranch}): ${option.title}`,
    branch: rewardBranch,
    date: now,
  };

  const collected = all.map((r) =>
    r.id === rewardId
      ? {
          ...r,
          status: "Collected",
          collectedAt: now,
          ...(staffName ? { redeemedByStaffName: staffName } : {}),
          ...(staffId ? { redeemedByStaffId: staffId } : {}),
        }
      : r
  );

  localStorage.setItem(LOYALTY_KEY, JSON.stringify(records));
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify([transaction, ...getLoyaltyTransactions()]));
  localStorage.setItem(REWARDS_KEY, JSON.stringify(collected));
  syncRewards(key, rewardBranch, nextBranchLoyalty.stamps);
  notify(key, { branch: rewardBranch, loyalty: nextBranchLoyalty, transaction });

  return {
    success: true,
    message: `${option.title} collected at ${rewardBranch}. 10 stamps have been used for your reward. Remaining stamps: ${remainingStamps}.`,
    reward: option,
    branch: rewardBranch,
    loyalty: nextBranchLoyalty,
  };
};

// =====================================
// STAFF GIVES POINTS ONLY — stamps are calculated automatically
// every 100 points = 1 stamp (strictly per branch)
// =====================================
export const addCustomerPoints = ({ email, staffName, staffId, points, reason, branch }) => {
  const key = normalizeEmail(email);
  const cleanBranch = normalizeBranch(branch);
  const value = Number(points);

  if (!cleanBranch) {
    return {
      success: false,
      message: "Your staff account has no assigned branch. Ask the cafe owner to assign a branch.",
    };
  }

  if (!key || !Number.isSafeInteger(value) || value <= 0) {
    return { success: false, message: "Enter a valid customer and a positive whole number of points." };
  }
  const customer = getRegisteredCustomers().find((c) => normalizeEmail(c.email) === key);
  if (!customer) return { success: false, message: "Customer account not found." };

  const records = getLoyaltyRecords();
  const customerRecord = records[key] || sanitizeCustomerRecord(key, null);
  const current = findBranchEntry(customerRecord.branches, cleanBranch) || emptyBranchBalance(cleanBranch);

  const startPoints = Number(current.points) || 0;
  const startProgress = Number.isFinite(Number(current.stampProgress))
    ? Number(current.stampProgress)
    : startPoints % POINTS_PER_STAMP;

  const progress = startProgress + value;
  const earnedStamps = Math.floor(progress / POINTS_PER_STAMP);
  const now = new Date().toISOString();

  const nextBranch = {
    ...current,
    branch: cleanBranch,
    points: startPoints + value,
    stamps: (Number(current.stamps) || 0) + earnedStamps,
    stampProgress: progress % POINTS_PER_STAMP,
    updatedAt: now,
  };
  customerRecord.branches[cleanBranch] = nextBranch;
  customerRecord.updatedAt = now;
  records[key] = customerRecord;

  const base = {
    customerEmail: key,
    customerName: customer.name || "Customer",
    staffName: staffName || "Staff",
    staffId: staffId || "",
    branch: cleanBranch,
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
  const bKey = branchKeyOf(cleanBranch);
  const before = getRewards().filter(
    (r) => normalizeEmail(r.email) === key && branchKeyOf(r.branch) === bKey && r.status === "Ready"
  ).length;
  const after = syncRewards(key, cleanBranch, nextBranch.stamps).filter(
    (r) => normalizeEmail(r.email) === key && branchKeyOf(r.branch) === bKey && r.status === "Ready"
  ).length;

  notify(key, { branch: cleanBranch, loyalty: nextBranch, transaction: created[0] });

  return {
    success: true,
    message:
      earnedStamps > 0
        ? `${value} points added at ${cleanBranch}. ${earnedStamps} ${earnedStamps === 1 ? "stamp" : "stamps"} added automatically.`
        : `${value} points added at ${cleanBranch}. ${POINTS_PER_STAMP - nextBranch.stampProgress} more points to the next stamp.`,
    loyalty: nextBranch,
    branch: cleanBranch,
    earnedStamps,
    newRewards: Math.max(0, after - before),
  };
};

// =====================================
// OWNER MANAGES STAFF
// =====================================
const saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

export const addStaffMember = ({ name, email, phone, staffId, branch, password }) => {
  const cleanName = String(name || "").trim();
  const cleanEmail = normalizeEmail(email);
  const cleanId = String(staffId || "").trim();
  const cleanBranch = normalizeBranch(branch);

  if (!cleanName || !cleanEmail || !cleanId || !cleanBranch || !password) {
    return {
      success: false,
      message: "Please fill in name, email, Staff ID, assigned branch and password.",
    };
  }
  if (!cleanEmail.includes("@")) {
    return { success: false, message: "Please enter a valid email address." };
  }
  if (cleanEmail.includes("name@owner")) {
    return { success: false, message: "Staff email cannot use an owner identifier." };
  }
  if (String(password).length < 6) {
    return { success: false, message: "Password must contain at least 6 characters." };
  }

  const users = getRegisteredUsers();
  if (users.some((u) => normalizeEmail(u.email) === cleanEmail)) {
    return { success: false, message: "This email is already registered." };
  }
  if (users.some((u) => String(u.staffId || "").trim().toLowerCase() === cleanId.toLowerCase())) {
    return { success: false, message: "This Staff ID is already in use." };
  }

  saveUsers([
    ...users,
    {
      name: cleanName,
      email: cleanEmail,
      phone: String(phone || "").trim(),
      role: "Staff",
      staffId: cleanId,
      branch: cleanBranch,
      password,
    },
  ]);
  notify("", { branch: cleanBranch });
  return {
    success: true,
    message: `${cleanName} was added to ${cleanBranch}.`,
  };
};

export const updateStaffBranch = ({ staffId, branch }) => {
  const id = String(staffId || "").trim().toLowerCase();
  const cleanBranch = normalizeBranch(branch);
  if (!id || !cleanBranch) {
    return { success: false, message: "Select a valid staff member and branch." };
  }
  const users = getRegisteredUsers();
  let updatedName = "";
  const next = users.map((u) => {
    if (String(u.role || "").toLowerCase() === "staff" && String(u.staffId || "").trim().toLowerCase() === id) {
      updatedName = u.name;
      return { ...u, branch: cleanBranch };
    }
    return u;
  });
  if (!updatedName) return { success: false, message: "Staff member not found." };
  saveUsers(next);
  notify("", { branch: cleanBranch });
  return { success: true, message: `${updatedName} assigned to ${cleanBranch}.` };
};

export const removeStaffMember = (staffId) => {
  const id = String(staffId || "").trim().toLowerCase();
  const users = getRegisteredUsers();
  const target = users.find(
    (u) => String(u.role || "").toLowerCase() === "staff" && String(u.staffId || "").trim().toLowerCase() === id
  );
  if (!target) return { success: false, message: "Staff member not found." };
  saveUsers(users.filter((u) => u !== target));
  notify("");
  return { success: true, message: `${target.name} was removed from your team.` };
};
