export const NAV_ITEMS = [
  ["/about", "About"],
  ["/team", "Team"],
  ["/events", "Events"],
  ["/news", "News"],
  ["/gallery", "Gallery"],
  ["/contact", "Contact"],
];

export function formatDate(date) {
  if (!date) return "";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function formatRange(start, end) {
  if (!start) return "Ongoing series";
  if (!end || start === end) return formatDate(start);
  const first = new Date(`${start}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);
  if (
    first.getMonth() === last.getMonth() &&
    first.getFullYear() === last.getFullYear()
  ) {
    return `${first.getDate()}–${last.getDate()} ${new Intl.DateTimeFormat(
      "en-IN",
      { month: "short", year: "numeric" },
    ).format(first)}`;
  }
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export function isUpcoming(event) {
  const date = event.endDate || event.startDate;
  if (!date) return false;
  return new Date(`${date}T23:59:59`) >= new Date();
}

export function sortEvents(events) {
  return [...events].sort((a, b) =>
    (b.startDate || "").localeCompare(a.startDate || ""),
  );
}

export function richBlocks(value = "") {
  return String(value)
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((block) => {
      const lines = block.split("\n");
      const items = lines.filter((line) => /^\s*[-•]\s+/.test(line));
      const heading = lines[0] && !/^\s*[-•]\s+/.test(lines[0]) ? lines[0] : "";
      return items.length && items.length >= lines.length - 1
        ? {
            type: "list",
            heading,
            items: items.map((line) => line.replace(/^\s*[-•]\s+/, "")),
          }
        : { type: "paragraph", lines };
    });
}
