// Лизингийн тооцоо — CarNumber1 вебсайтын томьёотой ЯГ ИЖИЛ байх ёстой.
// Вебсайт equal-PRINCIPAL (буурдаг) схемээс equal-PAYMENT (annuity, тэнцүү
// төлбөрт) схем рүү шилжсэн тул чатбот ч мөн адил. Нэг машинд вебсайт, карт,
// чатбот гурав ижил сарын төлбөр хэлэх ёстой.
// Эх сурвалж: CarNumber1/frontend/src/lib/loan.ts

/** Урьдчилгааны хязгаар (вебсайтын гулсуурын хэмжээтэй ижил). */
export const MIN_DOWN_PERCENT = 0;
export const MAX_DOWN_PERCENT = 90;

/**
 * Урьдчилгаагаар тодорхойлогдох сарын хүү: урьдчилгаа их бол мөнгө хямд.
 * Доод хязгаар нь ОРНО — яг 50% бол 2.6%, яг 40% бол 2.7%.
 * Энэ бол дилерийн үнийн жагсаалт — хүү өөрчлөгдвөл ЗӨВХӨН энд засна.
 */
export const INTEREST_BANDS = [
  { minDown: 50, rate: 2.6 },
  { minDown: 40, rate: 2.7 },
  { minDown: 20, rate: 2.8 },
  { minDown: 0, rate: 2.9 },
];

/** Тухайн урьдчилгаанд ногдох сарын хүү. */
export function rateForDownPercent(downPercent) {
  const down = Math.max(0, Number(downPercent) || 0);
  const band = INTEREST_BANDS.find((b) => down >= b.minDown);
  return band ? band.rate : INTEREST_BANDS[INTEREST_BANDS.length - 1].rate;
}

/**
 * Дараагийн (хямд) шат — хямд хүүнд ойрхон байгаа хүнийг түлхэхэд:
 * 17% урьдчилгаатай бол { minDown: 20, rate: 2.8 }-ийг буцаана. Хамгийн
 * сайн шатанд аль хэдийн байвал null.
 */
export function nextInterestBand(downPercent) {
  const down = Math.max(0, Number(downPercent) || 0);
  const better = INTEREST_BANDS.filter((b) => b.minDown > down).sort(
    (a, b) => a.minDown - b.minDown
  );
  return better[0] ?? null;
}

/** Картын гарчиг болон тооцооны эхлэлд харуулах хугацаа (сараар). */
export const DISPLAY_TERM_MONTHS = 48;

/** Урьдчилгаа хассаны дараах зээлийн үндсэн дүн. */
export function calcLoanAmount(price, downPercent) {
  const p = Math.max(0, price || 0);
  const d = Math.min(100, Math.max(0, downPercent || 0));
  return Math.max(0, p - (p * d) / 100);
}

/**
 * EQUAL-PAYMENT (annuity) — худалдан авагч эхнээс эцэс хүртэл сар болгон
 * ИЖИЛ дүн төлнө. Дилерийн гэрээнд бичдэг томьёо нь энэ:
 *
 *   payment = L · r / (1 − (1 + r)^−n)
 */
export function calcAnnuity(loanAmount, monthlyRatePercent, months) {
  const L = Math.max(0, loanAmount || 0);
  const r = (monthlyRatePercent || 0) / 100;
  const n = Math.max(0, Math.trunc(months));
  if (n <= 0) return { monthly: 0, totalInterest: 0, total: L };
  // Хүүгүй зээл бол зүгээр л үндсэн дүнг тэнцүү хуваана (0-д хуваахаас сэргийлнэ).
  const monthly = r === 0 ? L / n : (L * r) / (1 - Math.pow(1 + r, -n));
  const total = monthly * n;
  return { monthly, totalInterest: Math.max(0, total - L), total };
}
