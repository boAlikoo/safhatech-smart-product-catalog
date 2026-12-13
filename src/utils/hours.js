export const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function minutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function storeStatus(hours, timezone, date = new Date()) {
  const values = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(date);
  const parts = Object.fromEntries(values.map(({ type, value }) => [type, value]));
  const day = days.indexOf(parts.weekday);
  const now = Number(parts.hour) * 60 + Number(parts.minute);

  for (const [index, time] of [[day, now], [(day + 6) % 7, now + 1440]]) {
    for (const { opens, closes } of hours[index]) {
      const open = minutes(opens);
      const close = minutes(closes);
      if (time >= open && time < (close < open ? close + 1440 : close)) return { open: true, closes };
    }
  }
  return { open: false, closes: null };
}

export function clockLabel(time, language) {
  const date = new Date(minutes(time) * 60_000);
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-LB' : 'en-US', {
    timeZone: 'UTC', hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(date);
}
