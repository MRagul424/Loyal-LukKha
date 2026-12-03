
const USERS_KEY = "loyalLukkhaUsers";
const LOYALTY_KEY = "loyalLukkhaLoyalty";
const TRANSACTIONS_KEY = "loyalLukkhaTransactions";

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
