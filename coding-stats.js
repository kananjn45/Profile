// ==========================================================================
// GitHub & LeetCode Live Fetchers, Snapshot Baseline & Calendar Helpers
// ==========================================================================

export const GITHUB_USERNAME = 'kananjn45';
export const GITHUB_PROFILE_URL = 'https://github.com/kananjn45';
export const LEETCODE_USERNAME = '05737hK6SI';
export const LEETCODE_PROFILE_URL = 'https://leetcode.com/u/05737hK6SI/';

const CACHE_KEY = 'kanan_portfolio_coding_cache_v1';
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes to prevent burst rate-limits on rapid reloads

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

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

// Baseline non-zero GitHub contributions verified from live API (2025-12-21 .. 2026-12-26)
const BASELINE_GITHUB_ACTIVE_DAYS = [
  ['2025-12-22', 3, 1], ['2026-01-03', 8, 2], ['2026-01-04', 12, 2], ['2026-01-05', 2, 1],
  ['2026-01-14', 1, 1], ['2026-01-15', 2, 1], ['2026-01-19', 6, 1], ['2026-01-20', 1, 1],
  ['2026-01-25', 10, 2], ['2026-02-17', 2, 1], ['2026-02-18', 4, 1], ['2026-04-05', 3, 1],
  ['2026-04-06', 8, 2], ['2026-04-07', 6, 1], ['2026-04-21', 2, 1], ['2026-04-24', 5, 1],
  ['2026-04-27', 1, 1], ['2026-05-05', 1, 1], ['2026-05-09', 5, 1], ['2026-05-10', 4, 1],
  ['2026-06-01', 1, 1], ['2026-06-02', 2, 1], ['2026-06-18', 2, 1], ['2026-06-22', 2, 1],
  ['2026-06-23', 2, 1], ['2026-06-24', 1, 1], ['2026-07-02', 2, 1], ['2026-07-21', 5, 1],
  ['2026-07-22', 6, 1], ['2026-07-23', 3, 1], ['2026-08-11', 2, 1], ['2026-09-01', 1, 1],
  ['2026-09-02', 3, 1], ['2026-09-03', 3, 1], ['2026-09-04', 2, 1], ['2026-09-05', 27, 4],
  ['2026-09-07', 2, 1], ['2026-09-08', 4, 1], ['2026-09-13', 3, 1], ['2026-09-14', 2, 1],
  ['2026-09-15', 3, 1], ['2026-10-31', 24, 4], ['2026-11-02', 7, 2], ['2026-11-06', 2, 1],
  ['2026-12-24', 2, 1], ['2026-12-25', 1, 1], ['2026-12-26', 2, 1]
];

