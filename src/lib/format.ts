function formatIndonesianInteger(value: number): string {
  return Math.abs(Math.round(value))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatRupiah(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}Rp ${formatIndonesianInteger(rounded)}`;
}

export function formatLiters(liters: number): string {
  const safe = Number.isFinite(liters) ? liters : 0;
  const fixed = Number(safe.toFixed(2));
  const [intPart, decPart] = Math.abs(fixed).toString().split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const sign = fixed < 0 ? "-" : "";
  return decPart ? `${sign}${grouped},${decPart}` : `${sign}${grouped}`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** formatter/parser untuk antd InputNumber bernilai rupiah: 15000 ⇄ "15.000" */
export const rupiahInputFormatter = (value?: string | number): string =>
  value === undefined || value === "" ? "" : formatIndonesianInteger(Number(value));

export const rupiahInputParser = (display?: string): number =>
  Number((display ?? "").replace(/\D/g, "")) || 0;
