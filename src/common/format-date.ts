// A fixed locale and time zone, so the prerendered HTML and the browser's
// render agree. Timestamps are shown in Denver time, where they're written.
const timestampFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "America/Denver"
});

// A calendar day has no time zone: format it as the same day in UTC.
const calendarDayFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC"
});

const format = (formatter: Intl.DateTimeFormat, date: Date, raw: string) =>
  Number.isNaN(date.getTime()) ? raw : formatter.format(date);

// A Keystone timestamp (DateTime), e.g. "2026-11-20T23:12:17.000Z".
export const formatTimestamp = (iso: string) =>
  format(timestampFormat, new Date(iso), iso);

// A Keystone calendarDay, e.g. "2026-11-20".
export const formatCalendarDay = (day: string) =>
  format(calendarDayFormat, new Date(`${day}T00:00:00Z`), day);
