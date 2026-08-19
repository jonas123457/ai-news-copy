const { getISOWeek, getISOWeekYear, subDays } = require('date-fns');

function isoWeekId(date = new Date()) {
  const week = String(getISOWeek(date)).padStart(2, '0');
  return `${getISOWeekYear(date)}-W${week}`;
}

function weekRangeLabel(date = new Date()) {
  const start = subDays(date, 6);
  const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
  return `${fmt.format(start)} – ${fmt.format(date)}`;
}

function stripTags(html) {
  if (!html) return '';
  return String(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function excerpt(text, max = 420) {
  const clean = stripTags(text);
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).trim()}…`;
}

function normalizeUrl(url) {
  try {
    const parsed = new URL(url);
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return url;
  }
}

function titleKey(title, source) {
  return `${(title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}::${(source || '').toLowerCase()}`;
}

module.exports = {
  isoWeekId,
  weekRangeLabel,
  stripTags,
  excerpt,
  normalizeUrl,
  titleKey
};
