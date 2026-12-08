export function roundLabel(roundNumber: number, totalRounds: number): string {
  const fromFinal = totalRounds - roundNumber;
  if (fromFinal === 0) return "فینال";
  if (fromFinal === 1) return "نیمه‌نهایی";
  if (fromFinal === 2) return "یک‌چهارم نهایی";
  if (fromFinal === 3) return "دور ۱/۸";
  if (fromFinal === 4) return "دور ۱/۱۶";
  return `دور ${roundNumber}`;
}

export function bestOfShort(bestOf: number): string {
  return `Bo${bestOf}`;
}

export function seriesStatusLabel(status: string): string {
  switch (status) {
    case "FINISHED":
      return "تمام‌شده";
    case "IN_PROGRESS":
      return "در جریان";
    case "READY":
      return "آماده برگزاری";
    case "PENDING":
    default:
      return "در انتظار تیم";
  }
}

export function seriesStatusClass(status: string): string {
  switch (status) {
    case "FINISHED":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400";
    case "IN_PROGRESS":
      return "bg-sport-accent/12 text-sport-accent ring-1 ring-inset ring-sport-accent/25 dark:bg-sport-accent/20 dark:text-orange-300 dark:ring-sport-accent/35";
    case "READY":
      return "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400";
    case "PENDING":
    default:
      return "bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400";
  }
}
