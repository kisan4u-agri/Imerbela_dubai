const tz = { timeZone: "Asia/Dubai" } as const;
export const dateTime = (d: Date) => d.toLocaleString("en-GB", { ...tz, day: "numeric", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit" });
export const day = (d: Date) => d.toLocaleDateString("en-GB", { ...tz, day: "numeric", month: "short", year: "numeric" });
/** Midnight in Dubai (UTC+4, no daylight saving). */
export const startOfToday = () => new Date(Math.floor((Date.now() + 4 * 36e5) / 864e5) * 864e5 - 4 * 36e5);
