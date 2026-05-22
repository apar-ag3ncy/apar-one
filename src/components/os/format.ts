// Demo formatters — number → ₹ string, name → initials.

export function formatINR(n: number, opts: Intl.NumberFormatOptions = {}): string {
  const v = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0, ...opts }).format(n);
  return `₹${v}`;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0] ?? '')
    .join('')
    .toUpperCase();
}
