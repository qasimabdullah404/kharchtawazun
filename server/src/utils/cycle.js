export function addMonths(date, n) {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + n;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), lastDay)));
}

export function currentIndex(start) {
  const today = new Date(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(
      new Date(),
    ),
  );
  let n =
    (today.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    today.getUTCMonth() -
    start.getUTCMonth();
  if (addMonths(start, n) > today) n -= 1;
  return Math.max(0, n);
}

export const cycleRange = (start, index) => ({
  from: addMonths(start, index),
  to: new Date(addMonths(start, index + 1).getTime() - 86400000),
});
