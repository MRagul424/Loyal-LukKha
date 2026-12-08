export const formatNumber = (value) => new Intl.NumberFormat("en-IN").format(Number(value) || 0);

export const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

export const txLabel = (type) =>
  ({
    "add-points": "Points added",
    "deduct-points": "Points deducted",
    "add-stamps": "Stamps added",
    "deduct-stamps": "Stamps deducted",
  })[type] || "Adjustment";

export const txMeta = (tx) => ({
  isStamp: Boolean(tx.type?.includes("stamps")),
  isAdd: Boolean(tx.type?.startsWith("add-")),
  unit: tx.type?.includes("points") ? "pts" : "stamps",
});

export const initialsOf = (name = "") =>
  String(name || "U")
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "U";

export const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

export const todayLabel = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
