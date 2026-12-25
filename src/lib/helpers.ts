export function getDaysUntilExpiry(expiryDate: string | null | undefined): number | null {
  if (!expiryDate) return null;
  const exp = new Date(expiryDate);
  if (Number.isNaN(exp.getTime())) return null;
  const ref = new Date("2026-12-24T00:00:00+07:00");
  const diffMs = exp.getTime() - ref.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getLensStatus(quantity: number, minStock: number, expiryDate: string | null | undefined): "out" | "low" | "normal" {
  if (quantity <= 0) return "out";
  const days = getDaysUntilExpiry(expiryDate);
  if (days !== null && days <= 45) return "low";
  if (quantity < minStock) return "low";
  return "normal";
}

export function formatThaiDate(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return "-";
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatThaiDateTime(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return "ยังไม่เคยเข้าสู่ระบบ";
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return String(isoOrDate);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}