const BASELINE_LEETCODE_CALENDAR = {
  '1797984000': 2,
  '1798070400': 4,
  '1798156800': 4,
  '1798243200': 3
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

function buildBaselineGitHubState() {
  const activeMap = new Map(
    BASELINE_GITHUB_ACTIVE_DAYS.map(([date, count, level]) => [date, { count, level }])
  );
  const days = expandSparseYearDays('2025-12-21', '2026-12-26', activeMap);
  const { totalCount, activeDays, maxStreak } = computeStreaks(days);

  return {
    username: GITHUB_USERNAME,
    profileUrl: GITHUB_PROFILE_URL,
    publicRepos: 16,
    followers: 3,
    totalStars: 14,
    totalContributions: totalCount,
    activeDays,
    maxStreak,
    contributions: days,
    languages: [
      { name: 'Python', count: 5, percent: 33, exactPercent: 33.33, color: LANGUAGE_COLORS.Python },
      { name: 'JavaScript', count: 4, percent: 27, exactPercent: 26.67, color: LANGUAGE_COLORS.JavaScript },
      { name: 'Jupyter Notebook', count: 2, percent: 13, exactPercent: 13.33, color: LANGUAGE_COLORS['Jupyter Notebook'] },
      { name: 'Dart', count: 1, percent: 7, exactPercent: 6.67, color: LANGUAGE_COLORS.Dart },
      { name: 'TypeScript', count: 1, percent: 7, exactPercent: 6.67, color: LANGUAGE_COLORS.TypeScript },
      { name: 'HTML', count: 1, percent: 7, exactPercent: 6.67, color: LANGUAGE_COLORS.HTML },
      { name: 'PHP', count: 1, percent: 6, exactPercent: 6.67, color: LANGUAGE_COLORS.PHP }
    ],
    recentRepos: [
      { name: 'DSA-in-Python', language: 'Python', url: 'https://github.com/kananjn45/DSA-in-Python', stars: 0 },
      { name: 'ORCA-Intel', language: 'Dart', url: 'https://github.com/kananjn45/ORCA-Intel', stars: 1 },
      { name: 'Setu-AI-Autonomous', language: 'Python', url: 'https://github.com/kananjn45/Setu-AI-Autonomous', stars: 0 }
    ]
  };
}

function buildBaselineLeetCodeState() {
  const calendar = buildLeetCodeCalendarSeries(BASELINE_LEETCODE_CALENDAR);
  return {
    username: LEETCODE_USERNAME,
    profileUrl: LEETCODE_PROFILE_URL,
    totalSolved: 13,
    totalQuestions: 4152,
    easySolved: 4,
    totalEasy: 982,
    mediumSolved: 8,
    totalMedium: 2166,
    hardSolved: 1,
    totalHard: 1004,
    attempting: 0,
    primaryLanguage: 'Python',
    ...calendar,
    recentAccepted: [
      { title: 'Best Time to Buy and Sell Stock', slug: 'best-time-to-buy-and-sell-stock', lang: 'python' },
      { title: 'Spiral Matrix', slug: 'spiral-matrix', lang: 'python' },
      { title: 'Rotate Image', slug: 'rotate-image', lang: 'python' }
    ]
  };
}

export function getInitialCodingState() {
  const baseline = {
    github: buildBaselineGitHubState(),
    leetcode: buildBaselineLeetCodeState(),
    isLive: false,
    lastUpdated: null
  };

  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return baseline;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.github && parsed.leetcode) {
      return {
        github: { ...baseline.github, ...parsed.github },
        leetcode: { ...baseline.leetcode, ...parsed.leetcode },
        isLive: Boolean(parsed.isLive),
        lastUpdated: parsed.lastUpdated || null,
        isFreshCache: Boolean(parsed.lastUpdated && (Date.now() - parsed.lastUpdated < CACHE_TTL_MS))
      };
    }
  } catch {
    // Ignore corrupted storage
  }
  return baseline;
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

function summarizeLanguages(repos) {
  const counts = new Map();
  let totalWithLang = 0;

  for (const repo of repos) {
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
    totalWithLang += 1;
  }

  if (totalWithLang === 0) return [];
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      count,
      percent: Math.max(1, Math.round((count / totalWithLang) * 100)),
      exactPercent: Number(((count / totalWithLang) * 100).toFixed(2)),
      color: LANGUAGE_COLORS[name] || '#84A282'
    }));
}

