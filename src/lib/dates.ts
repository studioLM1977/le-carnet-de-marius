export interface BabyAgeInfo {
  valid: boolean;
  totalDays: number;
  totalWeeks: number;
  remainingDaysInWeek: number;
  months: number;
  days: number;
  formattedAge: string;
  formattedWeeks: string;
  nextMonthiversaryDate: Date | null;
  nextMonthNumber: number;
  daysUntilNextMonthiversary: number;
  isMonthiversaryToday: boolean;
  eighteenthBirthdayDate: Date | null;
  daysUntil18: number;
  yearsRemainingTo18: number;
  monthsRemainingTo18: number;
}

function daysInMonth(year: number, monthZeroIndexed: number): number {
  return new Date(year, monthZeroIndexed + 1, 0).getDate();
}

/**
 * Add months clamping to the end of month when needed (e.g. Jan 31 + 1 -> Feb 28/29).
 */
export function addMonthsClamped(base: Date, count: number): Date {
  const year = base.getFullYear();
  const month = base.getMonth() + count;
  const targetYear = year + Math.floor(month / 12);
  const targetMonth = ((month % 12) + 12) % 12;
  const maxDay = daysInMonth(targetYear, targetMonth);
  const day = Math.min(base.getDate(), maxDay);
  return new Date(
    targetYear,
    targetMonth,
    day,
    base.getHours(),
    base.getMinutes(),
    base.getSeconds()
  );
}

/**
 * Parse a YYYY-MM-DD or YYYY-MM-DDTHH:mm(:ss) string strictly in local time
 * to prevent UTC timezone shifts.
 */
