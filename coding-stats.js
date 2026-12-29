// ==========================================================================
// GitHub & LeetCode Live Fetchers & Calendar Helpers (Zero Hard-Coded Stats)
// ==========================================================================

export const GITHUB_USERNAME = 'kananjn45';
export const GITHUB_PROFILE_URL = 'https://github.com/kananjn45';
export const LEETCODE_USERNAME = '05737hK6SI';
export const LEETCODE_PROFILE_URL = 'https://leetcode.com/u/05737hK6SI/';

const CACHE_KEY = 'kanan_portfolio_coding_cache_v3';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes fresh cache window

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const EXCLUDED_REPOS = new Set([GITHUB_USERNAME.toLowerCase()]);

export const LANGUAGE_COLORS = {
  Python: '#3572A5',
  JavaScript: '#D9A726',
  TypeScript: '#3178C6',
  Dart: '#00B4AB',
  'Jupyter Notebook': '#DA5B0B',
  HTML: '#E34C26',
  CSS: '#563D7C',
  PHP: '#6F7BB5',
  'C++': '#F34B7D',
  Java: '#B07219'
};

function toIsoDateUTC(dateObj) {
  return dateObj.toISOString().slice(0, 10);
}

function parseIsoUTC(isoStr) {
  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatReadableDate(isoStr) {
  const dt = parseIsoUTC(isoStr);
  const month = MONTH_NAMES[dt.getUTCMonth()];
  const day = dt.getUTCDate();
  const year = dt.getUTCFullYear();
  return `${month} ${day}, ${year}`;
}

function getLocalTodayIso() {
  const now = new Date();
  return toIsoDateUTC(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

export function buildRollingGitHubSeries(prevContributions = [], currContributions = []) {
  const todayIso = getLocalTodayIso();
  const todayDt = parseIsoUTC(todayIso);
  const cutoffDt = new Date(Date.UTC(todayDt.getUTCFullYear(), todayDt.getUTCMonth(), todayDt.getUTCDate() - 364));
  const cutoffIso = toIsoDateUTC(cutoffDt);

  const byDate = new Map();
  for (const entry of [...(prevContributions || []), ...(currContributions || [])]) {
    if (!entry || typeof entry.date !== 'string') continue;
    if (entry.date < cutoffIso || entry.date > todayIso) continue;
    byDate.set(entry.date, {
      date: entry.date,
      count: entry.count || 0,
      level: entry.level || 0
    });
  }

  const contributions = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
  const stats = computeStreaks(contributions);
  return {
    contributions,
    totalContributions: stats.totalCount,
    activeDays: stats.activeDays,
    maxStreak: stats.maxStreak
  };
}

export function computeStreaks(days) {
  let totalCount = 0;
  let activeDays = 0;
  let maxStreak = 0;
  let running = 0;

  for (const d of days) {
    totalCount += d.count;
    if (d.count > 0) {
      activeDays += 1;
      running += 1;
      if (running > maxStreak) maxStreak = running;
    } else {
      running = 0;
    }
  }

  return { totalCount, activeDays, maxStreak };
}

function expandSparseYearDays(startIso, endIso, activeMap) {
  const start = parseIsoUTC(startIso);
  const end = parseIsoUTC(endIso);
  const days = [];

  for (let ms = start.getTime(); ms <= end.getTime(); ms += 86400000) {
    const dt = new Date(ms);
    const iso = toIsoDateUTC(dt);
    const entry = activeMap.get(iso);
    days.push({
      date: iso,
      count: entry ? entry.count : 0,
      level: entry ? entry.level : 0
    });
  }
  return days;
}

export function buildLeetCodeCalendarSeries(submissionCalendarObj = {}) {
  const countsByIso = new Map();
  let maxTsIso = null;
  let maxCount = 0;

  for (const [tsKey, rawCount] of Object.entries(submissionCalendarObj || {})) {
    const count = Number(rawCount) || 0;
    const tsNum = Number(tsKey);
    if (!Number.isFinite(tsNum) || count <= 0) continue;
    const iso = toIsoDateUTC(new Date(tsNum * 1000));
    const prev = countsByIso.get(iso) || 0;
    const next = prev + count;
    countsByIso.set(iso, next);
    if (next > maxCount) maxCount = next;
    if (!maxTsIso || iso > maxTsIso) maxTsIso = iso;
  }

  const todayIso = getLocalTodayIso();
  const endIso = maxTsIso && maxTsIso > todayIso ? maxTsIso : todayIso;
  const endDt = parseIsoUTC(endIso);
  const startDt = new Date(Date.UTC(endDt.getUTCFullYear() - 1, endDt.getUTCMonth(), endDt.getUTCDate()));
  const startIso = toIsoDateUTC(startDt);

  const activeMap = new Map();
  for (const [iso, count] of countsByIso.entries()) {
    if (iso < startIso || iso > endIso) continue;
    let level = 0;
    if (count > 0) {
      level = maxCount <= 4
        ? Math.min(4, count)
        : Math.min(4, Math.ceil((count / maxCount) * 4));
    }
    activeMap.set(iso, { count, level });
  }

  const days = expandSparseYearDays(startIso, endIso, activeMap);
  const { totalCount, activeDays, maxStreak } = computeStreaks(days);

  return { days, totalSubmissions: totalCount, activeDays, maxStreak };
}

export function groupDaysByMonth(days = []) {
  const groups = [];
  let current = null;

  for (const day of days) {
    const dt = parseIsoUTC(day.date);
    const year = dt.getUTCFullYear();
    const month = dt.getUTCMonth();
    const dow = dt.getUTCDay();
    const key = `${year}-${String(month + 1).padStart(2, '0')}`;

    if (!current || current.key !== key) {
      current = {
        key,
        year,
        month,
        label: MONTH_NAMES[month],
        days: []
      };
      groups.push(current);
    }

    current.days.push({ ...day, dow });
  }

  return groups.map((group, idx) => {
    const weeks = [];
    let currentWeek = new Array(7).fill(null);

    for (const d of group.days) {
      currentWeek[d.dow] = d;
      if (d.dow === 6) {
        weeks.push(currentWeek);
        currentWeek = new Array(7).fill(null);
      }
    }
    if (currentWeek.some(Boolean)) {
      weeks.push(currentWeek);
    }

    // Hide label on a short trailing stub from the prior year so it does not crowd Jan
    const showLabel = !(idx === 0 && group.days.length < 15);
    return { ...group, weeks, showLabel };
  });
}

export function getInitialCodingState() {
  const empty = {
    github: null,
    leetcode: null,
    isLive: false,
    lastUpdated: null,
    isFreshCache: false
  };

  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    const isFresh = Boolean(parsed?.lastUpdated && (Date.now() - parsed.lastUpdated < CACHE_TTL_MS));
    if (parsed && isFresh && (parsed.github || parsed.leetcode)) {
      return {
        github: parsed.github || null,
        leetcode: parsed.leetcode || null,
        isLive: Boolean(parsed.isLive),
        lastUpdated: parsed.lastUpdated,
        isFreshCache: true
      };
    }
  } catch {
    // Ignore corrupted storage
  }
  return empty;
}

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// Largest Remainder Method so displayed rounded language percentages always sum to 100%
export function summarizeLanguages(repos) {
  const counts = new Map();
  let totalWithLang = 0;

  for (const repo of repos) {
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
    totalWithLang += 1;
  }

  if (totalWithLang === 0) return [];

  const sorted = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => {
      const exactPercent = (count / totalWithLang) * 100;
      const floorVal = Math.floor(exactPercent);
      return {
        name,
        count,
        floorVal,
        remainder: exactPercent - floorVal,
        exactPercent: Number(exactPercent.toFixed(2)),
        color: LANGUAGE_COLORS[name] || '#84A282'
      };
    });

  let remaining = 100 - sorted.reduce((sum, item) => sum + item.floorVal, 0);
  const byRemainder = sorted
    .map((item, idx) => ({ idx, remainder: item.remainder }))
    .sort((a, b) => b.remainder - a.remainder);

  for (let i = 0; i < remaining && i < byRemainder.length; i++) {
    sorted[byRemainder[i].idx].floorVal += 1;
  }

  return sorted.map(({ name, count, floorVal, exactPercent, color }) => ({
    name,
    count,
    percent: floorVal,
    exactPercent,
    color
  }));
}

export async function fetchCodingActivity() {
  const year = new Date().getFullYear();
  const [ghUserRes, ghReposRes, ghPrevContribRes, ghCurrContribRes, lcPrimaryRes, lcSecondaryRes] = await Promise.allSettled([
    fetchJsonWithTimeout(`https://api.github.com/users/${GITHUB_USERNAME}`),
    fetchJsonWithTimeout(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=pushed`),
    fetchJsonWithTimeout(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=${year - 1}`),
    fetchJsonWithTimeout(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=${year}`),
    fetchJsonWithTimeout(`https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USERNAME}`),
    fetchJsonWithTimeout(`https://competeapi.vercel.app/user/leetcode/${LEETCODE_USERNAME}`)
  ]);

  let github = null;
  const ghUserOk = ghUserRes.status === 'fulfilled' && typeof ghUserRes.value?.public_repos === 'number';
  const ghReposOk = ghReposRes.status === 'fulfilled' && Array.isArray(ghReposRes.value);
  const ghPrevContribOk =
    ghPrevContribRes.status === 'fulfilled' &&
    Array.isArray(ghPrevContribRes.value?.contributions);
  const ghCurrContribOk =
    ghCurrContribRes.status === 'fulfilled' &&
    Array.isArray(ghCurrContribRes.value?.contributions);
  const ghContribOk = ghPrevContribOk || ghCurrContribOk;

  if (ghUserOk || ghReposOk || ghContribOk) {
    github = {
      username: GITHUB_USERNAME,
      profileUrl: GITHUB_PROFILE_URL,
      publicRepos: ghUserOk ? ghUserRes.value.public_repos : null,
      followers: ghUserOk ? (ghUserRes.value.followers ?? null) : null,
      totalStars: null,
      totalContributions: null,
      activeDays: null,
      maxStreak: null,
      contributions: [],
      languages: [],
      recentRepos: []
    };

    if (ghReposOk) {
      const repos = ghReposRes.value;
      github.totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
      github.languages = summarizeLanguages(repos);
      github.recentRepos = repos
        .filter(r => r.name && !EXCLUDED_REPOS.has(r.name.toLowerCase()) && !r.fork)
        .slice(0, 3)
        .map(r => ({
          name: r.name,
          language: r.language || 'Code',
          url: r.html_url,
          stars: r.stargazers_count || 0
        }));
    }

    if (ghContribOk) {
      const rolling = buildRollingGitHubSeries(
        ghPrevContribOk ? ghPrevContribRes.value.contributions : [],
        ghCurrContribOk ? ghCurrContribRes.value.contributions : []
      );
      if (rolling.contributions.length > 0) {
        github.contributions = rolling.contributions;
        github.totalContributions = rolling.totalContributions;
        github.activeDays = rolling.activeDays;
        github.maxStreak = rolling.maxStreak;
      }
    }
  }

  let leetcode = null;
  const lcPrimaryOk =
    lcPrimaryRes.status === 'fulfilled' &&
    lcPrimaryRes.value &&
    typeof lcPrimaryRes.value.totalSolved === 'number' &&
    (lcPrimaryRes.value.totalQuestions || 0) > 0;
  const lcMu = lcSecondaryRes.status === 'fulfilled' ? lcSecondaryRes.value?.data?.matchedUser : null;

  if (lcPrimaryOk) {
    const lc = lcPrimaryRes.value;
    const totalSubDistinct = lc.matchedUserStats?.totalSubmissionNum?.[0]?.count;
    const acSubDistinct = lc.matchedUserStats?.acSubmissionNum?.[0]?.count;
    const attempting = (typeof totalSubDistinct === 'number' && typeof acSubDistinct === 'number')
      ? Math.max(0, totalSubDistinct - acSubDistinct)
      : 0;

    const cal = (lc.submissionCalendar && typeof lc.submissionCalendar === 'object')
      ? buildLeetCodeCalendarSeries(lc.submissionCalendar)
      : { days: [], totalSubmissions: null, activeDays: null, maxStreak: null };

    const seen = new Set();
    const recentAccepted = [];
    if (Array.isArray(lc.recentSubmissions)) {
      for (const sub of lc.recentSubmissions) {
        if (sub.statusDisplay !== 'Accepted' || !sub.titleSlug || seen.has(sub.titleSlug)) continue;
        seen.add(sub.titleSlug);
        recentAccepted.push({ title: sub.title, slug: sub.titleSlug, lang: sub.lang || 'python' });
        if (recentAccepted.length >= 3) break;
      }
    }

    leetcode = {
      username: LEETCODE_USERNAME,
      profileUrl: LEETCODE_PROFILE_URL,
      totalSolved: lc.totalSolved,
      totalQuestions: lc.totalQuestions,
      easySolved: lc.easySolved ?? 0,
      totalEasy: lc.totalEasy ?? 0,
      mediumSolved: lc.mediumSolved ?? 0,
      totalMedium: lc.totalMedium ?? 0,
      hardSolved: lc.hardSolved ?? 0,
      totalHard: lc.totalHard ?? 0,
      attempting,
      primaryLanguage: null,
      recentAccepted,
      ...cal
    };
  } else if (lcMu && Array.isArray(lcMu.submitStats?.acSubmissionNum)) {
    const byDiff = Object.fromEntries(lcMu.submitStats.acSubmissionNum.map(x => [x.difficulty, x.count]));
    if (typeof byDiff.All === 'number') {
      leetcode = {
        username: LEETCODE_USERNAME,
        profileUrl: LEETCODE_PROFILE_URL,
        totalSolved: byDiff.All,
        totalQuestions: null,
        easySolved: byDiff.Easy ?? 0,
        totalEasy: null,
        mediumSolved: byDiff.Medium ?? 0,
        totalMedium: null,
        hardSolved: byDiff.Hard ?? 0,
        totalHard: null,
        attempting: 0,
        primaryLanguage: null,
        recentAccepted: [],
        days: [],
        totalSubmissions: null,
        activeDays: lcMu.userCalendar?.totalActiveDays ?? null,
        maxStreak: lcMu.userCalendar?.streak ?? null
      };
    }
  }

  if (leetcode && lcMu && Array.isArray(lcMu.languageProblemCount) && lcMu.languageProblemCount.length > 0) {
    const sortedLangs = [...lcMu.languageProblemCount].sort((a, b) => (b.problemsSolved || 0) - (a.problemsSolved || 0));
    leetcode.primaryLanguage = sortedLangs[0].languageName || null;
  }

  const isLive = Boolean(github || leetcode);
  const nextState = {
    github,
    leetcode,
    isLive,
    lastUpdated: isLive ? Date.now() : null,
    isFreshCache: isLive
  };

  if (isLive) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore quota errors
    }
  }

  return nextState;
}