export async function fetchCodingActivity(currentState) {
  const [ghUserRes, ghReposRes, ghContribRes, lcPrimaryRes, lcSecondaryRes] = await Promise.allSettled([
    fetchJsonWithTimeout(`https://api.github.com/users/${GITHUB_USERNAME}`),
    fetchJsonWithTimeout(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=pushed`),
    fetchJsonWithTimeout(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`),
    fetchJsonWithTimeout(`https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USERNAME}`),
    fetchJsonWithTimeout(`https://competeapi.vercel.app/user/leetcode/${LEETCODE_USERNAME}`)
  ]);

  let nextGithub = { ...currentState.github };
  let githubLive = false;

  if (ghUserRes.status === 'fulfilled' && ghUserRes.value) {
    const u = ghUserRes.value;
    if (typeof u.public_repos === 'number') {
      nextGithub.publicRepos = u.public_repos;
      nextGithub.followers = u.followers ?? nextGithub.followers;
      githubLive = true;
    }
  }

  if (ghReposRes.status === 'fulfilled' && Array.isArray(ghReposRes.value)) {
    const repos = ghReposRes.value;
    nextGithub.totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
    const langs = summarizeLanguages(repos);
    if (langs.length > 0) nextGithub.languages = langs;

    const picked = repos
      .filter(r => r.name && r.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase() && !r.fork)
      .slice(0, 3)
      .map(r => ({
        name: r.name,
        language: r.language || 'Code',
        url: r.html_url,
        stars: r.stargazers_count || 0
      }));
    if (picked.length > 0) nextGithub.recentRepos = picked;
    githubLive = true;
  }

  if (
    ghContribRes.status === 'fulfilled' &&
    Array.isArray(ghContribRes.value?.contributions) &&
    ghContribRes.value.contributions.length > 0 &&
    typeof ghContribRes.value.contributions[0]?.date === 'string'
  ) {
    const contribs = ghContribRes.value.contributions;
    const stats = computeStreaks(contribs);
    nextGithub.contributions = contribs;
    nextGithub.totalContributions = ghContribRes.value.total?.lastYear ?? stats.totalCount;
    nextGithub.activeDays = stats.activeDays;
    nextGithub.maxStreak = stats.maxStreak;
    githubLive = true;
  }

  let nextLeetCode = { ...currentState.leetcode };
  let leetcodeLive = false;

  if (
    lcPrimaryRes.status === 'fulfilled' &&
    lcPrimaryRes.value &&
    typeof lcPrimaryRes.value.totalSolved === 'number' &&
    (lcPrimaryRes.value.totalQuestions || 0) > 0
  ) {
    const lc = lcPrimaryRes.value;
    nextLeetCode.totalSolved = lc.totalSolved;
    nextLeetCode.totalQuestions = lc.totalQuestions || nextLeetCode.totalQuestions;
    nextLeetCode.easySolved = lc.easySolved ?? nextLeetCode.easySolved;
    nextLeetCode.totalEasy = lc.totalEasy || nextLeetCode.totalEasy;
    nextLeetCode.mediumSolved = lc.mediumSolved ?? nextLeetCode.mediumSolved;
    nextLeetCode.totalMedium = lc.totalMedium || nextLeetCode.totalMedium;
    nextLeetCode.hardSolved = lc.hardSolved ?? nextLeetCode.hardSolved;
    nextLeetCode.totalHard = lc.totalHard || nextLeetCode.totalHard;

    const totalSubDistinct = lc.matchedUserStats?.totalSubmissionNum?.[0]?.count;
    const acSubDistinct = lc.matchedUserStats?.acSubmissionNum?.[0]?.count;
    if (typeof totalSubDistinct === 'number' && typeof acSubDistinct === 'number') {
      nextLeetCode.attempting = Math.max(0, totalSubDistinct - acSubDistinct);
    }

    if (lc.submissionCalendar && typeof lc.submissionCalendar === 'object') {
      const cal = buildLeetCodeCalendarSeries(lc.submissionCalendar);
      nextLeetCode = { ...nextLeetCode, ...cal };
    }

    if (Array.isArray(lc.recentSubmissions)) {
      const seen = new Set();
      const accepted = [];
      for (const sub of lc.recentSubmissions) {
        if (sub.statusDisplay !== 'Accepted' || !sub.titleSlug || seen.has(sub.titleSlug)) continue;
        seen.add(sub.titleSlug);
        accepted.push({ title: sub.title, slug: sub.titleSlug, lang: sub.lang || 'python' });
        if (accepted.length >= 3) break;
      }
      if (accepted.length > 0) nextLeetCode.recentAccepted = accepted;
    }
    leetcodeLive = true;
  }

  if (lcSecondaryRes.status === 'fulfilled' && lcSecondaryRes.value?.data?.matchedUser) {
    const mu = lcSecondaryRes.value.data.matchedUser;
    if (Array.isArray(mu.languageProblemCount) && mu.languageProblemCount.length > 0) {
      const sortedLangs = [...mu.languageProblemCount].sort((a, b) => (b.problemsSolved || 0) - (a.problemsSolved || 0));
      nextLeetCode.primaryLanguage = sortedLangs[0].languageName || nextLeetCode.primaryLanguage;
    }

    if (!leetcodeLive && Array.isArray(mu.submitStats?.acSubmissionNum)) {
      const byDiff = Object.fromEntries(mu.submitStats.acSubmissionNum.map(x => [x.difficulty, x.count]));
      if (typeof byDiff.All === 'number') nextLeetCode.totalSolved = byDiff.All;
      if (typeof byDiff.Easy === 'number') nextLeetCode.easySolved = byDiff.Easy;
      if (typeof byDiff.Medium === 'number') nextLeetCode.mediumSolved = byDiff.Medium;
      if (typeof byDiff.Hard === 'number') nextLeetCode.hardSolved = byDiff.Hard;
      if (mu.userCalendar) {
        nextLeetCode.activeDays = mu.userCalendar.totalActiveDays ?? nextLeetCode.activeDays;
        nextLeetCode.maxStreak = mu.userCalendar.streak ?? nextLeetCode.maxStreak;
      }
      leetcodeLive = true;
    }
  }

  const nextState = {
    github: nextGithub,
    leetcode: nextLeetCode,
    isLive: githubLive || leetcodeLive,
    lastUpdated: (githubLive || leetcodeLive) ? Date.now() : currentState.lastUpdated
  };

  if (githubLive || leetcodeLive) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore quota errors
    }
  }

  return nextState;
}