export function parseLocalDate(iso: string | null | undefined): Date | null {
  if (!iso || typeof iso !== 'string') return null;
  const trimmed = iso.trim();
  if (!trimmed) return null;

  const match = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/
  );
  if (!match) {
    const fallback = new Date(trimmed);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hours = match[4] ? Number(match[4]) : 0;
  const minutes = match[5] ? Number(match[5]) : 0;
  const seconds = match[6] ? Number(match[6]) : 0;

  if (month < 0 || month > 11 || day < 1 || day > daysInMonth(year, month)) {
    return null;
  }

  const result = new Date(year, month, day, hours, minutes, seconds);
  return Number.isNaN(result.getTime()) ? null : result;
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function diffDaysLocal(from: Date, to: Date): number {
  const a = startOfLocalDay(from);
  const b = startOfLocalDay(to);
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}

export function calculateBabyAge(
  birthDateIso: string | null | undefined,
  nowInput: Date = new Date()
): BabyAgeInfo {
  const birth = parseLocalDate(birthDateIso);
  if (!birth) {
    return {
      valid: false,
      totalDays: 0,
      totalWeeks: 0,
      remainingDaysInWeek: 0,
      months: 0,
      days: 0,
      formattedAge: 'Date de naissance à renseigner',
      formattedWeeks: '—',
      nextMonthiversaryDate: null,
      nextMonthNumber: 1,
      daysUntilNextMonthiversary: 0,
      isMonthiversaryToday: false,
      eighteenthBirthdayDate: null,
      daysUntil18: 0,
      yearsRemainingTo18: 18,
      monthsRemainingTo18: 0,
    };
  }

  const birthDay = startOfLocalDay(birth);
  const today = startOfLocalDay(nowInput);
  const rawTotalDays = diffDaysLocal(birthDay, today);

  if (rawTotalDays < 0) {
    const daysToBirth = Math.abs(rawTotalDays);
    return {
      valid: true,
      totalDays: 0,
      totalWeeks: 0,
      remainingDaysInWeek: 0,
      months: 0,
      days: 0,
      formattedAge: `Arrivée dans ${daysToBirth} jour${daysToBirth > 1 ? 's' : ''}`,
      formattedWeeks: 'Bientôt parmi nous',
      nextMonthiversaryDate: birthDay,
      nextMonthNumber: 0,
      daysUntilNextMonthiversary: daysToBirth,
      isMonthiversaryToday: false,
      eighteenthBirthdayDate: new Date(
        birthDay.getFullYear() + 18,
        birthDay.getMonth(),
        Math.min(birthDay.getDate(), daysInMonth(birthDay.getFullYear() + 18, birthDay.getMonth()))
      ),
      daysUntil18: diffDaysLocal(
        today,
        new Date(birthDay.getFullYear() + 18, birthDay.getMonth(), birthDay.getDate())
      ),
      yearsRemainingTo18: 18,
      monthsRemainingTo18: 0,
    };
  }

  const totalDays = rawTotalDays;
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDaysInWeek = totalDays % 7;

  // Determine completed months using clamped anniversary dates
  let months =
    (today.getFullYear() - birthDay.getFullYear()) * 12 +
    (today.getMonth() - birthDay.getMonth());
  let lastMonthiversary = addMonthsClamped(birthDay, months);
  if (startOfLocalDay(lastMonthiversary).getTime() > today.getTime()) {
    months -= 1;
    lastMonthiversary = addMonthsClamped(birthDay, months);
  }
  months = Math.max(0, months);

  const days = Math.max(0, diffDaysLocal(lastMonthiversary, today));
  const isMonthiversaryToday = months >= 1 && days === 0;
  const nextMonthNumber = months + 1;
  const nextMonthiversaryDate = addMonthsClamped(birthDay, nextMonthNumber);
  const daysUntilNextMonthiversary = Math.max(
    0,
    diffDaysLocal(today, nextMonthiversaryDate)
  );

  // Format exact age nicely in French
  let formattedAge: string;
  if (months === 0) {
    formattedAge =
      totalDays === 0
        ? 'Jour de naissance'
        : `${totalDays} jour${totalDays > 1 ? 's' : ''}`;
  } else if (months >= 24) {
    const years = Math.floor(months / 12);
    const remMonths = months % 12;
    formattedAge =
      remMonths > 0
        ? `${years} ans et ${remMonths} mois`
        : `${years} ans`;
  } else if (days === 0) {
    formattedAge = `${months} mois`;
  } else {
    formattedAge = `${months} mois et ${days} jour${days > 1 ? 's' : ''}`;
  }

  let formattedWeeks: string;
  if (totalDays === 0) {
    formattedWeeks = 'Premier jour';
  } else if (totalWeeks === 0) {
    formattedWeeks = `${totalDays} jour${totalDays > 1 ? 's' : ''}`;
  } else if (remainingDaysInWeek === 0) {
    formattedWeeks = `${totalWeeks} semaine${totalWeeks > 1 ? 's' : ''}`;
  } else {
    formattedWeeks = `${totalWeeks} semaine${totalWeeks > 1 ? 's' : ''} et ${remainingDaysInWeek} jour${remainingDaysInWeek > 1 ? 's' : ''}`;
  }

  // 18th birthday countdown
  const eighteenthYear = birthDay.getFullYear() + 18;
  const eighteenthMonth = birthDay.getMonth();
  const eighteenthDay = Math.min(
    birthDay.getDate(),
    daysInMonth(eighteenthYear, eighteenthMonth)
  );
  const eighteenthBirthdayDate = new Date(
    eighteenthYear,
    eighteenthMonth,
    eighteenthDay
  );
  const daysUntil18 = Math.max(0, diffDaysLocal(today, eighteenthBirthdayDate));

  let totalMonthsTo18 =
    (eighteenthBirthdayDate.getFullYear() - today.getFullYear()) * 12 +
    (eighteenthBirthdayDate.getMonth() - today.getMonth());
  if (addMonthsClamped(today, totalMonthsTo18).getTime() > eighteenthBirthdayDate.getTime()) {
    totalMonthsTo18 -= 1;
  }
  totalMonthsTo18 = Math.max(0, totalMonthsTo18);
  const yearsRemainingTo18 = Math.floor(totalMonthsTo18 / 12);
  const monthsRemainingTo18 = totalMonthsTo18 % 12;

  return {
    valid: true,
    totalDays,
    totalWeeks,
    remainingDaysInWeek,
    months,
    days,
    formattedAge,
    formattedWeeks,
    nextMonthiversaryDate,
    nextMonthNumber,
    daysUntilNextMonthiversary,
    isMonthiversaryToday,
    eighteenthBirthdayDate,
    daysUntil18,
    yearsRemainingTo18,
    monthsRemainingTo18,
  };
}

export function getMonthIndexForDate(
  birthDateIso: string | null | undefined,
  entryDateIso: string | null | undefined
): number | null {
  const birth = parseLocalDate(birthDateIso);
  const entry = parseLocalDate(entryDateIso);
  if (!birth || !entry) return null;

  const birthDay = startOfLocalDay(birth);
  const entryDay = startOfLocalDay(entry);
  if (entryDay.getTime() < birthDay.getTime()) return 0;

  let months =
    (entryDay.getFullYear() - birthDay.getFullYear()) * 12 +
    (entryDay.getMonth() - birthDay.getMonth());
  if (startOfLocalDay(addMonthsClamped(birthDay, months)).getTime() > entryDay.getTime()) {
    months -= 1;
  }
  return Math.max(0, months);
}

export function formatFrenchDate(iso: string | Date | null | undefined): string {
  const date = iso instanceof Date ? iso : parseLocalDate(iso);
  if (!date) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatFrenchShortDate(iso: string | Date | null | undefined): string {
  const date = iso instanceof Date ? iso : parseLocalDate(iso);
  if (!date) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatFrenchDayMonth(iso: string | Date | null | undefined): string {
  const date = iso instanceof Date ? iso : parseLocalDate(iso);
  if (!date) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function formatTimeFromIso(iso: string | null | undefined): string {
  if (!iso || !iso.includes('T')) return '';
  const match = iso.match(/T(\d{2}:\d{2})/);
  return match ? match[1] : '';
}

export function splitIsoDateTime(iso: string | null | undefined): {
  date: string;
  time: string;
} {
  if (!iso) return { date: '', time: '' };
  const dateMatch = iso.match(/^(\d{4}-\d{2}-\d{2})/);
  const timeMatch = iso.match(/T(\d{2}:\d{2})/);
  return {
    date: dateMatch ? dateMatch[1] : '',
    time: timeMatch ? timeMatch[1] : '',
  };
}

export function combineDateAndTime(date: string, time: string): string {
  if (!date.trim()) return '';
  const cleanTime = time.trim();
  if (!cleanTime) return date.trim();
  return `${date.trim()}T${cleanTime}:00`;
}

export function todayInputDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatWeightKg(weightG: number | null | undefined): string {
  if (weightG == null || Number.isNaN(weightG)) return '—';
  if (weightG >= 1000) {
    return `${(weightG / 1000).toFixed(2).replace('.', ',')} kg`;
  }
  return `${Math.round(weightG)} g`;
}

export function formatHeightCm(heightCm: number | null | undefined): string {
  if (heightCm == null || Number.isNaN(heightCm)) return '—';
  return `${String(heightCm).replace('.', ',')} cm`;
}
