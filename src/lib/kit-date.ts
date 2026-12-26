export const kitMonths =
  "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
export const twoDigits = (n: number) => String(n).padStart(2, "0");
export const calendarSize = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();
export function clockTime(minutes: number) {
  const t = Number.isFinite(minutes)
    ? ((Math.round(minutes) % 1440) + 1440) % 1440
    : 0;
  return twoDigits(Math.floor(t / 60)) + ":" + twoDigits(t % 60);
}
export function offsetClock(time: string, offset: number) {
  const input = /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : "00:00";
  const [h, m] = input.split(":").map(Number);
  const minutes =
    h * 60 + m + (Number.isFinite(offset) ? Math.round(offset * 60) : 0);
  return { time: clockTime(minutes), day: Math.floor(minutes / 1440) };
}
