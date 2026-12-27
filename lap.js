// СКТО | Бесконечный круг, 1.8.1. Embedded guest scene. Source: SKTO-Ice-1.8.1.zip
// Runs only in memory. No boot script, storage, network, or service worker.
function createLapGuest(){
const __m={};
__m['bignum.js']=(()=>{
// BN: большие числа m·10^e, 1<=m<10. Неотрицательные; вычитание не уходит ниже нуля.
const L10 = Math.log10;
const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'Ud', 'Dd', 'Td', 'Qad', 'Qid', 'Sxd', 'Spd', 'Ocd', 'Nod', 'Vg'];
class BN {
  constructor(m = 0, e = 0) { this.m = m; this.e = e; }
  static zero() { return new BN(0, 0); }
  static from(x) { return x instanceof BN ? x : typeof x === 'string' ? BN.parse(x) : BN.num(x); }
  static num(x) { if (!(x > 0) || !isFinite(x)) return new BN(0, 0); return new BN(x, 0).norm(); }
  static exp10(l) { if (!isFinite(l)) return BN.zero(); const e = Math.floor(l); return new BN(Math.pow(10, l - e), e).norm(); }
  static parse(s) {
    const t = String(s).split('e'); const m = parseFloat(t[0]), e = parseInt(t[1] || '0', 10);
    if (!(m > 0) || !isFinite(m) || !isFinite(e)) return BN.zero();
    return new BN(m, e).norm();
  }
  norm() {
    if (!(this.m > 0) || !isFinite(this.m) || !isFinite(this.e)) { this.m = 0; this.e = 0; return this; }
    if (this.m >= 10 || this.m < 1) { const d = Math.floor(L10(this.m)); this.m /= Math.pow(10, d); this.e += d;
      if (this.m >= 10) { this.m /= 10; this.e++; } else if (this.m < 1) { this.m *= 10; this.e--; } }
    return this;
  }
  get isZero() { return this.m === 0; }
  add(b) { b = BN.from(b); if (this.isZero) return b; if (b.isZero) return this;
    if (this.e >= 0 && b.e >= 0 && this.e < 15 && b.e < 15) return BN.num(this.toNumber() + b.toNumber()); // малые значения: без накопления погрешности
    const d = this.e - b.e;
    if (d > 16) return this; if (d < -16) return b; return new BN(this.m + b.m * Math.pow(10, -d), this.e).norm(); }
  sub(b) { b = BN.from(b); if (b.isZero) return this; if (this.cmp(b) <= 0) return BN.zero();
    if (this.e >= 0 && b.e >= 0 && this.e < 15 && b.e < 15) return BN.num(this.toNumber() - b.toNumber());
    const d = this.e - b.e;
    if (d > 16) return this; return new BN(this.m - b.m * Math.pow(10, -d), this.e).norm(); }
  mul(b) { b = BN.from(b); if (this.isZero || b.isZero) return BN.zero(); return new BN(this.m * b.m, this.e + b.e).norm(); }
  div(b) { b = BN.from(b); if (this.isZero || b.isZero) return BN.zero(); return new BN(this.m / b.m, this.e - b.e).norm(); }
  pow(p) { if (this.isZero) return p === 0 ? BN.num(1) : BN.zero(); return BN.exp10((L10(this.m) + this.e) * p); }
  log10() { return this.isZero ? -Infinity : L10(this.m) + this.e; }
  cmp(b) { b = BN.from(b); if (this.isZero) return b.isZero ? 0 : -1; if (b.isZero) return 1;
    if (this.e !== b.e) return this.e > b.e ? 1 : -1; return this.m === b.m ? 0 : this.m > b.m ? 1 : -1; }
  gt(b) { return this.cmp(b) > 0; } gte(b) { return this.cmp(b) >= 0; } lt(b) { return this.cmp(b) < 0; } lte(b) { return this.cmp(b) <= 0; }
  eq(b) { return this.cmp(b) === 0; }
  toNumber() { if (this.isZero) return 0; if (this.e > 308) return Infinity; return Number(this.m + 'e' + this.e); } // десятичное восстановление: целые точны, дробная часть не теряется
  floor() { if (this.e >= 15) return this; if (this.e < 0) return BN.zero(); const v = this.toNumber(); return BN.num(Math.floor(v + Math.min(v * 1e-13, 1e-6))); } // допуск только на шум вычислений (≤1e-6), не на реальную дробь
  ceil() { if (this.e >= 15) return this; const v = this.toNumber(); return BN.num(Math.ceil(v - Math.min(v * 1e-13, 1e-6))); }
  toJSON() { return { $bn: this.isZero ? '0e0' : this.m.toPrecision(15) + 'e' + this.e }; }
  toSci(d = 3) { return this.isZero ? '0' : this.m.toFixed(d) + 'e' + this.e; }
  toString() { return this.fmt(); }
  fmt() {
    if (this.isZero) return '0';
    const tr = (v, d) => { const f = Math.pow(10, d); return (Math.floor(v * f + 1e-9) / f).toFixed(d); }; // усечение: не показываем больше, чем есть
    if (this.e < 3) { const v = this.toNumber(); return v < 10 ? tr(v, 2).replace(/\.?0+$/, '') : v < 100 ? tr(v, 1).replace(/\.0$/, '') : String(Math.floor(v)); }
    const i = Math.floor(this.e / 3); if (i >= SUF.length) return this.toSci(2);
    const v = this.m * Math.pow(10, this.e % 3); return (v < 10 ? tr(v, 2) : v < 100 ? tr(v, 1) : tr(v, 0)) + SUF[i];
  }
}
const reviveBN = (k, v) => (v && typeof v === 'object' && typeof v.$bn === 'string') ? BN.parse(v.$bn) : v;
// Сумма k цен геометрической прогрессии — без циклов по покупкам.
function geomCost(first, r, k) {
  if (!(k > 0)) return BN.zero();
  if (k === 1) return first.ceil();
  const lr = L10(r);
  // Малые суммы: ровно сумма ceil(цена каждой единицы) — совпадает с последовательными покупками.
  // Крупные (>1e12 за единицу): замкнутая формула, расхождение с поштучным округлением < 1e-11 от суммы.
  if (first.mul(BN.exp10((k - 1) * lr)).log10() < 12) { let t = 0; for (let j = 0; j < k; j++) t += first.mul(BN.exp10(j * lr)).ceil().toNumber(); return BN.num(t); }
  return first.mul(BN.exp10(k * lr).sub(1)).div(r - 1).ceil();
}
// Максимальное k, при котором geomCost <= budget (никогда не превышает бюджет).
function maxGeom(first, r, budget) {
  budget = BN.from(budget);
  if (first.ceil().gt(budget)) return 0;
  let k = Math.floor(BN.num(1).add(budget.mul(r - 1).div(first)).log10() / L10(r));
  if (!isFinite(k) || k < 1) k = 1;
  for (let i = 0; i < 6 && k > 0 && geomCost(first, r, k).gt(budget); i++) k--;
  for (let i = 0; i < 3 && geomCost(first, r, k + 1).lte(budget); i++) k++;
  return k;
}

return {BN,reviveBN,geomCost,maxGeom};})();
__m['config.js']=(()=>{
// Централизованные параметры экономики. Все значения — начальные, подлежат балансировке симуляцией.
const TUNE = (typeof process !== 'undefined' && process.env && process.env.TUNE) ? JSON.parse(process.env.TUNE) : {};
const VERSION = '1.8.1';
const SAVE_VERSION = 2;
const DB_NAME = 'skto-infinite-ice-db' + (globalThis.location?.protocol==='file:'?'-club':'');
const CACHE_PREFIX = 'skto-infinite-ice-';
const GROWTH = 1.15;
const OFFLINE_CAP_SEC = 5 * 3600;
const SOURCES = [
  { id: 'skater', name: 'Конькобежец', c0: 50, inc: 1 },
  { id: 'coach', name: 'Тренер', c0: 500, inc: 8 },
  { id: 'group', name: 'Тренировочная группа', c0: 4000, inc: 45 },
  { id: 'section', name: 'Конькобежная секция', c0: 30000, inc: 250 },
  { id: 'school', name: 'Спортивная школа', c0: 250000, inc: 1400 },
  { id: 'center', name: 'Тренировочный центр', c0: 2e6, inc: 8000 },
  { id: 'palace', name: 'Ледовый дворец', c0: 18e6, inc: 45000 },
  { id: 'academy', name: 'Национальная академия', c0: 160e6, inc: 260000 },
  { id: 'intl', name: 'Международный центр', c0: 1.5e9, inc: 1.5e6 },
  { id: 'fed', name: 'Федерация', c0: 15e9, inc: 9e6 },
  { id: 'world', name: 'Мировая академия', c0: 150e9, inc: 55e6 },
];
const UPG = {
  push:  { name: 'Сила толчка', c0: 25, g: 1.22 },
  tech:  { name: 'Техника', c0: 250, g: 1.35 },
  speed: { name: 'Скоростная подготовка', c0: 2500, g: 1.4 },
  eff:   { name: 'Эффективность тренировки', c0: 1e4, g: 1.45 },
  syn:   { name: 'Синергия команды', c0: 1e5, g: 1.8, max: 20, unlockEarned: 1e5 },
};
const UNLOCK = { feederShare: TUNE.feederShare ?? 0.15, minUnits: 60, minEff: 2, rankShare: 0.5, rankUnitsPerLevel: 20, rankMastery: 5 };
// Первые семь: [id, город, каток, округ, ценник, доход, стоимость открытия, порог заработка, донор]
const C1 = [
  ['tula', 'Тула', 'Заречье', 'CFO', 1, 1, 0, 0, null],
  ['ivanovo', 'Иваново', 'Спартак', 'CFO', 1.5, 1.8, 5e4, 1e5, 'tula'],
  ['kolomna', 'Коломна', 'Конькобежный центр', 'CFO', 2.5, 3.2, 2.8e10, 5.6e10, 'ivanovo'],
  ['chelyabinsk_ul', 'Челябинск', 'Уральская молния', 'UFO', 4, 5.5, 5.4e14, 1.08e15, 'kolomna'],
  ['irkutsk', 'Иркутск', 'Байкал', 'SFO', 7, 10, 5.2e16, 1.04e17, 'chelyabinsk_ul'],
  ['moscow', 'Москва', 'Крылатское', 'CFO', 12, 18, 2.9e17, 5.8e17, 'irkutsk'],
  ['sochi', 'Сочи', 'Адлер-Арена (историческая)', 'YUFO', 20, 32, 1.05e18, 2.1e18, 'moscow'],
];
// Дополнительные: [id, город, каток, округ, ступень k, предшественник в том же округе или null (точка входа в округ)]
// Каток «Инга» исключён из игры (подэтап 3в); коэффициенты остальных катков зафиксированы по прежним индексам.
const C2 = [
  ['murom', 'Муром', 'Энергия (333 м)', 'CFO', 0, 'moscow'], ['vologda', 'Вологда', 'Локомотив', 'SZFO', 0, null], ['nnovgorod', 'Нижний Новгород', 'Труд', 'PFO', 0, null],
  ['kirov', 'Киров', 'Динамо', 'PFO', 1, 'nnovgorod'], ['olenegorsk', 'Оленегорск', 'Олимп', 'SZFO', 1, 'vologda'], ['kemerovo', 'Кемерово', 'Кузбасс', 'SFO', 1, 'irkutsk'],
  ['birobidzhan', 'Биробиджан', 'Дальсельмаш', 'DFO', 2, null], ['kislovodsk', 'Кисловодск', 'Вымышленный проект конькобежного центра', 'SKFO', 2, null], ['barnaul', 'Барнаул', 'Клевченя', 'SFO', 2, 'kemerovo'],
  ['chita', 'Чита', 'СОК «Высокогорье»', 'DFO', 3, 'birobidzhan'], ['khabarovsk', 'Хабаровск', 'Юность', 'DFO', 4, 'chita'],
];
const OLD_IDX = { murom: 0, vologda: 1, nnovgorod: 2, kirov: 4, olenegorsk: 5, kemerovo: 6, birobidzhan: 7, kislovodsk: 8, barnaul: 9, chita: 10, khabarovsk: 11 };
const EXTRA = { base: TUNE.base ?? 1.5e18, step: TUNE.step ?? 4, thresholdMul: 2, priceFrom: 25, priceTo: 1000, ratioFrom: 1.65, ratioSlope: 0.1 };
const RINKS = [
  ...C1.map(([id, city, name, district, priceCoef, incomeCoef, openCost, earn, feeder], i) => { const f = (TUNE.c1 || [])[i] ?? 1; return { id, city, name, district, priceCoef, incomeCoef, openCost: openCost * f, earn: earn * f, feeder, chapter: 1 }; }),
  ...C2.map(([id, city, name, district, k, feeder]) => {
    const priceCoef = Math.round(EXTRA.priceFrom * Math.pow(EXTRA.priceTo / EXTRA.priceFrom, OLD_IDX[id] / 11));
    const openCost = EXTRA.base * Math.pow(EXTRA.step, k);
    const incomeCoef = Math.round(priceCoef * (EXTRA.ratioFrom + EXTRA.ratioSlope * Math.log10(priceCoef / EXTRA.priceFrom)) * 10) / 10;
    return { id, city, name, district, priceCoef, incomeCoef, openCost, earn: openCost * EXTRA.thresholdMul, feeder, chapter: 2, tier: k };
  }),
];
const RINK_BY_ID = Object.fromEntries(RINKS.map(r => [r.id, r]));
const DISTRICTS = ['CFO', 'SZFO', 'PFO', 'UFO', 'SFO', 'DFO', 'YUFO', 'SKFO'];
const DISTRICT_RINKS = Object.fromEntries(DISTRICTS.map(d => [d, RINKS.filter(r => r.district === d).map(r => r.id)]));
const PERKS = { kolomna: { auto: 0.05 }, chelyabinsk_ul: { manual: 0.05 }, irkutsk: { auto: 0.05 } };
const NETWORK = { moscow: 0.02 }; // множитель всей сети при открытом катке
const RANK = { baseCost: TUNE.rankBase ?? 1e6, baseExp: TUNE.rankExp ?? 3, growth: 2.4, mult: TUNE.rankMult ?? 1.1, reserveMax: TUNE.resMax ?? 0.04, reserveD: 0.92 }; // +доход ×mult за каждый ранг // A = 1e6 * priceCoef^3
const POWER = { logScale: 100, rankPts: 40, firstOpen: 100, mastery: 500, allMastery: 2000, S: 1000,
  firstThreshold: 1000, growth: 1.5, earlySteps: 8, lateStep: 0.12, permBonus: 0.005, permCap: 0.10, tempBonus: 0.15, tempSec: 600 };
const HERITAGE = { base: TUNE.hBase ?? 3e20, scale: TUNE.hScale ?? 30, perPoint: 0.01, minEarnedGen: TUNE.hMin ?? 3e20 };
const RANK_NAMES = ['Начальный каток', 'Развитый каток', 'Тренировочный центр', 'Центр чемпионов', 'Центр национального уровня', 'Национальный уровень II', 'Национальный уровень III', 'Элитный уровень', 'Легендарный уровень'];
const TITLES = [[0, 'Начинающий конькобежец'], [2000, 'Хозяин льда'], [5000, 'Мастер катка'], [10000, 'Мастер ледовых арен'], [20000, 'Легенда округа'], [40000, 'Чемпион России'], [80000, 'Великий наставник'], [160000, 'Архитектор ледовой империи'], [320000, 'Легенда конькобежного спорта']];
const ABBR = { CFO: 'ЦФО', SZFO: 'СЗФО', PFO: 'ПФО', UFO: 'УФО', SFO: 'СФО', DFO: 'ДФО', YUFO: 'ЮФО', SKFO: 'СКФО' };
const NAMES_DISTRICT = { CFO: 'Центральный', SZFO: 'Северо-Западный', PFO: 'Приволжский', UFO: 'Уральский', SFO: 'Сибирский', DFO: 'Дальневосточный', YUFO: 'Южный', SKFO: 'Северо-Кавказский' };

// Описание удалённого катка «Инга» — только для миграции сохранений 3б (возмещение вложений и сохранение исторической мощи).
const LEGACY = { chelyabinsk_inga: { id: 'chelyabinsk_inga', district: 'UFO', priceCoef: Math.round(25 * Math.pow(40, 3 / 11)), openCost: 1.5e18 * 4 } };
// ---- Подэтап 3в: улучшения округов (7 направлений), общероссийские, модернизация источников, золотой конькобежец, соревнования
const DU = { // c0 — цена 1-го уровня на единицу «масштаба округа» (сумма коэффициентов дохода его катков), g — рост цены за уровень
  youth:  { name: 'Детско-юношеский спорт', c0: TUNE.duc ?? 3e16, g: 1.6, e: 0.06, desc: 'Автодоход катков округа +6% за уровень' },
  coach:  { name: 'Тренерский состав', c0: TUNE.duc ?? 3e16, g: 1.6, f: 0.975, floor: 0.25, desc: 'Источники катков округа дешевле на 2,5% за уровень (до −75%)' },
    infra:  { name: 'Спортивная инфраструктура', c0: TUNE.duc ?? 3e16, g: 1.6, add: TUNE.infra ?? 2, desc: 'Каждый тип источников катков округа считается на 2 единицы больше за уровень (множители ×2 наступают раньше)' },
  method: { name: 'Методика подготовки', c0: TUNE.duc ?? 3e16, g: 1.6, e: 0.12, synMax: 0.25, desc: 'Ручной доход катков округа +12% за уровень; предел синергии растёт (до +25%)' },
  comp:   { name: 'Соревнования округа', c0: TUNE.duc ?? 3e16, g: 1.6, max: 0.5, str: 0.25, desc: 'Награды соревнований на катках округа растут (до +50%), сила команды +0,25 за уровень' },
  reserve:{ name: 'Спортивный резерв', c0: TUNE.duc ?? 3e16, g: 1.6, desc: 'Бонус за ранг катков округа растёт (предел ×1,14 за ранг вместо ×1,10)' },
  sci:    { name: 'Наука и технологии', c0: TUNE.duc ?? 3e16, g: 1.6, e: 0.02, disc: 0.98, desc: 'Автодоход округа +2% за уровень, улучшения округа дешевле на 2% (до −60%)' },
};
const DU_POWER = 10; // мощи за каждый впервые достигнутый уровень
const NAT = {
  prep:  { name: 'Национальная система подготовки', c0: TUNE.natc ?? 1e21, g: 2.0, f: 1.06, desc: 'Весь доход сети ×1,06 за уровень' },
  coach: { name: 'Тренерский состав России', c0: TUNE.natc ?? 1e21, g: 1.7, f: 0.97, floor: 0.05, desc: 'Источники во всех катках дешевле на 3% за уровень (до −95%)' },
  arena: { name: 'Модернизация арен', c0: TUNE.natc ?? 1e21, g: 1.7, f: 0.95, floor: 0.05, desc: 'Повышение рангов дешевле на 5% за уровень (до −95%)' },
  sci:   { name: 'Спортивная наука', c0: TUNE.natc ?? 1e21, g: 1.7, f: 0.95, floor: 0.2, desc: 'Модернизация источников дешевле на 5% за уровень (до −80%)' },
  anal:  { name: 'Технологии анализа тренировок', c0: TUNE.natc ?? 1e21, g: 1.7, compMax: 0.3, desc: 'Золотой конькобежец чаще (интервал −3%), его бонусы длиннее (+3%), награды соревнований растут (до +30%)' },
  reg:   { name: 'Конькобежный спорт в регионах', c0: TUNE.natc ?? 1e21, g: 1.8, add: 3, desc: 'Каждый тип источников по всей сети считается на 3 единицы больше за уровень' },
  syn:   { name: 'Сетевая синергия', c0: TUNE.natc ?? 1e21, g: 1.5, cap: 1, d: 0.97, desc: 'Каждый толчок приносит ещё долю общего автодохода сети (до +100% за толчок)' },
  intl:  { name: 'Международная программа', c0: TUNE.natc ?? 1e21, g: 1.8, e: 0.02, desc: 'Весь доход +2% за уровень' },
};
const NAT_POWER = 30;
// Сетевая синергия (после Сочи): каждый толчок приносит долю ОБЩЕГО автодохода сети. Делает ручную игру значимой при любом числе катков.
const NSYN = { name: 'Сетевая синергия', c0: TUNE.nsc ?? 1e16, g: 1.35, cap: TUNE.nscap ?? 1.5, d: 0.97, power: 12, desc: 'Каждый толчок приносит долю общего автодохода всей сети катков (до 150% за толчок)' };
const MOD = { base: TUNE.modb ?? 3e11, g: 4, mult: 1.4, unlockDistricts: true, power: 15, desc: 'Модернизация типа источника: его доход на всех катках ×1,4 за уровень' };
const GOLD = { min: 300, max: 600, vis: 12, queueMax: 5, kinds: [
  { id: 'all3', name: 'Идеальный лёд', kind: 'all', mult: 3, sec: 60 }, { id: 'man10', name: 'Спринтерский рывок', kind: 'manual', mult: 10, sec: 30 },
  { id: 'auto5', name: 'Тренировочный сбор', kind: 'auto', mult: 5, sec: 60 }, { id: 'spons', name: 'Спонсор', instant: 600 },
  { id: 'wr', name: 'Мировой рекорд', kind: 'all', mult: 7, sec: 20 }, { id: 'man25', name: 'Золотые коньки', kind: 'manual', mult: 25, sec: 15 } ] };
const MEDAL = [0, 0.6, 1, 1.4];
const COMPS = [
  { id: 'city', name: 'Городские соревнования', tier: 1, T: 900, k: 0.006, need: 1 },
  { id: 'region', name: 'Региональные соревнования', tier: 2, T: 1800, k: 0.0075, need: 2 },
  { id: 'inter', name: 'Межрегиональные соревнования', tier: 3, T: 3600, k: 0.009, need: 3 },
  { id: 'district', name: 'Первенство федерального округа', tier: 4, T: 7200, k: 0.0105, need: 4, needMastered: 1 },
  { id: 'russia', name: 'Всероссийские соревнования', tier: 5, T: 14400, k: 0.012, need: 5, needMastered: 4 },
  { id: 'world', name: 'Международные соревнования', tier: 6, T: 18000, k: 0.0135, need: 6, needMastered: 8 },
  { id: 'olymp', name: 'Олимпийские соревнования в Сочи (историческая арена)', tier: 7, T: 18000, k: 0.0165, need: 7, host: 'sochi', needMastered: 1 },
];
// Защита от автокликеров: за любую скользящую секунду засчитывается не более CLICK_CAP нажатий; лишние отклоняются (без штрафов). Обычная игра пальцами (до ~8–10 нажатий/с в пике) не затрагивается.
const CLICK_CAP = 12; // строгий предел: не более 12 засчитанных нажатий за любую скользящую секунду
const CUP_POINTS = 20; // мощи за кубок = 20 × медаль × ступень (один раз за пару «соревнование — медаль»)

return {VERSION,SAVE_VERSION,DB_NAME,CACHE_PREFIX,GROWTH,OFFLINE_CAP_SEC,SOURCES,UPG,UNLOCK,EXTRA,RINKS,RINK_BY_ID,DISTRICTS,DISTRICT_RINKS,PERKS,NETWORK,RANK,POWER,HERITAGE,RANK_NAMES,TITLES,ABBR,NAMES_DISTRICT,LEGACY,DU,DU_POWER,NAT,NAT_POWER,NSYN,MOD,GOLD,MEDAL,COMPS,CLICK_CAP,CUP_POINTS};})();
__m['skater.js']=(()=>{
// Мой спортсмен. Источник прогресса — максимальные ранги катков за все поколения.
// И коллекция, и права на форму вычисляются, поэтому повторная загрузка ничего не удваивает.
const GIFTS={
 tula:['Тульский пряник','cookie','Узор из белой глазури и клеймо родного катка.'],
 ivanovo:['Ивановский ситец','fabric','Цветы на ткани напоминают о текстильных мастерских города.'],
 kolomna:['Коробочка пастилы','candy','Яблочная пастила с видом на Коломенский кремль.'],
 chelyabinsk_ul:['Осколок метеорита','rock','Частичка космоса на память об уральском льде.'],
 irkutsk:['Байкальская нерпа','seal','Маленький обитатель Байкала на прозрачной льдине.'],
 moscow:['Спасская башня','tower','Миниатюрные куранты на Красной площади.'],
 sochi:['Пальма у моря','palm','Тёплое воспоминание о стартах на побережье.'],
 murom:['Муромский калач','bread','Румяный калач с пышной дужкой, как на гербе города.'],
 vologda:['Вологодское кружево','lace','Ажурная снежинка на память о местных кружевницах.'],
 nnovgorod:['Хохломская ложка','spoon','Золотые листья и яркие ягоды нижегородской росписи.'],
 kirov:['Дымковский конь','pony','Вятская игрушка с радужными кольцами на белой глине.'],
 olenegorsk:['Северный олень','deer','Маленький хранитель заснеженных сопок Кольского полуострова.'],
 kemerovo:['Вагонетка Кузбасса','cart','Вагонетка с блестящими угольками для коллекции.'],
 birobidzhan:['Скрипка с набережной','violin','Мелодия вечерней прогулки у Биры.'],
 kislovodsk:['Нарзанник','jug','Узорная кружка для воды из горных источников.'],
 barnaul:['Алтайская ваза','vase','Каменное кружево в память об алтайских мастерах.'],
 chita:['Забайкальский багульник','flower','Весенний букет с розовыми лепестками.'],
 khabarovsk:['Амурский тигр','tiger','Полосатый талисман дальневосточной команды.']
};
const TULA=[GIFTS.tula,['Тульский самовар','samovar','После вечерней тренировки вся команда собирается за чаем.'],['Подкованная блоха','flea','Крохотный шедевр Левши под увеличительным стеклом.']];
const HAIR=['#6c3728','#231e2b','#bf692e','#e7b961','#81482d','#af6683'];
const SKIN=['#ffbf90','#e8a175','#ad6947','#794637'];
const SUITS=[
 ['Старт','#182e50','#e23b45','#f4faff','#62c5fa'],
 ['Север','#113a6d','#00acda','#defbff','#5de4f8'],
 ['Импульс','#301c60','#8d49e9','#ffb9ed','#fe55bf'],
 ['Команда СКТО','#12192a','#ea1934','#f2f8ff','#ffbf41'],
 ['Легенда','#141b36','#e08922','#fff4ba','#fbd05f']
];
const SLOTS=[
 ['suit','Комбинезон','к толчку и автодоходу',0.5,'%'],
 ['boot','Ботинки','за толчок',1,'%'],
 ['blade','Лезвия','к автодоходу',1,'%'],
 ['glass','Очки','к надбавке за серию',2,'%'],
 ['glove','Перчатки','к удержанию серии',0.15,' с'],
 ['hat','Шлем','к призовым',1,'%']
];
const CARE=[['snack','Перекус','Сил прибавилось!'],['warm','Разминка','Отличная разминка!'],['sleep','Отдых','Можно снова на лёд!'],['polish','Заточка','Лезвия как новые!']];
const WANTS=[[1,1],[1,2],[3,3],[7,4],[18,5]];
function initialSkater(){return {name:'',sex:0,skin:0,hair:0,gear:{suit:0,boot:0,blade:0,glass:0,glove:0,hat:0},care:{},shelf:''}}
function best(r){return Math.max(r?.open?1:0,r?.rank||0,r?.maxRank||0,r?.firstOpened?1:0)}
function giftLevel(r){const k=best(r);return k>=5?3:k>=3?2:k?1:0}
function lineLevel(s){
 let n=0,rk=0;for(const r of Object.values(s.rinks)){const k=best(r);if(k>0)n++;if(k>rk)rk=k}
 let i=4;while(i>0&&(WANTS[i][0]>n||WANTS[i][1]>rk))i--;return i
}
function plainName(x){return Array.from(String(x||'').replace(/[<>\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/gu,' ')).slice(0,18).join('')}
// У двух образов свои имена и общая экипировка. В сохранениях до 1.2 этих полей нет.
function chooseLook(d,which){
 if(![0,1,2].includes(which))return;
 const mao=which===2;
 if(!!d.mao!==mao){
   const current=plainName(d.name);
   d.name=plainName(d.otherName)||(mao?'Мей Мей':'Саша');
   d.otherName=current;d.mao=mao
 }
 if(!mao)d.sex=which
}
function normalizeSkater(s){
 const t=s.skater||{},a=initialSkater(),lim=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n?v:0,k=lineLevel(s);
 a.name=plainName(t.name);a.sex=lim(t.sex,1);a.skin=lim(t.skin,SKIN.length-1);a.hair=lim(t.hair,HAIR.length-1);
 if(t.ml===true&&s.arcade?.chess?.unlocked===true){a.ml=true;a.name='MicroLazer';a.sex=0}else if(t.mao===true)a.mao=true;
 if(typeof t.otherName==='string'&&plainName(t.otherName))a.otherName=plainName(t.otherName);
 if(a.name){
   for(const [id] of SLOTS)a.gear[id]=lim(t.gear?.[id],k);
   for(const [id] of CARE){let x=t.care?.[id];if(Number.isFinite(x)&&x>0)a.care[id]=Math.min(Date.now()+1200000,x)}
 }
 if(typeof t.shelf==='string'&&Object.hasOwn(GIFTS,t.shelf)&&best(s.rinks[t.shelf]))a.shelf=t.shelf;
 return a
}
function careCount(a,now=Date.now()){let n=0;if(!a?.name)return 0;for(const [id]of CARE)if(a.care[id]>now)n++;return n}
function takeCare(s,id,now=Date.now()){
 if(!s.skater?.name||!CARE.some(c=>c[0]===id))return false;
 s.skater.care[id]=now+1200000;return true
}
function dress(s,slot,level){
 if(!s.skater?.name||!Number.isInteger(level)||level<0||level>lineLevel(s))return false;
 if(slot==='all'){for(const [k]of SLOTS)s.skater.gear[k]=level}
 else if(SLOTS.some(v=>v[0]===slot))s.skater.gear[slot]=level;
 else return false;return true
}
const gearValue=(s,slot)=>s.skater?.name?s.skater.gear[slot]||0:0;
const autoFactor=(s,id)=>(1+giftLevel(s.rinks[id])*.01)*(1+.01*gearValue(s,'blade')+.005*gearValue(s,'suit'));
const pushFactor=s=>1+.01*(gearValue(s,'boot')+careCount(s.skater))+.005*gearValue(s,'suit');
const prizeFactor=s=>1+.01*gearValue(s,'hat');
const comboExtra=s=>.02*gearValue(s,'glass');
const comboTime=s=>700+150*gearValue(s,'glove');

return {GIFTS,TULA,HAIR,SKIN,SUITS,SLOTS,CARE,WANTS,initialSkater,best,giftLevel,lineLevel,plainName,chooseLook,normalizeSkater,careCount,takeCare,dress,gearValue,autoFactor,pushFactor,prizeFactor,comboExtra,comboTime};})();
__m['team.js']=(()=>{
// Карточки героев хранят только косметику. Остальные поля остаются в общем skater.
// Индекс 0 — спортсмен, 1 — спортсменка, 2 — ирбис. Не используем выбранное имя как ключ.
const {plainName,SKIN,HAIR,best}=__m['skater.js'];
const ROLES=['Конькобежец','Конькобежка','Мей Мей'];
const NAMES=['Саша','Алиса','Мей Мей'];
const ML=3;
const roleOf=a=>a?.ml?ML:a?.mao===true?2:a?.sex===1?1:0;
const valid=i=>[0,1,2].includes(i);
const pick=(v,m,f)=>Number.isInteger(v)&&v>=0&&v<m?v:f;
function person(i,v){
 return {name:plainName(v?.name)||NAMES[i],skin:pick(v?.skin,SKIN.length,0),hair:pick(v?.hair,HAIR.length,i===1?2:0)}
}
function normalizeTeam(s){
 const a=s.skater;
 if(!a?.name)return null;
 const old=s.clubHeroes||{},current=a.ml?(valid(old.first)?old.first:0):roleOf(a);
 let first=valid(old.first)?old.first:current;
 let second=valid(old.second)&&old.second!==first&&best(s.rinks.kolomna)?old.second:null;
 // При импорте старой версии оставляем на льду именно сохранённого героя.
 if(!best(s.rinks.sochi)&&current!==first&&current!==second){
   if(best(s.rinks.kolomna))second=current;
   else first=current
 }
 const list=ROLES.map((_,i)=>person(i,old.list?.[i]));
 if(!old.list&&a.otherName){
   const other=a.mao?a.sex:2;
   list[other]=person(other,{name:a.otherName,skin:a.skin,hair:a.hair})
 }
 if(!a.ml)list[current]=person(current,a);
 return {first,second,list}
}
function teamStatus(s,i){
 if(i===ML)return s.skater?.name&&s.arcade?.chess?.unlocked===true?'open':'chess';
 if(!valid(i))return 'blocked';
 if(!s.skater?.name)return 'start';
 const t=s.clubHeroes||normalizeTeam(s);
 if(t.first===i||best(s.rinks.sochi))return 'open';
 if(!best(s.rinks.kolomna))return 'kolomna';
 if(!valid(t.second))return 'invite';
 return t.second===i?'open':'sochi'
}
function teamSize(s){return ROLES.filter((_,i)=>teamStatus(s,i)==='open').length}
function heroDraft(s,i){
 if(i===ML)return {...s.skater,name:'MicroLazer',ml:true,mao:false,sex:0,gear:{...s.skater.gear}};
 if(!valid(i))return null;
 const a=s.skater, data=a.name&&i===roleOf(a)?a:s.clubHeroes?.list?.[i];
 const {ml,...base}=a;return {...base,...person(i,data),gear:{...a.gear},mao:i===2,sex:i===2?a.sex:i}
}
// Только кнопка подтверждения меняет постоянный состав. Вызов из примерочной не открывает героя.
function setHero(s,i,d,confirm=false){
 const name=plainName(d?.name),status=teamStatus(s,i);
 if(!name||!(status==='open'||confirm&&(status==='start'||status==='invite')))return false;
 const a=s.skater,t=normalizeTeam(s)||{first:i,second:null,list:ROLES.map((_,i)=>person(i))};
 const prev=a.ml?t.first:roleOf(a);
 if(i===ML){
  s.clubHeroes=t;Object.assign(a,{name:'MicroLazer',ml:true,mao:false,sex:0});
  return true
 }
 delete a.ml;
 if(status==='invite')t.second=i;
 t.list[i]=person(i,d);
 const opposite=i===2?(prev===2?a.sex:prev):2;
 Object.assign(a,t.list[i],{mao:i===2,sex:i===2?opposite:i,otherName:t.list[opposite].name});
 s.clubHeroes=t;
 return true
}

return {ROLES,NAMES,ML,roleOf,normalizeTeam,teamStatus,teamSize,heroDraft,setHero};})();
__m['season.js']=(()=>{
// Полуоткрытый интервал в московском времени. Не зависит от часового пояса устройства.
// Событие задано для одного сезона. Флаг активности в сохранение не записывается.
const EVENT_START=Date.parse('2026-12-14T00:00:00+03:00');
const EVENT_END=Date.parse('2027-01-10T00:00:00+03:00');
const CUP='skto-winter-2027';
function newYear(now=Date.now()){return now>=EVENT_START&&now<EVENT_END}
function winterLook(s,now=Date.now()){return newYear(now)&&s.ui.winterWear!==false}
function getCup(s,now=Date.now()){
 if(!newYear(now)||!s.skater?.name||s.cosmetics.includes(CUP))return false;
 s.cosmetics.push(CUP);return true
}

return {EVENT_START,EVENT_END,CUP,newYear,winterLook,getCup};})();
__m['puzzles.js']=(()=>{
// Задачи проверены на единственность решения. Сборка банка в qa/puzzles.mjs.
const PUZZLES=[
 [
  "903802610281050003000300029806200091000006207570981000015068900308195046760003008",
  "050006209010057386300912500097000165500149870800600004600031400005090623000068790",
  "007600518600000920500000706961027054400009200200050000734010092056090071129736005",
  "713052608006003070024610030000700810100008003630049050540026089069874021080000000",
  "850004001030582769200309004583007040900835010007906830045698070098270403000000008",
  "004075296006290085029801300013080040760043001450610039090008063005030910030420000",
  "684000012000205089009408067096720158008900604075006000810640900960530840000001030",
  "001080009038010407294067185067003201402058903000100004000801300180096500900400010",
  "709002801003080492201000070420370109010509284090010030100850946960041305004006700",
  "408012975007084002021300080790200108010748500004901000172430009000007401006190230",
  "400008001906000407801047000694300508013500090050029010080904260500060179309012045",
  "000005403000403092243608001012000957074900008809032004430020000901000200725300149",
  "000380047000406852048000030080742190000000720210960483062500004074010269031024570",
  "080659107910207305720008006001060209807025400000104038190082050000400013008530702",
  "007961004698007120005080976183702400750000080006815039900170008000040690800020007",
  "000705106700001040581000709807064953630100000050000261295416307304090002008000400",
  "050040820604102057078300640502018070093075060710000280309067410067004008400800096",
  "900060857000000006650080900007050008506420070284173569120006784065040000479800630",
  "071035408590108030000070010730000001002709050109580002007050800203841709400097125",
  "060008173810300040023401856600004089080062000249807300000140600030000490096083001",
  "390501206007000308620803001042169030039200064156000020003010002005980603401032085",
  "709600513601507004000009700870160209260970831103852400406200007000091000057400100",
  "490680152000015300152903080068720000270054968049008520035000000804030200700001800",
  "010000000369015807078000015030854106785630200146709500000090362090040700800500001",
  "823070006609005012045002080904230057000950060050468039792013005038020971010000020",
  "420309007010040980059700014002405371970060425043200000000654039604030702000027008",
  "090048530608790104005600000317459208060803451080102390050000902040006800070980000",
  "400009000301840005069250180600400500814900200200081340937000802100500730506007490",
  "050970802071580409000431670300025006760004950805009004230090508007040060104650097",
  "020097060900046007460580091003004750600058000004923086039201504100800930700400618"
 ],
 [
  "005000400034100006700060950890504100010900085000030094257019040100300502000005710",
  "713052008006003000024610030000700810000008003630040000500026089069804021080000000",
  "709002801000080492001000070400300109010500284090010030100850046900001305004006700",
  "400008001900000407801047000690300500003500090050029010000904260500060170009002045",
  "000005003000400092243608001012000057074900008809032000430020000901000200025000149",
  "000380047000406802040000000080742190000000020210960483002500004074010069031020500",
  "080650107910207305720008006001060209007005000000100038190080050000000013008530700",
  "000700106700001040580000709807064953630100000050000061295400007304090002008000400",
  "050040800000102000078000640002010070090075060710000280309067400007004008400800096",
  "900060857000000006050080900007050008500400070204100509120006784005040000409000630",
  "390500000007000000020803001002169030039200064150000020000010000005980603401002085",
  "090048530608790004005000000317409200000803451080100390050000000000006800070980000",
  "000009000301840005009050080600400500810900200200080300037000802000500730506007490",
  "000970802071000400000430070300025006760004950805009004200090000007040060004650007",
  "408000002290400050070251804017000009000196070800005000020040005730080400900000700",
  "010400000650008000400062580035007620180050397046293108000000400007000000500320076",
  "032900000000251304000007090600000001000165800180002650007800032800300500320570486",
  "070000080060910507000038002700604200600000479020000803500479020009000000200000194",
  "050100007804070000000543010031050069780009030405706080540320006300007002020000000",
  "000580234048326901010497500009740600063000100000000000004900010000100490600004325",
  "600070008085020004400000030500007000203908000901205600300000006804060395106090472",
  "320000807000008000000093102205069004073840059069570300004200080810000070507080001",
  "080000000560000489010002005800020371000318950100900004695000720030000090208000140",
  "020350019000104065350070000140000007090060502230500000570006900400905271002040000",
  "200000000050007000360045100840090000905406003000002008100038705003004901080709600",
  "080965720004008009076000805040082360700400008000070090600000102035000986000890000",
  "030002905261095000900003100059708000740010500600054098006030000000600810004287000",
  "000930060960001380000000150019360000826004000350008046600410008008652013000000000",
  "009736000008010096001209050000057080000308002003604075830001000600800410000000030",
  "904000000018604000050800006006410035000780000000060180080000040005070021003941570"
 ],
 [
  "001080000030010400004007180067003001000058903000000004000000300180006500900400000",
  "000005003000400090203008001010000057004900000800032000030020000901000200025000040",
  "000380007000406802040000000080042190000000000210000403002500004070010069031020500",
  "007061000098007100005000906003702400750000080006810009900000008000040600800020000",
  "001030408500008030000070000730000000002009050009580002000000000200040709000000125",
  "709000503601007004000000700000060209000900030103052000400000007000090000050400100",
  "090008530600790004005000000300400200000803450080100390050000000000006800070980000",
  "000009000301840005009050080600400000800900200200080300007000800000000730006007490",
  "408000002200400050070251804017000009000196070800005000020040005030080400900000700",
  "000500230048026001010007000009740600063000100000000000004900010000100090600000325",
  "008000000030706520060080300002000031070309000000470090000027600005601000600000009",
  "305208070010900053000004000000002300600190020080003015000700000007080291000000800",
  "009730000000010096001200050000007080000308002003604005830001000600800410000000030",
  "024000800750000004000200030600000000982060500000000047005000986009007000400005000",
  "903040120070090500800700040005460903000000000000102000030000000060000750407000200",
  "100000070090120086000006030020008069000090003003452000000000000001003000070241000",
  "400060003020040000000003001000070800300052006094000000500004008700806590000530060",
  "020000807403000690080009010350010000002900006000004509000480000700000208000320001",
  "600000200403980500000602740005106000008003000040070030000040000014009057030700910",
  "576000003049153000001900000230006401060070309108300006050012000000000000000000640",
  "000100003836000400010007680000800090053700000000000504201900050000000000040510008",
  "000430700000000038000028905760500002000006000890000003000040007980100050170800020",
  "790030010080000504004010000956000701010054308000000050001560000540000000070040095",
  "006003004040081000000070000900300005500610070700090103001000007300002800000008030",
  "000000020500000097000704000820100640000067000900000800008003010006000900704090300",
  "700000500000000108062057000004000000900005820020006040000000030009300006007860950",
  "100700850000000000007800496040060000000070038003080005500300080900000000030010704",
  "009501000000000047800000509000009700060053000028067000000000070006745302002306105",
  "098006000040709000070080056002030040700000000000075060900100000000000034430007609",
  "200005910000204000907080000000010200140000560600002090090400100701800000028050007"
 ]
];

return {PUZZLES};})();
__m['sudoku.js']=(()=>{
const {PUZZLES}=__m['puzzles.js'];
const LEVELS=['Лёгкий','Средний','Сложный'];
const REWARDS=[1,4,5];
const SUDOKU_TIME=25*60000;
const cells=Array.from({length:81},(_,i)=>i);
function related(i,j){
 return (i/9|0)===(j/9|0)||i%9===j%9||((i/27|0)===(j/27|0)&&(i%9/3|0)===(j%9/3|0))
}
const PEERS=cells.map(i=>cells.filter(j=>j!==i&&related(i,j)));
// Ключом служит исходное поле, оно не меняется при ходах и не содержит ответов.
const answers=new WeakMap();
function solution(p){
 if(answers.has(p.given))return answers.get(p.given);
 const a=p.given.slice();
 function fill(){
  let best=-1,mask=0,min=10;
  for(const i of cells){
   if(a[i])continue;
   let options=0x3fe;
   for(const j of PEERS[i])options&=~(1<<a[j]);
   if(!options)return false;
   let count=0;
   for(let b=options;b;b&=b-1)count++;
   if(count<min){best=i;mask=options;min=count;if(min===1)break}
  }
  if(best<0)return true;
  for(let n=1;n<=9;n++)if(mask&(1<<n)){
   a[best]=n;if(fill())return true
  }
  a[best]=0;return false
 }
 const result=fill()?Object.freeze(a):null;
 answers.set(p.given,result);return result
}
const valid=(n,m)=>Number.isInteger(n)&&n>=0&&n<=m;
function puzzle(level,seed){
 let v=seed|0;
 const rand=n=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return Math.floor(v*n/4294967296)};
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 const perm=()=>shuffle([0,1,2]).flatMap(b=>shuffle([0,1,2]).map(y=>b*3+y));
 const pool=PUZZLES[level],base=pool[rand(pool.length)],rev=rand(2),r=perm(),c=perm(),map=[0,...shuffle([1,2,3,4,5,6,7,8,9])];
 return cells.map(i=>map[base[rev?c[i%9]*9+r[i/9|0]:r[i/9|0]*9+c[i%9]]])
}
function newPuzzle(level,training=false,seed=Math.floor(Math.random()*4294967296)){
 if(!valid(level,2))return null;
 const given=puzzle(level,seed);
 return {kind:'sudoku',level,seed,training,elapsed:0,given,grid:[...given],notes:Array(81).fill(0),idx:given.indexOf(0),pencil:false,history:[]}
}
function solved(p){
 return p.grid.every((n,i)=>n>0&&n<=9&&(!p.given[i]||n===p.given[i])&&!PEERS[i].some(j=>j<i&&p.grid[j]===n))
}
function readPuzzle(p){
 if(!valid(p.level,2)||!valid(p.seed,4294967295)||!Number.isFinite(p.elapsed)||p.elapsed<0||typeof p.training!=='boolean')return null;
 const r=newPuzzle(p.level,p.training,p.seed);
 if(![p.grid,p.notes].every(a=>Array.isArray(a)&&a.length===81))return null;
 for(const i of cells){
  if(!valid(p.grid[i],9)||!valid(p.notes[i],511)||r.given[i]&&p.grid[i]!==r.given[i])return null
 }
 r.pencil=!!p.pencil;r.elapsed=p.elapsed;r.idx=valid(p.idx,80)?p.idx:r.idx;
 r.grid=p.grid.slice();r.notes=p.notes.slice();
 if(Array.isArray(p.history))r.history=p.history.slice(-100).filter(a=>Array.isArray(a)&&a.length>=1&&a.length<=21&&a.every(z=>Array.isArray(z)&&z.length===3&&valid(z[0],80)&&!r.given[z[0]]&&valid(z[1],9)&&valid(z[2],511)));
 return solved(r)?null:r
}
function move(p,cmd,n){
 if(!p||p.kind!=='sudoku')return false;
 if(cmd==='cell'&&valid(n,80)){p.idx=n;return true}
 if(cmd==='pencil'){p.pencil=!p.pencil;return true}
 if(cmd==='undo'){
  const last=p.history.pop();if(!last)return false;
  p.idx=last[0][0];for(const [i,d,b] of last){p.grid[i]=d;p.notes[i]=b}return true
 }
 const i=p.idx;
 if(cmd!=='digit'||!valid(n,9)||p.given[i]||!n&&!(p.grid[i]||p.notes[i])||n&&p.pencil&&p.grid[i]||!p.pencil&&p.grid[i]===n&&n)return false;
 const snapshot=j=>[j,p.grid[j],p.notes[j]],record=[snapshot(i)];
 const bit=1<<(n-1);
 if(n&&p.pencil)p.notes[i]^=bit;
 else{
  p.grid[i]=n;p.notes[i]=0;
  if(n&&solution(p)?.[i]===n)for(const j of PEERS[i])if(p.notes[j]&bit){record.push(snapshot(j));p.notes[j]&=~bit}
 }
 p.history.push(record);if(p.history.length>100)p.history.shift();return true
}

return {LEVELS,REWARDS,SUDOKU_TIME,related,PEERS,solution,puzzle,newPuzzle,solved,readPuzzle,move};})();
__m['chess.js']=(()=>{
// Доска a8…h1. Знак определяет сторону. Функция автономна, поиск можно вести в Worker.
function chessEngine(){
 const {abs,max,min}=Math;
 const rook=[[0,1],[0,-1],[1,0],[-1,0]],bishop=[[1,1],[-1,1],[1,-1],[-1,-1]],king=rook.concat(bishop);
 const knight=[[1,2],[-1,2],[1,-2],[-1,-2],[2,1],[-2,1],[2,-1],[-2,-1]];
 const steps=[[],[],knight,bishop,rook,king,king];
 const rays=steps.map(v=>Array.from({length:64},(_,i)=>v.map(([x,y])=>{
  let f=(i&7)+x,r=(i>>3)+y,a=[];
  for(;f>=0&&f<8&&r>=0&&r<8;f+=x,r+=y)a.push(f+8*r);
  return a
 }).filter(a=>a.length)));
 const initial=()=>({b:[-4,-2,-3,-5,-6,-3,-2,-4,...Array(8).fill(-1),...Array(32).fill(0),...Array(8).fill(1),4,2,3,5,6,3,2,4],turn:1,castle:15,ep:-1,half:0});
 const rights={0:8,7:4,56:2,63:1};
 function attacked(b,i,c){
  const n=i+8*c;
  if((i&7)>0&&b[n-1]===c||(i&7)<7&&b[n+1]===c)return true;
  for(const a of rays[2][i])if(b[a[0]]===2*c)return true;
  for(const a of rays[6][i])if(b[a[0]]===6*c)return true;
  for(let p=3;p<=4;p++)for(const a of rays[p][i])for(const x of a){
   const u=b[x]*c;if(!u)continue;
   if(u===p||u===5)return true;
   break
  }
  return false
 }
 const check=(s,c=s.turn)=>attacked(s.b,s.b.indexOf(6*c),-c);
 function make(s,m){
  const {from:f,to:t,promo}=m,b=s.b.slice(),piece=b[f],c=s.turn,k=abs(piece),castle=s.castle & ~(rights[f]|rights[t]|(k===6?(c===1?3:12):0));
  const half=k===1||b[t]?0:s.half+1;
  if(k===1&&t===s.ep)b[t+c*8]=0;
  if(k===6&&abs(t-f)===2){
   const d=f<t?1:-1;b[f+d]=4*c;b[f+(d>0?3:-4)]=0
  }
  b[t]=promo?promo*c:piece;b[f]=0;
  return {b,turn:-c,castle,ep:k===1&&abs(t-f)===16?(t+f)/2:-1,half}
 }
 function legal(s,takes=false){
  const moves=[],{b,turn:c}=s;
  function put(f,t,promo=0){
   const m={from:f,to:t,promo,capture:abs(b[t])||+(b[f]===c&&s.ep===t)};
   const next=make(s,m);
   if(!check(next,c)){m.next=next;moves.push(m)}
  }
  function pawn(f,t){
   if(t<8||t>=56){for(let p=5;p>=2;p--)put(f,t,p)}
   else if(!takes||b[t]||t===s.ep)put(f,t)
  }
  for(let f=0;f<64;f++){
   const k=b[f]*c;
   if(k<=0)continue;
   if(k===1){
    const t=f-8*c;
    if(b[t]===0){
     pawn(f,t);
     if(!takes&&(f>>3)===(c>0?6:1)&&!b[t-8*c])put(f,t-8*c)
    }
    for(const d of [-1,1])if((f&7)+d>=0&&(f&7)+d<=7&&(b[t+d]*c<0||t+d===s.ep))pawn(f,t+d);
    continue
   }
   for(const a of rays[k][f])for(const t of a){
    if(b[t]*c>=0&&b[t])break;
    if(!takes||b[t])put(f,t);
    if(b[t]||k===2||k===6)break
   }
   if(k===6&&!takes&&s.castle&&f===(c>0?60:4)&&!check(s)){
    for(const d of [1,-1]){
     const r=f+(d>0?3:-4);
     if((s.castle&rights[r])&&b[r]===4*c&&!b[f+d]&&!b[f+2*d]&&(d>0||!b[f-3])&&!attacked(b,f+d,-c))put(f,f+2*d)
    }
   }
  }
  return moves
 }
 const key=(s,moves)=>s.b.join(',')+'|'+s.turn+'|'+s.castle+'|'+(s.ep>=0&&moves.some(m=>m.to===s.ep&&abs(s.b[m.from])===1)?s.ep:-1);
 function bare(s){
  const minors=[];
  for(let i=0;i<64;i++){
   const v=abs(s.b[i]);if(!v||v===6)continue;
   if(v!==2&&v!==3)return false;
   minors.push(i)
  }
  return minors.length<2||minors.every(i=>abs(s.b[i])===3&&(((i&7)+(i>>3))&1)===(((minors[0]&7)+(minors[0]>>3))&1))
 }
 function inspect(s,h){
  const moves=legal(s),id=key(s,moves),seen=h[id]=(h[id]||0)+1;
  const result=!moves.length?(check(s)?(s.turn===1?'loss':'win'):'stale'):s.half>=100?'fifty':seen>=3?'repeat':bare(s)?'bare':'';
  return {s,moves,h,result}
 }
 const start=()=>inspect(initial(),Object.create(null));
 const advance=(pos,m)=>inspect(m.next,pos.h);
 const pack=m=>(m.from*64+m.to)*8+m.promo;
 function replay(log){
  if(!Array.isArray(log)||log.length>1600)return null;
  let p=start(),last=null;
  for(const n of log){
   const m=p.moves.find(v=>pack(v)===n);
   if(p.result||!m)return null;
   last=m;p=advance(p,m)
  }
  return {...p,last}
 }
 const val=[0,100,319,333,510,920,20000];
 const center=i=>7-abs((i&7)-3.5)-abs((i>>3)-3.5);
 function evaluate(s){
  let score=0,light=0,dark=0;
  for(let i=0;i<64;i++){
   const p=s.b[i];if(!p)continue;
   const c=p>0?1:-1,k=p*c,r=c>0?7-(i>>3):i>>3,z=center(i);
   let v=val[k];
   if(k===1)v+=r*r*2+z*2;
   if(k===2||k===3)v+=z*(k===2?9:5)-(r===0?10:0);
   if(k===3)c>0?light++:dark++;
   if(k===4)v+=r===6?25:z*1.1;
   if(k===5)v+=z*2;
   if(k===6)v+=r===0&&[2,6].includes(i&7)?39:-z*6;
   score+=c*v
  }
  return s.turn*(score+(light===2?22:0)-(dark===2?22:0))
 }
 // В первую очередь считаем взятия. При равной позиции у чёрных небольшой перевес
 // у безопасных ходов ферзём. За отдачу ферзя без компенсации очков нет.
 const rank=(s,m)=>val[m.capture]*11+val[m.promo]*10-val[abs(s.b[m.from])]+center(m.to);
 const order=(s,ms)=>ms.sort((a,b)=>rank(s,b)-rank(s,a));
 function choose(s,level,rand=Math.random){
  let budget=[4000,11500,64000][level],nodes=0;
  const stop={};
  function search(s,depth,lo,hi,ply){
   if(++nodes>budget)throw stop;
   const forced=check(s);
   if(depth<=0&&!forced){
    const stand=evaluate(s);
    if(stand>=hi||depth<=-2||level===0)return stand;
    lo=max(lo,stand)
   }
   const moves=legal(s,depth<=0&&!forced);
   if(!moves.length)return forced?-90000+ply:depth>0?0:lo;
   if(s.half>=100||bare(s))return 0;
   if(depth<=-3)return evaluate(s);
   for(const m of order(s,moves)){
    const v=-search(m.next,depth-1,-hi,-lo,ply+1);
    if(v>=hi)return v;
    lo=max(lo,v)
   }
   return lo
  }
  const opts=order(s,legal(s));if(!opts.length)return null;
  const noise=[98,30,11][level],c=s.turn;
  const bias=opts.map(m=>{
   const k=abs(s.b[m.from]),danger=attacked(m.next.b,m.to,-c),queen=k===5;
   let a=(queen&&!danger?19:0)+(check(m.next)?9:0);
   if(danger&&(queen||level===0)&&val[m.capture]<val[k])a-=(val[k]-val[m.capture])*(queen?.97:.72);
   if(k===6&&abs(m.to-m.from)===2)a+=15;
   return a+rand()*noise
  });
  const list=opts.map((m,i)=>({m,bias:bias[i],v:0}));
  let best=opts[0];
  for(let d=1;d<=[1,2,3][level];d++){
   let high=-1e7,winner;
   try{
    for(const o of list){
     const m=o.m;
     const v=-search(m.next,d-1,-1e6,-high+o.bias+1,1);
     o.v=v+o.bias;
     if(o.v>high){winner=m;high=o.v}
    }
   }catch(e){if(e!==stop)throw e;break}
   best=winner;list.sort((a,b)=>b.v-a.v);
   if(high>80000)break
  }
  return pack(best)
 }
 return {initial,make,legal,check,start,advance,pack,replay,choose,bare,inspect,evaluate}
}
const Chess=chessEngine();
const PRIZES=[30,40,50];
const canChess=s=>!!s.skater?.name&&(!s.arcade.chess.unlocked||s.skater.ml===true);
function readMatch(raw,open){
 if(!raw||![0,1,2].includes(raw.level)||typeof raw.rated!=='boolean'||raw.rated&&!open)return null;
 const p=Chess.replay(raw.log);
 return p&&!p.result?{level:raw.level,rated:raw.rated,log:raw.log.slice()}:null
}
function beginMatch(s,level,rated,now){
 const a=s.arcade,c=a.chess;
 if(!canChess(s)||a.run||c.game||![0,1,2].includes(level)||rated&&(!c.unlocked||now<c.until))return null;
 return c.game={level,rated:!!rated,log:[]}
}
// Награду выдаём единожды за мат с доски, восстановленной по журналу.
function settle(s,match,now,quit=false){
 const a=s.arcade,c=a.chess;
 if(!match||match!==c.game||!canChess(s))return null;
 const p=Chess.replay(match.log);if(!p||!p.result&&!quit)return null;
 const result=p.result||'loss',won=result==='win',unlock=won&&match.level===1&&!c.unlocked;
 const pct=won&&c.unlocked&&match.rated&&now>=c.until?PRIZES[match.level]:0;
 let start=now;
 if(unlock)c.unlocked=true;
 if(pct){
  c.wins[match.level]++;c.n++;c.until=now+90*60000;
  a.effects=a.effects.filter(f=>f.end>now);start=Math.max(now,...a.effects.map(f=>f.end));
  a.effects.push({kind:'chess',pct,start,end:start+600000})
 }
 c.game=null;
 return {result,unlock,pct,start}
}

return {chessEngine,Chess,PRIZES,canChess,readMatch,beginMatch,settle};})();
__m['drills.js']=(()=>{
const {PRIZES,readMatch}=__m['chess.js'];
const {newPuzzle,readPuzzle,solved,REWARDS,SUDOKU_TIME}=__m['sudoku.js'];
// Часы партии идут только на поле, часы наград — реальные. Состояние сериализуемо:
// касания, DOM, ссылки на кадры и идентификаторы таймеров в БД не попадают.
const DRILLS={edge:'Заточка коньков',ice:'Заливка льда',sudoku:'Судоку'};
const WAIT=5400000;
const LAP=22;
const BINS=16;
const SLICES=176;
const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v));
function smooth(u){u=clamp(u);return u*u*(3-2*u)}
const arr=n=>Array(n).fill(0);
const {abs,sin,cos,PI,max,min}=Math;
function begin(kind,training=false,seed=Math.random()*6.28){
 if(kind==='sudoku')return newPuzzle(0,training,Math.floor(seed*1e8));
 const b={kind,training,seed,elapsed:0};
 if(kind==='ice')return {...b,x:-1,flow:.51,wheel:0,v:0,track:0,water:0,trail:arr(2*SLICES),wet:arr(2*SLICES)};
 return {...b,phase:0,mask:0,y:.06,x:0,prior:.06,origin:.06,peak:.06,dir:0,time:0,idle:0,local:0,
  zone:.06,center:.06,danger:0,valid:0,hits:0,wear:0,slip:0,aim:0,passes:0,short:0,
  edge:arr(BINS),polish:arr(BINS),cutScore:0,cutSafe:0,active:false};
}
function freshArcade(){
 return {chess:{n:0,unlocked:false,until:0,wins:[0,0,0],game:null},sudoku:{n:0,last:0,best:0,until:0,wins:[0,0,0]},gymUntil:0,gymLine:0,gymAt:-1,gymWinter:false,edge:{n:0,last:0,best:0,until:0},ice:{n:0,last:0,best:0,until:0},effects:[],run:null}
}
function readArcade(raw){
 const a=freshArcade();if(!raw||typeof raw!=='object')return a;
 const safe=(n,cap=1e14)=>Number.isFinite(n)?clamp(Math.floor(n),0,cap):0;
 for(const k of ['edge','ice']){
  const r=raw[k]||{};a[k]={n:safe(r.n),last:safe(r.last,100),best:safe(r.best,100),until:safe(r.until)};
 }
 const q=raw.chess||{},open=q.unlocked===true;
 a.chess={unlocked:open,n:safe(q.n),until:safe(q.until),wins:[0,1,2].map(i=>safe(q.wins?.[i])),game:readMatch(q.game,open)};
 const sd=raw.sudoku||{};
 a.sudoku={n:safe(sd.n),last:safe(sd.last,3),best:safe(sd.best,3),until:safe(sd.until),wins:[0,1,2].map(i=>safe(sd.wins?.[i]))};
 a.gymUntil=safe(raw.gymUntil);a.gymLine=safe(raw.gymLine);
 if(Number.isFinite(raw.gymAt)&&raw.gymAt>=0&&a.gymUntil){
  a.gymAt=raw.gymAt;a.gymWinter=raw.gymWinter===true
 }
 const eff=Array.isArray(raw.effects)?raw.effects:[];
 for(const row of eff.slice(0,4)){
  if(!row||(row.kind!=='chess'&&!Object.hasOwn(DRILLS,row.kind))||!(row.kind==='chess'?PRIZES:row.kind==='sudoku'?REWARDS:[-3,4,8,12,15]).includes(row.pct)||a.effects.some(f=>f.kind===row.kind))continue;
  const start=safe(row.start),end=safe(row.end);
  if(end-start===(row.kind==='sudoku'?SUDOKU_TIME:row.pct<0?120000:600000))a.effects.push({kind:row.kind,start,end,pct:row.pct})
 }
 const p=raw.run;if(!p||!Object.hasOwn(DRILLS,p.kind)||typeof p.training!=='boolean')return a;
 if(p.kind==='sudoku'){a.run=readPuzzle(p);return a}
 const r=begin(p.kind,p.training,0);
 for(const [k,v] of Object.entries(r)){
  const z=p[k];
  if(Array.isArray(v)){
   if(!Array.isArray(z)||z.length!==v.length||z.some(x=>!Number.isFinite(x)||abs(x)>1e4))return a;
   r[k]=z.slice()
  }else if(typeof v===typeof z&&(typeof v!=='number'||Number.isFinite(z)&&abs(z)<1e6))r[k]=z;
  else return a
 }
 if(r.elapsed<0||r.elapsed>=44||r.seed<0||r.seed>7)return a;
 if(r.kind==='edge'){
  if(!Number.isInteger(r.phase)||r.phase<0||r.phase>6||r.y<0||r.y>1||r.time<0||r.time>=18||!Number.isInteger(r.mask)||r.mask<0||r.mask>15)return a;
  r.active=false;
 }else{r.wheel=0;r.flow=clamp(r.flow);r.x=clamp(r.x,-1.62,1.62)}
 a.run=r;return a
}
function rating(n,first=false){return n>=95?15:n>=85?12:n>=70?8:n>=50?4:n<25&&!first?-3:0}
function currentEffect(a,now){return a?.effects?.find(b=>now>=b.start&&now<b.end)}
function startRun(a,kind,now,practice=false,level=0){
 if(a.run||!Object.hasOwn(DRILLS,kind)||(!practice&&a[kind].until>now))return null;
 return a.run=kind==='sudoku'?newPuzzle(level,practice):begin(kind,practice)
}
function complete(a,p,now){
 if(p&&p===a.run&&p.kind==='sudoku'){
  if(!solved(p)||!REWARDS[p.level])return null;
  const stats=a.sudoku,practice=p.training||now<stats.until;
  const pct=practice?0:REWARDS[p.level];
  let start=now;
  if(!practice){
   stats.n++;stats.last=p.level+1;stats.best=max(stats.best,stats.last);stats.wins[p.level]++;stats.until=now+WAIT;
   a.effects=a.effects.filter(f=>f.end>now);
   start=max(now,...a.effects.map(f=>f.end));
   a.effects.push({kind:'sudoku',pct,start,end:start+SUDOKU_TIME})
  }
  a.run=null;
  return {kind:p.kind,score:100,level:p.level,elapsed:p.elapsed,practice,start,pct}
 }
 if(!p||p!==a.run||!(p.kind==='ice'?p.elapsed>=LAP*2:p.phase===7))return null;
 const stats=a[p.kind],first=stats.n===0,summary=grade(p),score=summary.score;
 const practice=p.training||now<stats.until;
 const pct=practice?0:rating(score,first);
 const rec=!practice&&stats.n>0&&score>stats.best;
 a.run=null;
 let start=now;
 if(!practice){
  stats.n++;stats.last=score;stats.best=max(stats.best,score);stats.until=now+WAIT;
  a.effects=a.effects.filter(f=>f.end>now);
  if(pct){
   // Последовательная выдача: второй заезд не сожжёт бонус первого.
   start=max(now,...a.effects.map(f=>f.end));
   a.effects.push({kind:p.kind,pct,start,end:start+(pct<0?120000:600000)})
  }
 }
 return {...summary,kind:p.kind,pct,first,rec,practice,start}
}
// 0: установить пару; 1: два высотомера; 2: четыре зажима; 3: вынуть планки;
// 4: заточка; 5: переворот; 6: шлифовка; 7: готово.
function setup(p,i){
 if(p.phase===0||p.phase===5){p.phase++;p.mask=0;return true}
 if(p.phase<1||p.phase>3||!Number.isInteger(i)||i<0||i>=(p.phase===2?4:2)||p.mask&(1<<i))return false;
 p.mask|=1<<i;
 if(p.mask===(p.phase===2?15:3)){p.mask=0;p.phase++}
 return true
}
const targetEdge=p=>.04+.92*(1-abs(p.time/9-1));
const covered=a=>a.reduce((s,n)=>s+min(1,n),0)/a.length;
function strokeGrade(p){
 const sharp=p.phase===4,limit=sharp?18:14;
 const safety=clamp(1-(1.4*p.slip+1.12*p.wear)/limit);
 const area=covered(sharp?p.edge:p.polish);
 const style=sharp?clamp(p.short/23):clamp(p.passes/5);
 const even=clamp(p.aim/(limit*.57));
 const score=clamp((.47*area+.32*style+.21*even)*safety);
 return {score,safety}
}
function moveStone(p,dt,down){
 if(![4,6].includes(p.phase)||!p.active)return;
 const sharp=p.phase===4,limit=sharp?18:14;
 dt=min(limit-p.time,dt);p.time+=dt;p.elapsed+=dt;
 const dy=p.y-p.prior,dist=abs(dy),rate=dist/max(dt,.00001);
 const off=abs(p.x)>.52;
 p.danger=max(0,p.danger-dt);
 const fast=rate>4.8;
 // Следим за центром рабочей зоны, а не за крайними точками короткого хода.
 if(down&&!off){
  p.center+=(p.y-p.center)*(1-Math.exp(-dt*3.1));
  if(abs(p.center-p.zone)>.144){p.zone=p.center;p.local=0}
 }
 if(down&&dist>.0001){
  p.idle=0;p.local+=dt;const same=p.local>2.65;
  if(off||fast||same){
   if(off||fast)p.slip+=dt;else p.wear+=dt;
   p.danger=.48;p.hits=off?1:same?2:3;
   p.origin=p.peak=p.y;p.dir=0
  }else{
   const dir=Math.sign(dy);
   if(p.dir===0)p.dir=dir;
   if(p.dir*(p.y-p.peak)>0)p.peak=p.y;
   else if(abs(p.y-p.peak)>.022){
    const len=abs(p.peak-p.origin);
    if(len>=.048&&len<=.36)p.short++;
    if(len>=.61)p.passes+=min(1,len/.81);
    p.origin=p.peak;p.peak=p.y;p.dir=dir
   }
   const good=sharp?clamp(1-max(0,abs(p.y-targetEdge(p))-.11)*4.4):clamp(1-max(0,rate-1.42)*.5);
   p.aim+=min(dt,dist*6)*good;
   const a=sharp?p.edge:p.polish;
   const u=min(p.y,p.prior)*BINS,v=max(p.y,p.prior)*BINS;
   for(let i=Math.floor(u);i<min(BINS,Math.ceil(v));i++){
    a[i]+=max(0,min(i+1,v)-max(i,u))*(sharp?.32:.27)*(.56+.44*good)
   }
  }
 }else{
  p.idle+=dt;
  if(down&&off){p.slip+=dt;p.danger=.45;p.hits=1}
 }
 p.prior=p.y;
 if(p.time>=limit){
  const g=strokeGrade(p);
  if(sharp){
   p.cutScore=g.score;p.cutSafe=g.safety;
   p.phase=5;p.time=0;p.dir=p.local=p.idle=p.x=p.slip=p.wear=p.aim=p.danger=0;
   p.center=p.zone=p.prior=p.origin=p.peak=p.y=.06;p.active=false
  }else p.phase=7
 }
}
function lane(t){return 2*smooth((t-20.5)/3)-1}
function needWater(p,t=p.elapsed){
 return .51+.175*sin(.62*t+p.seed)*smooth(t/3)+.112*sin(1.11*t+.4)*smooth(t/2)+.066*cos(t*.27+2*p.seed)
}
function steer(p,dt){
 dt=min(dt,2*LAP-p.elapsed);
 const t=p.elapsed;
 const wind=.397*sin(t*1.12+p.seed)+.226*sin(t*1.89+2*p.seed)+.115*cos(t*.54+1);
 const bend=sin(PI*t/11-.62);
 const drag=.166*Math.tanh(bend*4);
 const force=1.42*p.wheel+wind+drag;
 p.v+=(force-p.v)*(1-Math.exp(-dt*5.7));
 p.x=clamp(p.x+dt*p.v,-1.59,1.59);
 const distance=abs(p.x-lane(t)),pressure=abs(p.flow-needWater(p));
 p.track+=dt*clamp(1-max(0,distance-.138)/.61);
 p.water+=dt*clamp(1-max(0,pressure-.078)/.155);
 const i=min(SLICES*2-1,Math.floor(t*SLICES/LAP));
 p.trail[i]=p.x;p.wet[i]=p.flow;
 p.elapsed+=dt;
}
// Площадь — объединение двух полос на каждом поперечнике, без двойного зачёта.
function coverage(p){
 let sum=0;
 for(let i=0;i<SLICES;i++){
  const a=p.trail[i],b=p.trail[i+SLICES],l=min(a,b),r=max(a,b);
  const x=max(-2,l-1),y=min(2,l+1),z=max(-2,r-1),w=min(2,r+1);
  const fa=clamp(p.wet[i]/.22),fb=clamp(p.wet[i+SLICES]/.22);
  sum+=(y-x)*(l===a?fa:fb)+(w-z)*(l===a?fb:fa)-max(0,y-z)*min(fa,fb)
 }
 return clamp(sum/(4*SLICES))
}
function grade(p){
 if(p.kind==='ice'){
   const a=clamp(p.track/44),b=clamp(p.water/44),c=coverage(p);
   return {score:Math.round((50*a+35*b+15*c)),rows:[['Маршрут',a],['Подача воды',b],['Покрытие',c]]}
 }
 const end=strokeGrade(p),a=p.cutScore,b=end.score,safety=(p.cutSafe+end.safety)/2;
 return {score:Math.round((a*.56+b*.44)*100),rows:[['Заточка',a],['Шлифовка',b],['Бережность',safety]]}
}

return {DRILLS,WAIT,LAP,BINS,SLICES,clamp,begin,freshArcade,readArcade,rating,currentEffect,startRun,complete,setup,targetEdge,covered,moveStone,lane,needWater,steer,coverage,grade};})();
__m['economy.js']=(()=>{
const {freshArcade,currentEffect}=__m['drills.js'];
const {initialSkater,autoFactor,pushFactor,prizeFactor}=__m['skater.js'];
const { BN, geomCost, maxGeom }=__m['bignum.js'];
const { SOURCES, UPG, GROWTH, RINKS, RINK_BY_ID, DISTRICTS, DISTRICT_RINKS, PERKS, NETWORK, UNLOCK, RANK, POWER, HERITAGE, RANK_NAMES, TITLES, DU, DU_POWER, NAT, NAT_POWER, NSYN, MOD, GOLD, MEDAL, COMPS, CUP_POINTS }=__m['config.js'];
const L115 = Math.log10(GROWTH);
const Z = () => BN.zero();
const CH1 = ['tula', 'ivanovo', 'kolomna', 'chelyabinsk_ul', 'irkutsk', 'moscow', 'sochi'];

function newRink(open) {
  return { open, n: SOURCES.map(() => 0), lv: { push: 0, tech: 0, speed: 0, eff: 0, syn: 0 }, earnedGen: Z(), autoGen: Z(), earnedAll: Z(), rank: open ? 1 : 0, maxRank: open ? 1 : 0, u: open ? POWER.firstOpen : 0, pFloor: 0 };
}
const defaultAuto = () => ({ on: { src: false, upg: false, mod: false, du: false, nat: false, comp: false }, order: ['comp', 'nat', 'du', 'mod', 'upg', 'src'], upgKeys: { push: true, tech: true, speed: true, eff: true, syn: true }, exclRinks: {}, exclDist: {}, reserve: { mode: 'open', hours: 1 } }); // по умолчанию — копить на открытие следующего катка (автоматизация не мешает открывать катки)
const zeroLv = obj => Object.fromEntries(Object.keys(obj).map(k => [k, 0]));
function newState() {
  const rinks = {}; for (const r of RINKS) rinks[r.id] = newRink(r.id === 'tula');
  return { arcade:freshArcade(), clubHeroes:null, skater: initialSkater(), bal: Z(), genEarned: Z(), totalEarned: Z(), gen: 1, heritage: 0, rinks,
    hist: { mastered: {}, districtsUnlocked: false, allMastered: false, gens: [], dU: {}, maxLv: {}, cups: {}, autoUnl: {}, maxOpen: 1 },
    genMastered: {}, boosts: [], goldQueue: [], gold: { next: 450, vis: 0 }, tempAuto: 1, tempManual: 1, powerClaimed: 0, permCount: 0, tempBonuses: [], cosmetics: [],
    du: Object.fromEntries(DISTRICTS.map(d => [d, zeroLv(DU)])), nat: zeroLv(NAT), nsyn: 0, mod: SOURCES.map(() => 0),
    comp: Object.fromEntries(COMPS.map(c => [c.id, { ready: c.T, done: 0 }])),
    meta: { exitAt: 0, settleId: 0, rev: 0 }, stats: { clicks: 0, gold: 0, comps: 0, maxSeriesHits: 0, maxAuto: Z() }, ach: {}, auto: defaultAuto(),
    ui: { tut: 0, tutDone: false, sound: true, vib: true, reduce: false, master: 0.7, sfx: 0.8, music: 0.24, city:'tula', nick: '', buyMode: '1', sort: 'order', seenMap: false, seen: {} } };
}
// ---- множители источников
function mult(n) { return n < 100 ? BN.num(Math.pow(2, Math.floor(n / 25))) : BN.num(16).mul(BN.num(1.5).pow(Math.floor((n - 100) / 25))); }
const nextThreshold = n => (Math.floor(n / 25) + 1) * 25;
// ---- модификаторы округов, сети и модернизации
const rankMul = (r, per = RANK.mult) => BN.num(per).pow(Math.max(0, r.rank - 1)); // BN: без переполнения на любых рангах
const dscale = dist => DISTRICT_RINKS[dist].reduce((a, id) => a + RINK_BY_ID[id].incomeCoef, 0);
const duLv = (s, dist, key) => (s.du && s.du[dist] && s.du[dist][key]) || 0;
function dMods(s, dist) {
  const L = k => duLv(s, dist, k);
  return { auto: (1 + DU.youth.e * L('youth')) * (1 + DU.sci.e * L('sci')), costMul: Math.max(DU.coach.floor, Math.pow(DU.coach.f, L('coach'))), nAdd: DU.infra.add * L('infra'),
    manual: 1 + DU.method.e * L('method'), synBonus: DU.method.synMax * (1 - Math.pow(0.95, L('method'))), rankPer: RANK.mult + RANK.reserveMax * (1 - Math.pow(RANK.reserveD, L('reserve'))),
    compMul: 1 + DU.comp.max * (1 - Math.pow(0.95, L('comp'))), compStr: DU.comp.str * L('comp'), duDisc: Math.max(0.4, Math.pow(DU.sci.disc, L('sci'))) };
}
function nMods(s) {
  const L = k => (s.nat && s.nat[k]) || 0;
  return { inc: BN.num(NAT.prep.f).pow(L('prep')), intl: 1 + NAT.intl.e * L('intl'), costMul: Math.max(NAT.coach.floor, Math.pow(NAT.coach.f, L('coach'))), rankCostMul: Math.max(NAT.arena.floor, Math.pow(NAT.arena.f, L('arena'))),
    modDisc: Math.max(NAT.sci.floor, Math.pow(NAT.sci.f, L('sci'))), goldInt: Math.max(0.5, Math.pow(0.97, L('anal'))), dur: 1 + 0.03 * L('anal'), comp: 1 + NAT.anal.compMax * (1 - Math.pow(0.97, L('anal'))), add: NAT.reg.add * L('reg'),
    synShare: NAT.syn.cap * (1 - Math.pow(NAT.syn.d, L('syn'))) };
}
const modMul = (s, i) => BN.num(MOD.mult).pow(s.mod[i] || 0);
const unitsAdd = (s, id) => dMods(s, RINK_BY_ID[id].district).nAdd + nMods(s).add; // эффективное число источников = n + добавка (n>0)
const rankMulFor = (s, id) => rankMul(s.rinks[id], dMods(s, RINK_BY_ID[id].district).rankPer);
// ---- стоимость
const srcFirst = (rink, i, n, s) => { let c = BN.num(SOURCES[i].c0 * rink.priceCoef).mul(BN.exp10(n * L115)); if (s) c = c.mul(dMods(s, rink.district).costMul * nMods(s).costMul); return c; };
const srcCost = (rink, i, n, k, s) => geomCost(srcFirst(rink, i, n, s), GROWTH, k);
const srcMax = (rink, i, n, bal, s) => maxGeom(srcFirst(rink, i, n, s), GROWTH, bal);
const upgFirst = (rink, key, lvl) => BN.num(UPG[key].c0 * rink.priceCoef).mul(BN.exp10(lvl * Math.log10(UPG[key].g)));
const upgCost = (rink, key, lvl, k) => geomCost(upgFirst(rink, key, lvl), UPG[key].g, k);
// Предел уровня синергии зависит от «Методики подготовки» округа: (5% + бонус) / 0,25% на уровень.
const upgCap = (s, rink, key) => key === 'syn' ? Math.floor((0.05 + dMods(s, rink.district).synBonus) / 0.0025 + 1e-9) : UPG[key].max;
function upgMax(rink, key, lvl, bal, s) { let k = maxGeom(upgFirst(rink, key, lvl), UPG[key].g, bal); const cap = s ? upgCap(s, rink, key) : UPG[key].max; if (cap) k = Math.min(k, cap - lvl); return Math.max(0, k); }
// ---- доход
function glob(s) {
  let g = (1 + HERITAGE.perPoint * s.heritage) * (1 + POWER.permBonus * s.permCount);
  for (const [id, b] of Object.entries(NETWORK)) if (s.rinks[id].open) g *= 1 + b;
  return g; // временные бонусы учитываются отдельно (tempAuto / tempManual): они не перемножаются
}
function rinkParts(s, id, temp = true) {
  const d = RINK_BY_ID[id], r = s.rinks[id], dm = dMods(s, d.district), nm = nMods(s), add = dm.nAdd + nm.add; let base = Z();
  r.n.forEach((n, i) => { if (n > 0) { const ne = n + add; let c = mult(ne).mul(ne * SOURCES[i].inc); if (s.mod[i] > 0) c = c.mul(modMul(s, i)); base = base.add(c); } });
  const pk = PERKS[id] || {};
  const m = BN.num(autoFactor(s,id) * d.incomeCoef * (1 + 0.05 * r.lv.eff + (pk.auto || 0)) * glob(s) * dm.auto * nm.intl * (temp ? (s.tempAuto || 1) : 1)).mul(rankMul(r, dm.rankPer)).mul(nm.inc);
  return { base, m, auto: base.mul(m) };
}
const rinkAuto = (s, id, temp = true) => s.rinks[id].open ? rinkParts(s, id, temp).auto : Z();
function totalAuto(s, temp = true) { let t = Z(); for (const r of RINKS) if (s.rinks[r.id].open) t = t.add(rinkAuto(s, r.id, temp)); return t; }
// Доход за толчок. Базовая часть и обе синергии считаются БЕЗ временных множителей; временный множитель ручного канала (tempManual)
// применяется один раз ко всему итогу. tempAuto на толчок не влияет (синергия берётся от базового автодохода).
function clickValue(s, id, series = 1) {
  const d = RINK_BY_ID[id], r = s.rinks[id], pk = PERKS[id] || {}, dm = dMods(s, d.district), nm = nMods(s);
  const direct = BN.num(pushFactor(s) * (1 + r.lv.push) * (1 + 0.1 * r.lv.tech + 0.05 * r.lv.speed) * d.incomeCoef * (1 + (pk.manual || 0)) * glob(s) * nm.intl * series).mul(rankMul(r, dm.rankPer)).mul(nm.inc);
  const syn = Math.min(0.05 + dm.synBonus, 0.0025 * r.lv.syn); let local = direct;
  if (syn > 0) local = local.add(rinkParts(s, id, false).auto.mul(syn)); // локальная синергия от базового автодохода катка
  let out = local.mul(dm.manual); // «Методика подготовки»: ручной доход катков округа (толчок и локальная синергия)
  const share = nm.synShare + NSYN.cap * (1 - Math.pow(NSYN.d, s.nsyn || 0)); if (share > 0) out = out.add(totalAuto(s, false).mul(share)); // сетевая синергия
  return out.mul(s.tempManual || 1);
}
function earn(s, id, amt, auto) {
  const r = s.rinks[id]; s.bal = s.bal.add(amt); s.genEarned = s.genEarned.add(amt); s.totalEarned = s.totalEarned.add(amt);
  r.earnedGen = r.earnedGen.add(amt); r.earnedAll = r.earnedAll.add(amt); if (auto) r.autoGen = r.autoGen.add(amt);
}
function tick(s, sec) { for (const d of RINKS) if (s.rinks[d.id].open) earn(s, d.id, rinkAuto(s, d.id).mul(sec), true); }
function click(s, id, series = 1, scale = 1) { const v = scale < 1 ? clickValue(s, id, series).mul(scale) : clickValue(s, id, series); earn(s, id, v, false); s.stats.clicks++; return v; }
// ---- покупки (возвращают число купленного; тратят не больше баланса)
function buySource(s, id, i, k) {
  const r = s.rinks[id], d = RINK_BY_ID[id]; if (!r.open || !sourceUnlocked(s, id, i)) return 0;
  if (k === 'max') k = srcMax(d, i, r.n[i], s.bal, s); k = Math.floor(k); if (!(k > 0)) return 0;
  const c = srcCost(d, i, r.n[i], k, s); if (c.gt(s.bal)) return 0; s.bal = s.bal.sub(c); r.n[i] += k; return k;
}
function buyUpgrade(s, id, key, k) {
  const r = s.rinks[id], d = RINK_BY_ID[id]; if (!r.open || !upgradeUnlocked(s, key)) return 0;
  const cap = upgCap(s, d, key), lim = upgMax(d, key, r.lv[key], s.bal, s); if (k === 'max') k = lim; k = Math.min(Math.floor(k), cap ? cap - r.lv[key] : Infinity); if (!(k > 0)) return 0;
  const c = upgCost(d, key, r.lv[key], k); if (c.gt(s.bal)) return 0; s.bal = s.bal.sub(c); r.lv[key] += k; return k;
}
function sourceUnlocked(s, id, i) { if (i === 0) return true; const p = s.rinks[id].n[i - 1]; return p >= (id === 'tula' ? (i === 1 ? 5 : 10) : 1); }
const upgradeUnlocked = (s, key) => key !== 'syn' || s.genEarned.gte(UPG.syn.unlockEarned);
// ---- открытие катков
function netStats(s) { let auto = Z(), units = 0; for (const d of RINKS) { const r = s.rinks[d.id]; if (r.open) { auto = auto.add(r.autoGen); units += r.n.reduce((a, b) => a + b, 0); } } return { auto, units }; }
// Условия открытия. Глава I — строгая цепочка. Глава II: нужен Сочи, затем только зависимости ВНУТРИ округа (точки входа в остальные округа независимы),
// плюс общие экономические требования (заработок за поколение и доля, произведённая всей сетью).
function openStatus(s, id) {
  const d = RINK_BY_ID[id], r = s.rinks[id]; if (r.open) return { open: true, ready: false, can: false, conds: [] };
  const f = d.feeder ? s.rinks[d.feeder] : null, need = BN.num(UNLOCK.feederShare * d.earn), conds = [];
  if (d.chapter === 2) conds.push({ k: 'chapter', ok: s.rinks.sochi.open });
  if (f) conds.push({ k: 'feeder', ok: f.open, id: d.feeder });
  conds.push({ k: 'earned', ok: s.genEarned.gte(d.earn), have: s.genEarned, need: BN.num(d.earn) });
  if (f) conds.push({ k: 'local', ok: f.autoGen.gte(need), have: f.autoGen, need, id: d.feeder }); else { const n = netStats(s); conds.push({ k: 'netLocal', ok: n.auto.gte(need), have: n.auto, need }); }
  if (f) { const units = f.n.reduce((a, b) => a + b, 0); conds.push({ k: 'units', ok: units >= UNLOCK.minUnits, have: units, need: UNLOCK.minUnits, id: d.feeder }, { k: 'eff', ok: f.lv.eff >= UNLOCK.minEff, have: f.lv.eff, need: UNLOCK.minEff, id: d.feeder }); }
  const ready = conds.every(c => c.ok), afford = s.bal.gte(d.openCost);
  return { open: false, ready, can: ready && afford, conds, cost: BN.num(d.openCost) };
}
function openRink(s, id) {
  const st = openStatus(s, id); if (!st.can) return false; const d = RINK_BY_ID[id], r = s.rinks[id];
  s.bal = s.bal.sub(d.openCost); r.open = true; r.rank = 1; r.maxRank = Math.max(r.maxRank, 1);
  if (!r.firstOpened) { r.firstOpened = true; r.u = (r.u || 0) + POWER.firstOpen; }
  if (id === 'sochi') s.hist.districtsUnlocked = true; const oc = RINKS.filter(x => s.rinks[x.id].open).length; if (oc > (s.hist.maxOpen || 1)) s.hist.maxOpen = oc; return true;
}
// ---- ранги
const rankBase = d => RANK.baseCost * Math.pow(d.priceCoef, RANK.baseExp);
const rankCost = (d, l, s) => BN.num(rankBase(d)).mul(BN.num(RANK.growth).pow(l - 1)).mul(s ? nMods(s).rankCostMul : 1);
function rankName(l) { return l <= RANK_NAMES.length ? RANK_NAMES[l - 1] : `Легендарный уровень ${l - RANK_NAMES.length + 1}`; }
function rankStatus(s, id) {
  const d = RINK_BY_ID[id], r = s.rinks[id], cost = rankCost(d, r.rank, s), units = r.n.reduce((a, b) => a + b, 0), needE = cost.mul(UNLOCK.rankShare), needU = UNLOCK.rankUnitsPerLevel * r.rank;
  const conds = [{ k: 'earned', ok: r.earnedGen.gte(needE), have: r.earnedGen, need: needE }, { k: 'units', ok: units >= needU, have: units, need: needU }];
  const ok = r.open && conds.every(c => c.ok); return { cost, conds, ready: ok, can: ok && s.bal.gte(cost), gain: dMods(s, d.district).rankPer, name: rankName(r.rank), next: rankName(r.rank + 1) };
}
function rankUp(s, id) {
  const st = rankStatus(s, id); if (!st.can) return false; const r = s.rinks[id]; const before = new Set(Object.keys(s.genMastered));
  s.bal = s.bal.sub(st.cost); r.rank++; r.maxRank = Math.max(r.maxRank, r.rank); checkMastery(s); s.lastMastered = Object.keys(s.genMastered).filter(k => !before.has(k)); return true;
}
function checkMastery(s) {
  let all = true;
  for (const dist of DISTRICTS) {
    const ok = DISTRICT_RINKS[dist].every(id => s.rinks[id].open && s.rinks[id].rank >= UNLOCK.rankMastery);
    if (ok) { s.genMastered[dist] = true; if (!s.hist.mastered[dist]) { s.hist.mastered[dist] = true; s.hist.dU[dist] = (s.hist.dU[dist] || 0) + POWER.mastery; } }
    if (!s.hist.mastered[dist]) all = false;
  }
  if (all && !s.hist.allMastered) { s.hist.allMastered = true; DISTRICTS.forEach(d => s.hist.dU[d] = (s.hist.dU[d] || 0) + POWER.allMastery / DISTRICTS.length); }
}
// ---- мощь
function rinkPower(s, id) {
  const d = RINK_BY_ID[id], r = s.rinks[id]; const S = POWER.S * d.priceCoef;
  const cur = (r.earnedAll.isZero && !r.maxRank) ? 0 : Math.floor(POWER.logScale * BN.num(1).add(r.earnedAll.div(S)).log10()) + POWER.rankPts * r.maxRank + (r.u || 0);
  if (cur > (r.pFloor || 0)) r.pFloor = cur; // исторический пол катка: смена формул не уменьшит мощь, а сумма округов всегда равна итогу
  return r.pFloor || 0;
}
const districtPower = (s, dist) => DISTRICT_RINKS[dist].reduce((a, id) => a + rinkPower(s, id), 0) + (s.hist.dU[dist] || 0);
const powerTotal = s => DISTRICTS.reduce((a, d) => a + districtPower(s, d), 0);
const thr = [POWER.firstThreshold];
function powerThreshold(i) {
  while (thr.length <= i) { const j = thr.length, p = thr[j - 1]; thr.push(j <= POWER.earlySteps ? Math.ceil(p * POWER.growth) : p + Math.ceil(thr[POWER.earlySteps] * POWER.lateStep)); }
  return thr[i];
}
function claimPower(s) {
  const out = []; const p = powerTotal(s);
  while (p >= powerThreshold(s.powerClaimed)) {
    const i = s.powerClaimed++; const perm = i % 2 === 0;
    if (perm && s.permCount * POWER.permBonus < POWER.permCap - 1e-9) { s.permCount++; out.push({ i, type: 'perm' }); }
    else if (perm) { s.cosmetics.push('power-' + i); out.push({ i, type: 'cosmetic' }); }
    else { s.tempBonuses.push({ i, mult: 1 + POWER.tempBonus, sec: POWER.tempSec }); out.push({ i, type: 'temp' }); }
  }
  return out;
}
// ---- наследие / престиж
function heritageFor(E) { return Math.floor(HERITAGE.scale * BN.num(1).add(BN.from(E).div(HERITAGE.base)).log10() / Math.log10(2)); }
function prestigeInfo(s) {
  const conds = [{ k: 'ch1', ok: CH1.every(id => s.rinks[id].open) }, { k: 'districts', ok: s.hist.districtsUnlocked },
    { k: 'mastered', ok: Object.keys(s.genMastered).length >= 1 }, { k: 'earned', ok: s.genEarned.gte(HERITAGE.minEarnedGen) }];
  const nh = heritageFor(s.totalEarned);
  return { can: conds.every(c => c.ok), conds, reward: Math.max(0, nh - s.heritage), newHeritage: Math.max(nh, s.heritage), mulNow: 1 + HERITAGE.perPoint * s.heritage, mulNew: 1 + HERITAGE.perPoint * Math.max(nh, s.heritage) };
}
function prestige(s, nowMs = 0) {
  const info = prestigeInfo(s); if (!info.can) return false;
  s.hist.gens.push({ gen: s.gen, earned: s.genEarned, heritageGain: info.reward, heritageAfter: info.newHeritage, startedAt: s.meta.genStart || 0, endedAt: nowMs, power: powerTotal(s) });
  if(s.skater)s.skater.care={};
  s.heritage = info.newHeritage; s.gen++; s.bal = Z(); s.genEarned = Z(); s.genMastered = {}; // неактивированные награды мощи сохраняются
  s.du = Object.fromEntries(DISTRICTS.map(d => [d, zeroLv(DU)])); s.nat = zeroLv(NAT); s.nsyn = 0; s.mod = SOURCES.map(() => 0); s.boosts = []; if(s.arcade){s.arcade.effects=[];s.arcade.run=null} s.gold = { next: 450, vis: 0 }; for (const c of COMPS) s.comp[c.id].ready = c.T; s.meta.genStart = nowMs; /* очередь золотых наград сохраняется; активные бонусы сброшены; заряды турниров — полные */ s.tempAuto = 1; s.tempManual = 1;
  for (const d of RINKS) { const o = s.rinks[d.id], n = newRink(d.id === 'tula');
    n.earnedAll = o.earnedAll; n.pFloor = o.pFloor || 0; n.maxRank = Math.max(o.maxRank, n.maxRank); n.u = o.u || 0; n.firstOpened = o.firstOpened || d.id === 'tula';
    if (d.id === 'tula' && !o.firstOpened) n.u = POWER.firstOpen; s.rinks[d.id] = n; if (d.id === 'tula') { n.firstOpened = true; } }
  return true;
}

// ---- звания, мощь для интерфейса, временные бонусы
function titleFor(p) { let t = TITLES[0]; for (const x of TITLES) if (p >= x[0]) t = x; const i = TITLES.indexOf(t); return { name: t[1], next: TITLES[i + 1] ? { at: TITLES[i + 1][0], name: TITLES[i + 1][1] } : null }; }
function powerInfo(s) {
  const total = powerTotal(s), nextAt = powerThreshold(s.powerClaimed), prevAt = s.powerClaimed ? powerThreshold(s.powerClaimed - 1) : 0;
  return { total, nextAt, prevAt, progress: Math.min(1, (total - prevAt) / Math.max(1, nextAt - prevAt)), claimed: s.powerClaimed, perm: s.permCount, permBonus: s.permCount * POWER.permBonus, permCap: POWER.permCap, temps: s.tempBonuses.length, title: titleFor(total), nextIsPerm: s.powerClaimed % 2 === 0 };
}
function districtInfo(s, dist) {
  const ids = DISTRICT_RINKS[dist], open = ids.filter(id => s.rinks[id].open); let auto = Z(), prog = 0;
  for (const id of ids) { auto = auto.add(rinkAuto(s, id)); const r = s.rinks[id]; prog += r.open ? Math.min(r.rank, UNLOCK.rankMastery) : 0; }
  return { total: ids.length, open: open.length, mastered: !!s.genMastered[dist], masteredEver: !!s.hist.mastered[dist], progress: prog / (ids.length * UNLOCK.rankMastery), auto, power: districtPower(s, dist) };
}
// ---- временные бонусы (награды мощи, золотой конькобежец, соревнования). Правило: на каждом канале (авто/ручной) действует НАИБОЛЬШИЙ активный множитель — бонусы не перемножаются.
// Время — реальное (until в мс), офлайн-доход бонусы не увеличивают. Золотые бонусы идут через очередь, чтобы полученное не пропало.
function updateBoosts(s, nowMs) {
  s.boosts = s.boosts.filter(b => b.until > nowMs);
  if (!s.boosts.some(b => b.src === 'golden') && s.goldQueue.length) { const q = s.goldQueue.shift(); s.boosts.push({ ...q, until: nowMs + q.sec * 1000 }); }
  let a = 1, m = 1; for (const b of s.boosts) { if (b.kind === 'all' || b.kind === 'auto') a = Math.max(a, b.mult); if (b.kind === 'all' || b.kind === 'manual') m = Math.max(m, b.mult); }
  const reward=currentEffect(s.arcade,Math.max(nowMs,s.meta?.exitAt||0));
  if(reward){const v=1+reward.pct/100;a=a===1?v:Math.max(a,v);m=m===1?v:Math.max(m,v)}
  s.tempAuto = a; s.tempManual = m; return { a, m };
}
const updateTemp = updateBoosts;
function activateTemp(s, idx, nowMs) {
  updateBoosts(s, nowMs); if (s.boosts.some(b => b.src === 'power') || !s.tempBonuses[idx]) return false; const b = s.tempBonuses.splice(idx, 1)[0];
  s.boosts.push({ src: 'power', kind: 'all', mult: b.mult, sec: b.sec, until: nowMs + b.sec * 1000 }); updateBoosts(s, nowMs); return true;
}
function baseAuto(s) { const a = s.tempAuto, m = s.tempManual; s.tempAuto = 1; s.tempManual = 1; const r = totalAuto(s); s.tempAuto = a; s.tempManual = m; return r; }
// ---- золотой конькобежец (тикает только во время активной игры)
const goldInterval = (s, rnd = Math.random) => (GOLD.min + (GOLD.max - GOLD.min) * rnd()) * nMods(s).goldInt;
function fullQueue(s) { return s.goldQueue.length >= GOLD.queueMax && s.boosts.some(x=>x.src==='golden'); }
function goldTick(s, dt, rnd = Math.random) { if(fullQueue(s)) return; const g = s.gold; if (g.vis > 0) { g.vis -= dt; if (g.vis <= 0) { g.vis = 0; g.next = goldInterval(s, rnd); } return; } g.next -= dt; if (g.next <= 0) g.vis = GOLD.vis; }
function goldClaim(s, nowMs, rnd = Math.random) {
  if (s.gold.vis <= 0 || fullQueue(s)) return null; const k = GOLD.kinds[Math.floor(rnd() * GOLD.kinds.length) % GOLD.kinds.length]; s.gold.vis = 0; s.gold.next = goldInterval(s, rnd); s.stats.gold = (s.stats.gold || 0) + 1;
  if (k.instant) { const a = s.tempAuto, m = s.tempManual; s.tempAuto = 1; s.tempManual = 1; for (const d of RINKS) if (s.rinks[d.id].open) earn(s, d.id, rinkAuto(s, d.id).mul(k.instant), true); s.tempAuto = a; s.tempManual = m; }
  else { const sec = k.sec * nMods(s).dur, b = { src: 'golden', id: k.id, kind: k.kind, mult: k.mult, sec }; if (s.boosts.some(x => x.src === 'golden')) { if (s.goldQueue.length < GOLD.queueMax) s.goldQueue.push(b); } else s.boosts.push({ ...b, until: nowMs + sec * 1000 }); }
  updateBoosts(s, nowMs); return k;
}
// ---- соревнования: сила команды = ранг катка + бонусы округа; результат — бронза/серебро/золото; награда в секундах базового дохода сети; «заряд» копится со временем (в игре и офлайн, не больше одного)
function compTick(s, dt) { for (const c of COMPS) { const x = s.comp[c.id]; x.ready = Math.min(c.T, x.ready + dt); } }
function compInfo(s, cid, rid) {
  const c = COMPS.find(x => x.id === cid), x = s.comp[cid], r = s.rinks[rid], d = RINK_BY_ID[rid], reasons = [];
  if (!r || !r.open) reasons.push('Каток не открыт'); const mastered = Object.keys(s.genMastered).length;
  if (c.needMastered && mastered < c.needMastered) reasons.push(`Нужно освоить округов: ${c.needMastered} (сейчас ${mastered})`);
  if (c.host && rid !== c.host) reasons.push('Проводятся на катке в Сочи');
  const dm = d ? dMods(s, d.district) : null, strength = r && r.open ? r.rank + dm.compStr + 0.25 * (duLv(s, d.district, 'coach') + duLv(s, d.district, 'infra')) : 0;
  const medal = strength >= c.need + 2 ? 3 : strength >= c.need + 1 ? 2 : strength >= c.need ? 1 : 0; if (r && r.open && !medal) reasons.push(`Нужна сила команды ${c.need} (сейчас ${strength.toFixed(1)})`);
  const reward = dm && medal ? baseAuto(s).mul(c.k * c.T * MEDAL[medal] * dm.compMul * nMods(s).comp * prizeFactor(s)) : Z();
  return { c, strength, medal, reasons, ready: x.ready >= c.T, wait: Math.max(0, c.T - x.ready), reward, can: !reasons.length && x.ready >= c.T };
}
function compEnter(s, cid, rid, nowMs) {
  const i = compInfo(s, cid, rid); if (!i.can) return null; const d = RINK_BY_ID[rid]; earn(s, rid, i.reward, false); const x = s.comp[cid]; x.ready = 0; x.done++; s.stats.comps = (s.stats.comps || 0) + 1;
  const have = s.hist.cups[cid] || 0; let first = false; if (!(have & (1 << i.medal))) { first = true; s.hist.cups[cid] = have | (1 << i.medal); s.hist.dU[d.district] = (s.hist.dU[d.district] || 0) + CUP_POINTS * i.medal * i.c.tier; s.cosmetics.push(`cup-${cid}-${i.medal}`); }
  if (i.medal === 3 && !s.boosts.some(b => b.src === 'comp')) { s.boosts.push({ src: 'comp', kind: 'all', mult: 1.1, sec: 300, until: nowMs + 300000 }); updateBoosts(s, nowMs); }
  return { medal: i.medal, reward: i.reward, first };
}
// ---- улучшения округов, общероссийские и модернизация
const duUnlocked = (s, dist) => !!s.genMastered[dist];
const natUnlocked = s => DISTRICTS.every(d => s.genMastered[d]);
const modUnlocked = s => !!s.rinks.sochi.open; // покупки — по условиям текущего поколения; просмотр разделов — по историческому флагу hist.districtsUnlocked
const duFirst = (s, dist, key, lvl) => BN.num(DU[key].c0 * dscale(dist)).mul(BN.exp10(lvl * Math.log10(DU[key].g))).mul(dMods(s, dist).duDisc);
const duCost = (s, dist, key, lvl, k) => geomCost(duFirst(s, dist, key, lvl), DU[key].g, k);
const natFirst = (key, lvl) => BN.num(NAT[key].c0).mul(BN.exp10(lvl * Math.log10(NAT[key].g)));
const natCost = (s, key, lvl, k) => geomCost(natFirst(key, lvl), NAT[key].g, k);
const modFirst = (s, i, lvl) => BN.num(SOURCES[i].c0 * MOD.base).mul(BN.exp10(lvl * Math.log10(MOD.g))).mul(nMods(s).modDisc);
const modCost = (s, i, lvl, k) => geomCost(modFirst(s, i, lvl), MOD.g, k);
function grantLevelPower(s, key, newLv, perLevel, dist) {
  const have = s.hist.maxLv[key] || 0; if (newLv <= have) return 0; const d = newLv - have; s.hist.maxLv[key] = newLv;
  if (dist) s.hist.dU[dist] = (s.hist.dU[dist] || 0) + perLevel * d; else DISTRICTS.forEach(x => s.hist.dU[x] = (s.hist.dU[x] || 0) + perLevel * d / DISTRICTS.length); return perLevel * d;
}
const qty = (s, k, first, g, unlocked) => { if (!unlocked) return 0; if (k === 'max') k = maxGeom(first, g, s.bal); k = Math.floor(k); return k > 0 ? k : 0; };
function buyDU(s, dist, key, k) { const lvl = duLv(s, dist, key), q = qty(s, k, duFirst(s, dist, key, lvl), DU[key].g, duUnlocked(s, dist)); if (!q) return 0; const c = duCost(s, dist, key, lvl, q); if (c.gt(s.bal)) return 0; s.bal = s.bal.sub(c); s.du[dist][key] = lvl + q; grantLevelPower(s, 'du:' + dist + ':' + key, lvl + q, DU_POWER, dist); return q; }
function buyNat(s, key, k) { const lvl = s.nat[key] || 0, q = qty(s, k, natFirst(key, lvl), NAT[key].g, natUnlocked(s)); if (!q) return 0; const c = natCost(s, key, lvl, q); if (c.gt(s.bal)) return 0; s.bal = s.bal.sub(c); s.nat[key] = lvl + q; grantLevelPower(s, 'nat:' + key, lvl + q, NAT_POWER); return q; }
const nsynFirst = (s, lvl) => BN.num(NSYN.c0).mul(BN.exp10(lvl * Math.log10(NSYN.g)));
const nsynCost = (s, lvl, k) => geomCost(nsynFirst(s, lvl), NSYN.g, k);
function buyNSyn(s, k) { const lvl = s.nsyn || 0, q = qty(s, k, nsynFirst(s, lvl), NSYN.g, modUnlocked(s)); if (!q) return 0; const c = nsynCost(s, lvl, q); if (c.gt(s.bal)) return 0; s.bal = s.bal.sub(c); s.nsyn = lvl + q; grantLevelPower(s, 'nsyn', lvl + q, NSYN.power); return q; }
function buyMod(s, i, k) { const lvl = s.mod[i] || 0, q = qty(s, k, modFirst(s, i, lvl), MOD.g, modUnlocked(s)); if (!q) return 0; const c = modCost(s, i, lvl, q); if (c.gt(s.bal)) return 0; s.bal = s.bal.sub(c); s.mod[i] = lvl + q; grantLevelPower(s, 'mod:' + i, lvl + q, MOD.power); return q; }

return {CH1,newRink,defaultAuto,newState,mult,nextThreshold,rankMul,duLv,dMods,nMods,modMul,unitsAdd,rankMulFor,srcFirst,srcCost,srcMax,upgFirst,upgCost,upgCap,upgMax,glob,rinkParts,rinkAuto,totalAuto,clickValue,earn,tick,click,buySource,buyUpgrade,sourceUnlocked,upgradeUnlocked,netStats,openStatus,openRink,rankBase,rankCost,rankName,rankStatus,rankUp,checkMastery,rinkPower,districtPower,powerTotal,powerThreshold,claimPower,heritageFor,prestigeInfo,prestige,titleFor,powerInfo,districtInfo,updateBoosts,updateTemp,activateTemp,baseAuto,goldInterval,goldTick,goldClaim,compTick,compInfo,compEnter,duUnlocked,natUnlocked,modUnlocked,duFirst,duCost,natFirst,natCost,modFirst,modCost,buyDU,buyNat,nsynFirst,nsynCost,buyNSyn,buyMod};})();
__m['mao.js']=(()=>{
// Мей Мей. Вся геометрия рисуется на тех же костях, что у спортсменов.
// Пятна вычисляются один раз на поверхности, сохраняются при любом повороте.
const {sin,cos,abs,PI,sqrt,exp,pow}=Math,TAU=2*PI;
const warm='#fff9eb',ink='#211d28',white='#fffcf4';
const clamp=x=>Math.max(0,Math.min(x,1));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const rise=(x,a,b)=>ease((x-a)/(b-a));
const oval=(x,y,dx,dy,rx,ry)=>Math.hypot((x-dx)/rx,(y-dy)/ry);
const lerp=(a,b,u)=>a+(b-a)*u;
const power=(a,n)=>Math.sign(a)*pow(abs(a),n);
function snowHead(ctx){
 const {node,mesh,ball,loft,tube,arc,band,head,pelvis,body,mix,unit,rgb,tint,mini,g,hat,glass,letters}=ctx;
 const face=rgb('#c7c9d1'),pearl=rgb('#fff6e8'),charcoal=rgb('#363644'),soft=rgb('#9193a3');
 // Передняя часть головы, лёгкая приплюснутость снизу, расширение у щёк.
 function shape(phi,t){
   let u=sin(t),v=cos(t),s=sin(phi),k=cos(phi);
   const p=Math.exp(-((s+.31)**2)/.08);
   return [u*power(k,.87)*(.754+.064*p),s*.666+.02,(v>0?.671:.683)*power(k,.92)*v-.041+.014*p]
 }
 function normal(phi,t){
   const f=.002,a=shape(phi+f,t),b=shape(phi-f,t),c=shape(phi,t+f),d=shape(phi,t-f);
   const x=c[0]-d[0],y=c[1]-d[1],z=c[2]-d[2],i=a[0]-b[0],j=a[1]-b[1],k=a[2]-b[2];
   return unit([y*k-z*j,z*i-x*k,x*j-y*i])
 }
 // От переносицы к вискам. Пары [долгота, высота] лежат на мехе.
 const marks=[
  [.021,.55,.050,.123], [.11,.424,.035,.075],[.185,.553,.04,.066],[.215,.31,.043,.037],
  [.32,.45,.066,.050],[.43,.57,.086,.055],[.523,.425,.087,.034],[.64,.52,.10,.045],
  [.741,.37,.098,.056],[.9,.444,.067,.046],[.932,.259,.087,.054],
  [1.046,.151,.059,.063],[1.092,.014,.078,.037],[.94,-.047,.042,.032],
  [.754,-.113,.036,.027],[.872,-.166,.066,.034],[.649,-.19,.042,.02],
  [1.014,-.252,.082,.041],[1.191,-.141,.088,.062],[1.34,.318,.118,.074],
  [1.46,.137,.103,.071],[1.391,-.031,.066,.043],[1.57,-.186,.099,.054],
  [1.5,-.35,.055,.041],[1.81,.51,.159,.079],[1.72,.292,.112,.061],
 ];
 for(let band=0;band<6;band++)for(let line=0;line<5;line++){
  const t=1.79+.282*line+.13*(band%2);
  if(t>3.18)continue;
  marks.push([t+.044*sin(band*4+line),-.415+.181*band+.035*cos(line*8),.089+.043*cos(band+line*3),.06+.024*cos(band*8+line)])
 }
 const color=(x,y,z,t,p)=>{
  const X=abs(x),T=Math.acos(cos(t)),U=T+.017*sin(40*y+5*t)+.012*sin(47*y+22*x);
  let u=mix(face,pearl,clamp((.02-y)*2.65)*.95);
  if(z>.004){
   const socket=oval(X,y,.355,.072,.237,.212);
   u=mix(u,pearl,clamp((1.45-socket)*3)*.95);
   u=mix(u,soft,.55*exp(-((X/.13)**2+((y-.21)/.23)**2)));
   u=mix(u,pearl,.8*exp(-(((X-.162)/.078)**2+((y-.075)/.195)**2)));
   u=mix(u,soft,.56*exp(-(((X-.461)/.162)**2+((y+.162)/.093)**2)));
   u=mix(u,pearl,.95*clamp((.425-X)*4.5)*clamp((.096-y)*4.9));
   const arch=.222+.138*sin(T*2.88);
   u=mix(u,charcoal,.58*exp(-(((y-arch)/.028)**2))*clamp((T-.13)*5)*clamp((1.068-T)*5));
   if(y<.109&&y>-.12){
    const dark=abs(X-.158-.395*y);
    u=mix(u,charcoal,.88*(1-rise(dark,.008,.036))*rise(y,-.12,-.012));
   }
   if(y>.16&&T<.086)u=mix(u,charcoal,clamp((.038+.014*sin(38*y)-T)*70)*rise(y,.17,.37)*.92);
  }
  let coverage=0;
  for(let m=0;m<marks.length;m++){
   const [px,py,rx,ry]=marks[m];
   if(abs(T-px)>rx*1.6+.04||abs(y-py)>.19)continue;
   const val=oval(U,y+.007*sin(x*71+z*13)+.01*cos(t*16),px,py,rx,ry);
   const rosette=(m>=17||m===5||m===8);
   let w=(1-rise(val,.68,1.3))*(rosette?.26+.74*rise(val,.19,.57):1);
   if(w>coverage)coverage=w;
  }
  u=mix(u,charcoal,coverage*.99);
  return tint(u,.997+.023*sin(y*239+x*138)*sin(z*376+x*372))
 };
 const h=mini?18:85,w=mini?32:168;
 mesh(head,h,w,(i,t)=>{
   const p=(i/h-.5)*PI;
   return [shape(p,t),normal(p,t)]
 },(i,t)=>{const p=(i/h-.5)*PI;return color(...shape(p,t),t,p)},.045);
 // Пучки шерсти на скулах и у основания ушей, с плавным переходом в силуэт.
 if(!mini){
   let seed=137;
   const rnd=()=>((seed=(seed*48271)%2147483647)/2147483647);
   for(let i=0;i<3220;i++){
    const t=TAU*rnd(),p=(rnd()-.55)*2.65,V=shape(p,t),N=normal(p,t),[x,y,z]=V;
    if(z>.35&&y>-.391&&y<.32&&abs(x)<.54)continue;
    const spread=abs(x)>.61&&y<.08?.056:.019;
    const sz=spread*(.17+.84*rnd()),tip=y>.29?.6:-.9;
    const col=tint(color(x,y,z,t,p),.92+.135*rnd());
    let start=head.v.length/10;
    for(const [a,b] of [[-.011,-.004],[.012,-.003],[0,sz]]){
      const ext=b>0?sz:0;
      head.v.push(x+N[0]*b+a*cos(t),y+N[1]*b+ext*tip+(.27-y)*a,z+N[2]*b-a*sin(t)-ext*.39,...N,...col,.023)
    }
    head.ix.push(start,start+1,start+2)
   }
 }
 // Меховой ворот, который закрывает шарнир шеи.
 ball(body,0,1.078,0,.324,.143,.242,'#f8f2ea',.02,22);
 // Скруглённые уши. Цвет внутренней части расходится тёмными кольцами к краю.
 for(const side of [-1,1]){
  const ear=node('ear'+side,head,side*.571,.492,-.102);
  // Округлый кончик и широкое основание ушной раковины.
  loft(ear,[[-.194,.012,.02],[-.116,.168,.103],[.01,.231,.151],[.105,.223,.139],[.197,.186,.121],[.282,.127,.094],[.329,.065,.044],[.344,.005,.009]],(i,t)=>i>4?'#8b8b94':cos(t)<0?'#737581':'#ede7dc',.052,28);
  loft(ear,[[-.092,.05,.04,0,.095],[.024,.209,.081,0,.095],[.13,.185,.085,0,.094],[.219,.138,.07,0,.074],[.291,.08,.037,0,.069],[.309,.011,.029,0,.052]],'#ffefda',.03,26);
  loft(ear,[[-.026,.091,.022,0,.15],[.046,.164,.063,0,.131],[.124,.153,.065,0,.124],[.2,.119,.052,0,.113],[.265,.065,.034,0,.109],[.277,.004,.012,0,.097]],i=>['#91686c','#a77677','#604f53','#423a3f','#302e38','#302e38'][i],.047,26);
  if(!mini){
   for(let n=0;n<11;n++){
    let u=(n-5)/5;
    tube(ear,[[.131*u,-.039,.151,.034],[.139*u,.013+.01*cos(n),.196,.024],[.137*u+.023*side,.066+.024*cos(n*14)+.058*abs(u),.213,.001]],.02,n%2?'#ddd4c6':'#fff3df',.045,6)
   }
   for(let n=-1;n<=1;n++)ball(ear,n*.087,.129-.048*Math.abs(n),-.131,.052,.054,.027,'#47444f',.03,12)
  }
  // Нежная окантовка глаза, радужка в тёплой тени, блики от окна.
  const X=side*.341,eye=node('eye'+side,head,X,.074,.535),turn=.39*side;
  const eyeBall=(x,y,z,rx,ry,rz,c,shine,n=32)=>ball(eye,x*cos(turn)+.78*z*sin(turn),y,.75*z*cos(turn)-x*sin(turn),rx,ry,.76*rz,c,shine,n,side*.076,turn);
  eyeBall(0,-.014,-.008,.225,.213,.087,'#fff8e9',.045);
  eyeBall(0,.01,.003,.218,.193,.085,'#43383c',.038);
  eyeBall(0,.006,.022,.205,.183,.105,'#100e16',.07);
  eyeBall(-.005*side,-.004,.044,.194,.169,.103,'#312728',.16,40);
  eyeBall(-.011*side,.008,.063,.172,.158,.1,'#130f18',.27,40);
  if(!mini){
   eyeBall(-.013*side,.011,.078,.152,.142,.093,'#110f13',.24);
   eyeBall(-.062-.021*side,.075,.163,.034,.039,.013,'#fffef7',.32,20);
   eyeBall(-.004-.02*side,.106,.147,.013,.013,.009,'#e1f4ff',.38,14);
   eyeBall(.075-.023*side,-.063,.152,.013,.011,.008,'#dcdbe7',.36,12);
   arc(head,[side*.185,.205,.605],[side*.34,.315,.534],[side*.55,.181,.41],.027,white,.05,.22);
  }else eyeBall(-.054,.068,.168,.044,.047,.015,white,.3,12);
  const closed=node('blink'+side,head,X,.067,.55);
  arc(closed,[-.17,-.014,side*.066],[0,.105,.047],[.17,-.005,-side*.074],.022,ink,.05,.43);
  // Белые щёки сходятся в маленькую мордочку.
  ball(head, .13*side,-.254,.562,.239,.151,.154,'#fff9e9',.052,36,.045*side,.137*side);
  if(!mini){
    for(const [x,y,z]of [[.172,-.236,.713],[.228,-.256,.687],[.196,-.291,.701],[.266,-.222,.673]])ball(head,x*side,y,z,.01,.01,.01,'#7f7276',.06,10);
    for(let i=0;i<4;i++){
     const y=-.257-.033*i;
     arc(head,[side*(.205+i*.007),y,.677-i*.01],[side*.536,y+.085-.036*i,.703-i*.034],[side*(.896-.024*i),y+.061-.06*i,.526-i*.06],.0048,i<2?'#fff9e9':'#f3ebd8',.22,.11)
    }
  }
 }
 ball(head,0,-.359,.494,.258,.126,.159,warm,.04,28);
 // Небольшой треугольный нос, тёмный кант, короткая перемычка к улыбке.
 loft(head,[[-.268,.012,.009,0,.72],[-.245,.048,.045,0,.706],[-.179,.122,.069,0,.684],[-.147,.13,.073,0,.679],[-.111,.079,.057,0,.673],[-.098,.014,.024,0,.657]],'#352b31',.22,30);
 ball(head,-.029,-.141,.746,.052,.012,.009,'#776368',.27,16,.049);
 for(const side of [-1,1])ball(head,side*.069,-.195,.738,.031,.015,.013,'#14111b',.06,16,side*.57);
 tube(head,[[0,-.226,.72,.016],[0,-.287,.716,.011],[0,-.315,.706,.01]],.012,ink,.04);
 const smile=node('smile',head,0,-.307,.708),laugh=node('laugh',head,0,-.344,.701);
 for(const side of [-1,1]){
  arc(smile,[0,.005,.006],[.046*side,-.058,.014],[side*.125,-.016,-.001],.010,ink,.04,.64);
  arc(laugh,[0,.04,.007],[.066*side,-.013,.028],[.147*side,.042,.005],.011,ink,.04,.7)
 }
 ball(laugh,0,-.011,0,.09,.062,.025,'#4d2232',.04,20);
 ball(laugh,0,-.038,.017,.065,.035,.016,'#ed808d',.12,18);
 // Шлем с вырезами под уши. Очки на резинке, выше линии взгляда.
 const cap=node('cap',head);
 if(g.hat&&!ctx.winter){
  loft(cap,[[.373,.663,.631,0,-.03],[.495,.624,.58,0,-.043],[.626,.505,.487,0,-.055],[.722,.311,.319,0,-.036],[.759,.008,.015]],hat[2],.37,36);
  band(cap,.392,.673,.632,.053,hat[1],.32,0,-.03);
  for(const s of [-1,1]){
    arc(cap,[.31*s,.432,.536],[.431*s,.72,.247],[.334*s,.613,-.368],.032,hat[3],.38,.67);
    ball(cap,s*.117,.741,-.028,.051,.035,.211,hat[1],.15,20)
  }
  if(!mini)letters(cap,0,.54,.555,.077,white)
 }
 const glasses=node('glasses',head,0,.404,g.hat?.021:0);
 for(const s of [-1,1]){
  arc(glasses,[s*.395,.001,.489],[s*.689,.03,.349],[s*.676,-.009,-.145],.03,glass[2],.43);
  ball(glasses,s*.26,0,.501,.283,.108,.073,glass[1],.37,24,.13*s,.405*s);
  ball(glasses,s*.26,.002,.513,.27,.098,.081,glass[3],.54,24,.13*s,.405*s);
  ball(glasses,s*.26,.002,.526,.25,.083,.086,g.glass?glass[4]:'#2759a1',.79,24,.13*s,.405*s);
  if(!mini)arc(glasses,[.11*s,.032,.683],[s*.234,.072,.636],[s*.344,.07,.596],.012,white,.38,.16);
 }
 ball(glasses,0,0,.618,.074,.033,.039,glass[2],.42);
 // Густой хвост с тёмными кольцами.
 const tail=node('snowTail',pelvis,0,.031,-.23);
 const points=[];
 const control=[[0,.001,-.059],[.042,-.277,-.331],[.264,-.515,-.614],[.589,-.55,-.823],[.889,-.385,-.88],[1.034,-.077,-.825],[1.014,.23,-.732],[.894,.431,-.613],[.799,.49,-.572]];
 const pt=i=>control[Math.max(0,Math.min(control.length-1,i))];
 for(let i=0;i<=40;i++){
  const t=i/40,k=Math.floor(i/5),a=pt(k-1),b=pt(k),c=pt(k+1),d=pt(k+2),u=i/5-k;
  const pos=b.map((v,j)=>v+.5*u*(c[j]-a[j]+u*(2*a[j]-5*v+4*c[j]-d[j]+u*(3*(v-c[j])+d[j]-a[j]))));
  points.push([...pos,(.1+.055*sin(PI*t*.84))*sqrt(1-clamp((t-.882)/.118)**2)])
 }
 const tip=points[36];
 ball(tail,...tip.slice(0,3),.135,.135,.133,'#373442',.054,20);
 tube(tail,points,.121,(i,t)=>i>=35?'#373442':i%7<=1?'#454555':i%7===2?'#9a99a7':i%7===4&&cos(t*3)>.12?'#53535e':'#f6efe8',.06,16)
}


// При опущенной руке подушечки направлены назад. Жест разворачивает всё запястье.
function snowPaw({ball,loft,band,hand,fore,mitt,mini,side}){
 band(fore,-.413,.132,.137,.101,mitt[2],.33);
 band(fore,-.368,.133,.137,.025,mitt[3],.3);
 band(fore,-.459,.137,.143,.037,mitt[1],.2);
 ball(hand,0,-.166,.021,.205,.168,.124,'#f8f6ef',.055,26);
 ball(hand,0,-.121,.031,.18,.148,.106,'#d7d9de',.04,22);
 for(const d of [-1,1]){
  const toe=(x,y,r,h,lean)=>{
   ball(hand,d*x,y,0,r,h,.089,white,.055,22,d*lean);
   ball(hand,d*x,y-.003,-.077,r*.597,h*.56,.027,'#231f2b',.15,20,d*lean);
   if(!mini)ball(hand,d*x-.007,y+.015,-.099,r*.32,h*.16,.004,'#433945',.08,14,d*lean)
  };
  toe(.152,-.23,.072,.088,.46);toe(.056,-.311,.069,.096,.187);
  ball(hand,d*.1,-.114,.119,.037,.021,.014,'#575765',.06,12,d*.34);
  ball(hand,d*.033,-.18,.124,.021,.031,.013,'#414052',.06,12,d*.34)
 }
 // Большая мягкая подушечка из нескольких выпуклых долей.
 ball(hand,0,-.137,-.111,.108,.078,.029,'#211d28',.16,28);
 ball(hand,0,-.188,-.109,.064,.061,.031,'#211d28',.15,22);
 for(const s of [-1,1])ball(hand,.065*s,-.106,-.107,.057,.056,.029,'#211d28',.16,20,s*.21);
}
// Подход, мягкое касание, задержка и обратные шаги. Тайминг общий для камеры и суставов.
function greeting(phase,reduced=false){
 const u=clamp(phase),go=rise(u,0,.311),back=rise(u,.689,1),near=go-back;
 const lift=rise(u,.168,.383)-rise(u,.632,.822),touch=rise(u,.363,.402)-rise(u,.618,.668);
 const step=u<=.5?go:1-back;
 const easeOut=rise(u,.01,.101)-rise(u,.906,.998);
 return {near,lift,touch,ready:easeOut,stride:reduced?0:sin(step*TAU*1.5)*sin(PI*step)**.42,step,
  tap:reduced?0:exp(-(((u-.398)/.026)**2)),nod:reduced?0:sin(rise(u,.409,.628)*PI),u}
}
function poseMao(j,t,q,act,spin,sk,adjust,reduced){
 const {head,root,body,pelvis,glasses}=j;
 const {near,lift,touch,ready,stride,step,tap,nod,u}=greeting(act==='paw'?q:0,reduced);
 const moving=act==='paw'&&ready>0;
 j.snowTail.rz=.115*sin(t*2.7)+(sk?.31:0);j.snowTail.rx=.115*sin(t*1.7);j.snowTail.ry=.286*sin(t*1.82)+(sk?.44:0)+near*.832;
 glasses.y=.416+.007*sin(t*2)-.318*adjust;
 const tuck=rise(near,.08,.92);
 // Спортивные очки уходят на макушку при приближении.
 glasses.y+=.216*tuck;glasses.z=(j.cap.ix.length?.043:0)-.565*tuck**2;
 glasses.rx=-.14*tuck;
 if(tuck>.995)glasses.hide=true;
 if(j.unshaded)glasses.hide=true;
 for(const d of [-1,1]){
  const ear=j['ear'+d];
  ear.rz=-d*(.461+.04*sin(t*1.8+d)+.18*nod+.235*exp(-(((u-.474-d*.026)/.019)**2)));
  ear.rx=-.083+.093*cos(t*2.8+d);ear.ry=d*.254;
 }
 if(act==='paw'&&q>.5)root.ry=0;
 if(!moving){
   if(act==='snack'){j.apple.z=.13;j.apple.y=-.298;j.apple.x=.164}
   if(act==='wave'){const wave=sin(PI*q)**.65;j.hand1.ry=PI*wave}
   return
 }
 root.ry=spin*(1-rise(u,0,.15));root.rx*=1-ready;
 root.y=lerp(root.y,.021,ready)+abs(stride)*.042-.026*tap;
 root.x=.054*stride-.021*nod;
 root.z=near*1.58;
 body.ry=lerp(body.ry,-.085*stride-.056*lift,ready);
 body.rx=lerp(body.rx,.047+.028*near+.018*tap,ready);
 pelvis.rz=lerp(pelvis.rz,.029*stride,ready);
 head.ry=lerp(head.ry,.053*lift+.014*sin(t*2.6),ready);
 head.rx=lerp(head.rx,-.073+.057*nod+.023*tap,ready);
 head.rz=lerp(head.rz,.018*stride-.036*lift+.127*nod,ready);
 for(const side of [-1,1]){
  const l=j['leg'+side],k=j['shin'+side],f=j['foot'+side],a=j['arm'+side],b=j['fore'+side],p=j['hand'+side];
  const advance=side*stride,swing=side*(u>.5?-1:1)*sin(step*TAU*1.5+.5*PI)*sin(step*PI);
  l.rx-=.386*advance+.19*Math.max(0,swing);
  k.rx+=.36*Math.max(0,swing);
  f.rx=-l.rx-k.rx+.123*swing;
  a.rx+=.337*advance;b.rx-=.182*abs(swing);
  if(side===-1){
   a.rx=lerp(a.rx,-.408+.038*touch,lift);
   a.rz=lerp(a.rz,-.102,lift);a.ry=.502*lift;
   b.rx=lerp(b.rx,-.81+.068*touch,lift);b.rz=lerp(b.rz,.267,lift);
   p.rx=-(PI-1.112)*lift;p.ry=.134*lift;p.twist=.69*lift;
   p.rz=(-.135+.033*nod)*lift;
   p.scale=1+.879*lift**2+.145*touch+.069*tap;
  }else{
   a.rx-=.125*lift;a.rz+=.066*near;b.rx-=.114*near;
  }
 }
}


return {snowHead,snowPaw,greeting,poseMao};})();
__m['micro.js']=(()=>{
// MicroLazer. Полностью процедурная модель, масштаб в единицах движка комнаты.
const {PI,sin,cos,pow,abs,max,min}=Math;
const clamp=t=>max(0,min(1,t));
function easeML(t){t=clamp(t);return t*t*(3-2*t)}
function gate(t,a,b,c,d){return easeML((t-a)/(b-a))-easeML((t-c)/(d-c))}
function microKit(a,{j,bones,node,ball,loft,tube,arc,band,unit,cross,sub,rgb,tint,mix,mini}){
 const kid=a.mlLook==='kid',robe=a.mlLook==='robe',home=a.mlLook==='home'||kid||robe;
 const black='#0a0c12',coal='#151923',steel='#9aa9bd',iron='#3d495b',leather='#232934',gold='#ecb559',sun='#ffe09a',skin='#c38461',ink='#201a21',red='#aa343a';
 // Открытая параметрическая поверхность. Узкие кромки, стекло и полы плаща.
 function panel(b,M,N,fn,paint,shine=.16,flip=false){
  const base=b.v.length/10;
  for(let i=0;i<=M;i++)for(let k=0;k<=N;k++){
   const u=k/N,v=i/M,f=.0005,p=fn(u,v),n=unit(cross(sub(fn(u+f,v),fn(u-f,v)),sub(fn(u,v+f),fn(u,v-f))));
   const col=rgb(typeof paint==='function'?paint(u,v):paint);
   b.v.push(...p,...(flip?n.map(x=>-x):n),...col,shine);
   if(i&&k){const h=base+i*(N+1)+k,l=h-N-1;b.ix.push(l-1,l,h,h,h-1,l-1)}
  }
 }
 const path=(b,fn,w,c,s=.22,n=20)=>tube(b,Array.from({length:n+1},(_,i)=>fn(i/n)),w,c,s);
 function block(b,x,y,z,w,h,d,c,shine=.28){
  for(let i=0;i<3;i++)for(let dir of [-1,1]){const axes=[w,h,d];panel(b,1,1,(u,v)=>{
   let p=[x,y,z];p[i]+=dir*axes[i]/2;p[(i+1)%3]+=(u-.5)*axes[(i+1)%3];p[(i+2)%3]+=(v-.5)*axes[(i+2)%3];return p
  },c,shine,dir<0)}
 }
 function mark(b,x,y,z,h,c,sign=1){
  for(const path of [[[0,0],[.17,1],[.49,.4],[.97,1],[.8,0]],[[1.27,1],[1.10,0],[1.87,0]]]){
   const pts=path.map(([px,py])=>[x+sign*(px-.93)*h,y+h*(py-.5),z]);
   tube(b,pts,h*.09,c,.54);for(const q of pts)ball(b,...q,h*.092,h*.092,h*.092,c,.51,8)
  }
 }
 // Нашивки на одежде повторяют повороты корпуса и ног.
 const cream='#fff5df',aqua='#62c7c0',aquaDeep='#318f9a',straw='#ffcc35',pink='#f887aa',rose='#cb4164',pale='#fff5ed';
 function duck(b,x,y,z,size,yaw,dir){
  const pt=(a,h,l)=>[x+size*(a*dir*cos(yaw)+l*sin(yaw)),y+size*h,z+size*(l*cos(yaw)-a*dir*sin(yaw))];
  const egg=(a,h,l,w,v,k)=>ball(b,...pt(a,h,l),w*size,v*size,.20*size,k,.04,10,0,yaw);
  egg(0,-.17,.08,.71,.438,'#efa322');egg(.02,-.11,.135,.685,.38,straw);
  egg(-.59,.055,.05,.22,.21,straw);egg(.304,.324,.108,.41,.42,straw);
  egg(.71,.232,.19,.236,.123,'#ff7b32');egg(-.16,-.079,.246,.31,.181,'#ffe685');
  egg(.388,.407,.224,.069,.076,'#241831')
 }
 function heart(b,x,y,z,r,yaw){
  // Две округлые доли и плавный кончик. Глубина имитирует плотную вышивку.
  panel(b,3,24,(u,v)=>{
   const a=2*PI*u,k=.006+.994*v;
   const X=r*k*pow(sin(a),3),Y=r*k*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16;
   return [x+X*cos(yaw),y+Y,z-X*sin(yaw)]
  },'#e53256',.05,false)
 }
 const root=node('root',null),pelvis=node('pelvis',root,0,1.816,0),body=node('body',pelvis,0,.03,0);
 const head=node('head',body,0,1.767,.025);
 j.micro=true;j.home=home;j.kid=kid;j.robe=robe;
 const coat=node('coat',body,0,0,0);
 ball(pelvis,0,.015,0,.394,.239,.278,home?pale:black,.06,26);
 // Мышцы торса, приталенный крой, ворот и канты.
 loft(body,[[-.12,.39,.273],[.12,.407,.261],[.34,.353,.239],[.54,.389,.262],[.74,.474,.292],[.935,.545,.316],[1.05,.554,.30],[1.16,.482,.238],[1.24,.235,.178],[1.30,.155,.14]],home?skin:coal,.078,36);
 for(const d of [-1,1]){
  ball(body,.236*d,.913,.191,.284,.201,home?.142:.11,home?skin:leather,.088,26,.093*d);
  ball(body,.29*d,1.153,-.015,.359,.116,.184,home?skin:coal,.07,24,-.255*d)
 }
 loft(body,[[1.08,.24,.21],[1.27,.172,.177],[1.52,.153,.177]],home?skin:black,.08);
 if(home){
  // Свободные шорты с поясом. Махровый халат поверх, либо лёгкая майка.
  loft(pelvis,[[-.169,.391,.269],[-.097,.442,.316],[.04,.446,.317],[.19,.416,.294],[.242,.408,.282]],pale,.058,36);
  band(pelvis,.19,.425,.302,.109,'#f9b7c8',.08);
  for(const dy of [.15,.23])band(pelvis,dy,.429,.306,.014,rose,.08);
  for(let i=0;i<12;i++){
   const yaw=2*PI*i/12;
   heart(pelvis,.45*sin(yaw),.075,.326*cos(yaw),.046,yaw)
  }
  for(const d of [-1,1])arc(pelvis,[.014*d,.185,.313],[.087*d,.22,.38],[.038*d,.031,.365],.013,cream,.08);
  loft(body,[[.207,.417,.289],[.29,.403,.278],[.448,.394,.274],[.64,.455,.299],[.815,.536,.357,0,.035],[.932,.542,.362,0,.025]],kid?'#93dcdd':'#ffecd3',.085,36);
  for(const d of [-1,1]){
   tube(body,[[.416*d,.86,.274],[.431*d,1.076,.248],[.44*d,1.19,.138],[.417*d,1.224,.054],[.448*d,1.149,-.177],[.407*d,.85,-.233]],.077,kid?'#93dcdd':'#ffecd3',.03);
   tube(body,[[.34*d,1.22,.13,.035],[.324*d,1.117,.23,.04],[.175*d,1.03,.319,.028],[.196*d,1.076,.308,.023],[.071*d,.944,.309,.002]],.028,ink,0);
   tube(body,[[.108*d,1.285,-.13,.012],[.139*d,1.2,-.186,.02],[.057*d,1.01,-.314,.002]],.02,ink,.02);
   tube(body,[[.34*d,1.213,-.113,.047],[.317*d,1.139,-.223,.048],[.292*d,1.068,-.254,.025]],.035,ink,.02);
   tube(body,[[.285*d,1.033,-.266,.038],[.24*d,.951,-.287,.033],[.208*d,.867,-.30,.005]],.034,ink,0)
  }
  if(robe){
   // Халат распахнут книзу, чтобы при шаге был виден узор шорт.
   const rows=[[-.416,.575,.445],[-.259,.547,.409],[-.052,.499,.378],[.12,.481,.346],[.297,.448,.323],[.425,.444,.344],[.633,.489,.38],[.869,.615,.46],[1.014,.623,.435],[1.154,.54,.35],[1.276,.311,.284]];
   function fabric(u,v){
    const l=v*10,i=max(0,min(9,Math.floor(l))),[y,w,z]=mix(rows[i],rows[i+1],l-i);
    const open=.076+.446*(1-v)**3+.035*sin(2*PI*v)+.19*easeML((v-.78)/.25);
    const theta=(u*2-1)*(PI-open),f=.019*cos(11*theta+v)*((1-v)**2+.12);
    return [(w+f)*sin(theta),y+.041*cos(7*theta)*(1-v)**4,-(z+f)*cos(theta)]
   }
   panel(body,30,68,fabric,(u,v)=>tint(aqua,.957+.045*sin(u*61+v)+.03*cos(7*v)),.035,true);
   const trim=(b,c,k,w)=>path(b,c,w,k,.065,42);
   trim(body,u=>fabric(u,.018),cream,.035);
   for(const v of [0,1])trim(body,t=>fabric(v,t),cream,.037);
   for(const d of [-1,1]){
    arc(body,[d*.045,.421,.37],[d*.167,.976,.585],[d*.287,1.22,.261],.082,cream,.066);
    arc(body,[d*.287,1.22,.261],[d*.493,1.459,-.097],[0,1.22,-.278],.089,cream,.05);
    tube(body,[[.24*d,.359,.381],[.25*d,.095,.451],[.347*d,-.16,.464]],.063,aquaDeep,.05);
    arc(body,[.032*d,.277,.373],[d*.135,.157,.427],[d*.115,-.179,.459],.051,'#c8f2e8',.043)
   }
   band(body,.302,.468,.376,.141,'#b3eee0',.075);
   for(let v of [.232,.368])band(body,v,.472,.377,.014,cream,.09);
   ball(body,0,.31,.408,.109,.089,.073,'#cef4e8',.08);
   for(const [v,list] of [[.095,[.087,.228,.366,.5,.634,.772,.913]],[.311,[.151,.321,.429,.571,.679,.849]],[.572,[.071,.211,.359,.5,.641,.789,.929]],[.771,[.151,.305,.435,.565,.695,.849]],[.896,[.36,.5,.64]]]){
    for(const u of list){
     const [x,y,z]=fabric(u,v),yaw=Math.atan2(x*.62,z);
     duck(body,x+.011*sin(yaw),y,z+.011*cos(yaw),.108,yaw,u>.5?1:-1)
    }
   }
  }else{
   duck(body,0,.659,.36,.176,.0,1);
   mark(body,0,.414,.278,.058,aquaDeep);
   duck(body,0,.674,-.31,.153,PI,1)
  }
 }else{
  const sheet=(u,v)=>{
   const q=u*2-1,theta=(PI-.335-.45*(1-v))*q,r=.42+.232*(1-v)**1.5+.041*cos(7*theta)*(1-v);
   return [sin(theta)*r,-1.272+v*1.57+(.22*abs(q)**3+.06*cos(5*theta))*(1-v),-(r*.72)*cos(theta)-.142*(1-v)]
  };
  panel(coat,10,mini?18:66,sheet,(u,v)=>tint('#1f2636',.82+.19*cos(u*34)+.14*v),.065,true);
  for(const d of [0,1])path(coat,t=>sheet(d,t),.014,iron,.29);
  path(coat,t=>sheet(t,.047),.012,iron,.38,48);
  for(let i of [.14,.39,.61,.86])path(coat,t=>sheet(i,t),.012,black,.05);
  for(const d of [-1,1]){
   const fold=(u,v)=>{
    const y=.017+v*1.227,x=d*(.048+.025*cos(6*v)+u*(.29+.17*v)+.074*v*v);
    return [x,y,.296+.108*Math.exp(-((v-.738)**2)/.048)-.238*u*u+.058*v**6]
   };
   panel(body,20,10,fold,(u,v)=>tint('#212733',.79+.18*cos(9*u+3*v)+.22*v),.105,d<0);
   path(body,t=>fold(.01,t),.021,black,.09);
   path(body,t=>fold(.045,t),.008,steel,.47);
   path(body,t=>fold(.77,t),.009,iron,.19);
   tube(body,[[.11*d,.247,.302],[.343*d,.409,.149]],.027,black,.07);
   tube(body,[[.14*d,.271,.32],[.321*d,.397,.206]],.009,iron,.19);
   arc(body,[d*.056,1.13,.35],[d*.091,.935,.441],[d*.138,.772,.406],.012,black,.12);
   tube(body,[[.138*d,.789,.411],[d*.141,.704,.404]],.016,gold,.57);
   for(let i=0;i<3;i++)tube(body,[[.452*d,.996-.038*i,.216],[.538*d,1.034-.038*i,.161]],.011,i===0?gold:iron,.31)
  }
  tube(body,[[0,-.02,.283],[0,.54,.277],[0,.95,.356],[0,1.21,.242]],.015,black);
  band(body,.076,.422,.298,.092,black);block(body,0,.079,.304,.154,.079,.028,iron);
  block(body,.002,.079,.323,.082,.038,.018,gold);
  mark(body,.26,.958,.398,.099,sun);
  // Эмблема на спине.
  ball(body,0,.728,-.267,.32,.343,.075,black,.08,24);
  mark(body,0,.754,-.348,.204,gold,-1);
  tube(body,[[.19,.571,-.338],[-.181,.571,-.338]],.011,iron,.31);
  for(const d of [-1,1])arc(body,[d*.039,1.09,.273],[d*.651,1.306,.021],[d*.007,1.166,-.265],.139,'#191e2a',.084)
 }
 // Голова нигде не содержит открытой модели лица.
 loft(head,[[-.494,.111,.111,0,.106],[-.434,.274,.247,0,.092],[-.306,.381,.36,0,.037],[-.08,.455,.442],[.174,.446,.423],[.371,.358,.332],[.479,.215,.223],[.527,.012,.013]],'#0c0d13',.052,42);
 if(!home){
  // Объёмный капюшон с тройным швом и складками.
  const hood=(u,v)=>{
   let theta=(u-.5)*(4.31+.25*cos(v*5)),bump=.035*cos(14*u*PI)*(1-v)**3;
   const a=v*1.949-.46,r=.542*cos(a)+bump+.016*(1-v)**4;
   return [sin(theta)*r,-.687+.818*(sin(a)+.445)+.05*cos(theta)+.198*abs(2*u-1)**2,-cos(theta)*(r+.049)-.077+.213*abs(2*u-1)**6+.09*v**4]
  };
  panel(head,22,mini?28:70,hood,(u,v)=>tint('#202532',.81+.22*cos(u*33)+.11*sin(v*15+u*5)),.083,true);
  ball(head,0,.239,-.086,.523,.415,.507,'#171c27',.07,36);
  // Арка лицевого выреза.
  
  for(const d of [-1,1]){
   const rim=t=>[d*(.452+.059*sin(t*PI)-.12*t*t),.211-.737*t,.411-.114*t];
   path(head,rim,.062,'#202632',.11);path(head,t=>{let [x,y,z]=rim(t);return [x,y,z+.058]},.009,iron);
   for(let i=0;i<2;i++)arc(head,[.06*d,.627,.041],[.49*d,.592,.126+i*.09],[.496*d,.123,.069+i*.095],.014,'#333b46',.12);
   arc(head,[d*.482,.129,.367],[d*.549,.62,.361],[0,.571,.448],.074,'#252c37',.095)
  }
  loft(head,[[.225,.49,.468,0,.048],[.381,.493,.472,0,.049],[.491,.424,.419,0,.069],[.586,.29,.32,0,.043],[.633,.102,.136]],'#1b202b',.06,42);
  arc(head,[-.48,.264,.441],[0,.542,.585],[.48,.264,.441],.078,'#191f2a',.1);
  arc(head,[-.467,.241,.494],[0,.524,.644],[.467,.241,.494],.012,iron,.21);
  // Нижняя маска, скулы, решётки, рельеф зубов и подбородка.
  loft(head,[[-.537,.098,.15,0,.23],[-.487,.218,.323,0,.18],[-.397,.292,.407,0,.14],[-.22,.403,.467,0,.094],[-.046,.452,.499,0,.076],[.133,.463,.497,0,.081]],'#242935',.36,44);
  ball(head,0,-.405,.491,.191,.084,.085,'#2d3340',.29,20);
  for(const d of [-1,1]){
   ball(head,.308*d,-.199,.391,.121,.229,.096,leather,.24,16,-d*.417,d*.47);
   tube(head,[[.097*d,-.06,.573,.018],[.28*d,-.124,.514,.037],[.22*d,-.32,.483,.019],[.149*d,-.397,.52,.008]],.019,iron,.37);
   for(let i=0;i<3;i++)tube(head,[[.282*d,-.272-i*.046,.472-i*.022],[.367*d,-.21-i*.042,.391-i*.016]],.011,black,.05);
   ball(head,.045*d,-.09,.578,.021,.049,.012,black,.05,12,.42*d);
   for(let k=0;k<4;k++){
    const x=(.031+k*.058)*d,off=x*x*1.3;
    for(const dir of [-1,1])ball(head,x,-.242+dir*.049+off*.14,.541-off*.83,.029,.056-.018*(k/4),.037,'#505769',.35,12,.124*d)
   }
  }
  // Непрерывное изогнутое стекло. Процедурные отражения не используют фотографии.
  const lens=(u,v)=>{
   const x=2*u-1,z=abs(x),top=.324-.096*z**2+.018*cos(PI*x),bottom=-.131+.153*max(0,1-z*2.7)+.043*z**3;
   return [x*(.454+.009*sin(PI*v)),bottom+(top-bottom)*v,.658-.209*z**2-.045*((v-.45)*2)**2]
  };
  const reflective=(u,v)=>{
   const x=2*u-1,r=abs(x),b=easeML((r-.61)/.36),streak=(x-.08*v);
   let g=mix(rgb('#804411'),rgb('#ffbc24'),.19+.78*pow(v,.64));
   const horizon=.386-.21*x*x+.06*sin(4*x);
   const contrast=.51*easeML((v-horizon+.01)*32)+.49;
   g=tint(g,contrast+.27*Math.exp(-((v-.08)**2)/.018)+.19*cos(streak*12));
   g=mix(g,rgb('#fff6a8'),.92*Math.exp(-((streak+.333)**2)/.009)+.57*Math.exp(-((streak-.32)**2)/.0011));
   g=mix(g,rgb('#fffad0'),.43*easeML((v-.66)*3));
   return mix(g,mix(rgb('#093477'),rgb('#64e7ff'),.09+.64*v+.22*cos(x*23)),b)
  };
  panel(head,mini?7:25,mini?26:86,lens,reflective,.4);
  for(let e of [0,1]){
   for(const fn of [t=>lens(t,e),t=>lens(e,t)]){
    path(head,fn,.036,black,.18,30);
    path(head,t=>{let [x,y,z]=fn(t);return [x,y,z+.032]},.008,'#47505b',.35,24)
   }
  }
 }else{
  // Единая прорезь балаклавы с мягким кантом. Видны только глаза и брови.
  const windowPt=(u,v)=>{
   const a=2*PI*u,x=.382*v*cos(a),y=.034+.168*v*sin(a);
   return [x,y,.465-1.117*x*x-.31*(y-.025)**2]
  };
  panel(head,8,56,windowPt,(u,v)=>mix(rgb('#ffc095'),rgb('#d98769'),v**3),.038,true);
  path(head,t=>windowPt(t,1.015),.023,'#2d3340',.075,56);
  path(head,t=>windowPt(t,.96),.009,'#0e111c',.06,56);
  for(const d of [-1,1]){
   const eye=node('eye'+d,head,.163*d,.018,.438);
   const shut=node('shut'+d,head,.163*d,.018,.438);
   const brow=node('brow'+d,head,.163*d,.018,.438);
   const iris=node('iris'+d,eye,-.006*d,0,.041);
   // Белки, голубая радужка, тёмный ободок и два блика.
   ball(eye,0,0,0,.111,.101,.059,'#432d36',.055,24);
   ball(eye,0,-.006,.007,.108,.095,.058,'#fff9f6',.085,24);
   ball(iris,0,0,.007,.079,.089,.036,'#173857',.07,20);
   ball(iris,0,-.003,.014,.072,.081,.035,'#259bea',.105,22);
   ball(iris,0,-.024,.023,.064,.053,.032,'#6adaff',.1,20);
   ball(iris,0,.007,.031,.051,.059,.03,'#11223e',.12,24);
   ball(iris,-.026,.041,.061,.023,.023,.009,'#ffffff',.12,14);
   ball(iris,.027,-.023,.059,.009,.009,.006,'#e1faff',.12,12);
   arc(eye,[-.11,.023,.021],[0,.168,.06],[.11,.023,.021],.012,'#382836',.03,.22);
   arc(shut,[-.095,-.018,.024],[0,.055,.059],[.095,-.018,.024],.015,'#482b33',.045,.4);
   arc(brow,[-d*.097,.106,.017],[-d*.01,.161,.048],[d*.1,.088,.011],.014,'#633c34',.04,.34);
   ball(head,.26*d,-.061,.389,.044,.019,.012,'#fb877e',.04,14,.079*d,.591*d);
   arc(head,[0,-.138,.444],[.237*d,-.169,.414],[.298*d,-.211,.299],.009,'#1f222d',.02);
   arc(head,[.03*d,.529,0],[.34*d,.364,.24],[.381*d,-.057,.208],.009,'#272b38',.034)
  }
  mark(head,0,-.274,.419,.063,steel)
 }
 for(const d of [-1,1]){
  const arm=node('arm'+d,body,.559*d,.997,0),fore=node('fore'+d,arm,0,-.627,0),hand=node('hand'+d,fore,0,-.541,0);
  // Атлетичные плечи и предплечья. Полосы лежат на тех же сечениях, что и кожа.
  const muscle=(b,pts,stripes)=>{
   const rows=[];
   for(let i=1;i<pts.length;i++){
    const [y0,r0]=pts[i-1],[y1,r1]=pts[i];
    for(const y of [y0,...stripes.flat().flatMap(v=>[v-.001,v+.001]).filter(v=>v>y0&&v<y1).sort((a,b)=>a-b)]){
     let r=r0+(r1-r0)*(y-y0)/(y1-y0);rows.push([y,r,r*1.07])
    }
   }
   rows.push(pts.at(-1));loft(b,rows,(i,t)=>stripes.some(([lo,hi])=>rows[i][0]>=lo&&rows[i][0]<=hi)?ink:tint(skin,.94+.051*cos(3*t)),.1,mini?10:24)
  };
  muscle(arm,[[-.693,.059],[-.619,.119],[-.529,.139],[-.406,.173],[-.325,.181],[-.206,.167],[-.138,.186],[-.02,.202],[.093,.167],[.152,.096],[.166,.021]],[[-.357,-.291],[-.265,-.194]]);
  muscle(fore,[[-.581,.069],[-.522,.089],[-.441,.099],[-.325,.118],[-.219,.151],[-.107,.159],[.002,.127],[.08,.047]],[[-.403,-.37],[-.34,-.309]]);
  if(!home){
   loft(arm,[[-.158,.205,.211],[-.107,.219,.225],[.026,.218,.228],[.133,.155,.164],[.183,.081],[.187,.01]],'#222836',.116);
   band(arm,-.139,.211,.218,.032,black);
   band(arm,-.123,.212,.219,.009,gold);
   for(let i=0;i<3;i++)tube(arm,[[d*.207,-.038+i*.032,.079],[d*.224,-.025+i*.032,.016]],.009,steel,.28)
  }
  if(robe){
   loft(arm,[[-.535,.181,.199],[-.474,.203,.212],[-.332,.217,.223],[-.153,.219,.23],[-.037,.233,.245],[.092,.194,.217],[.188,.083,.073],[.195,.021,.022]],aqua,.048,30);
   band(arm,-.492,.216,.23,.095,cream,.054);
   for(const yaw of [0,d*1.57,PI])duck(arm,.237*sin(yaw),-.153,.243*cos(yaw),.10,yaw,d)
  }
  const glove=home?skin:'#1a1f2c';
  ball(hand,0,-.105,0,.103,.155,.126,glove,.117,18);
  for(let k=0;k<4;k++)ball(hand,-d*.016,-.191+.019*abs(k-1.42),.081-.054*k,.078,.096,.039,glove,.135,12,-.16*d);
  ball(hand,-.056*d,-.108,.099,.063,.099,.064,glove,.128,14,-.27*d);
  if(!home){band(hand,-.01,.106,.12,.064,black);block(hand,d*.078,-.135,0,.047,.107,.173,leather)}
  if(d===1){
   band(fore,-.476,.112,.123,.107,'#bfc9d5',.67);
   if(!mini)for(let k=0;k<18;k++){
    const v=k*PI/9;
    tube(fore,[[.113*sin(v),-.524,.124*cos(v)],[.113*sin(v),-.427,.124*cos(v)]],.006,iron,.48)
   }
   const watch=node('watch',fore,.052,-.476,.093);
   // Логотип часов, набранный штрихами прямо на корпусе.
   if(!mini)for(const [i,p] of [[[2,0],[0,0],[0,3],[2,3]],[[0,3],[0,0],[2,0],[2,3],[2,1.6],[0,1.6]],[[2,0],[0,0],[0,1.5],[2,1.5],[2,3],[0,3]],[[1,0],[1,3]],[[0,0],[0,3],[2,3],[2,0],[0,0]]].entries())tube(watch,p.map(([x,y])=>[(i-2)*.018+(x-1)*.005,.057-y*.005,.049]),.0015,'#e1e3e1',.33,4);
   block(watch,0,0,0,.164,.151,.059,'#b4c4d4',.76);block(watch,0,0,.035,.134,.126,.019,'#111d28');block(watch,0,-.008,.046,.111,.069,.009,'#a4b9ae',.33);
   if(!mini){
    for(const [i,num] of [2,0,1,6].entries())for(const k of ['abged','abcdef','bc','afgedc'][i]){
     const [x,y,w,h]=({a:[0,.018,.014,.003],b:[.008,.009,.003,.018],c:[.008,-.009,.003,.018],d:[0,-.018,.014,.003],e:[-.008,-.009,.003,.018],f:[-.008,.009,.003,.018],g:[0,0,.014,.003]})[k];
     block(watch,(i-1.5)*.025+x,y-.007,.053,w,h,.003,black)
    }
    for(const d of [-1,1])block(watch,d*.086,0,0,.013,.028,.017,steel)
   }
  }
  const leg=node('leg'+d,pelvis,.193*d,-.013,0),shin=node('shin'+d,leg,0,-.769,0),foot=node('foot'+d,shin,0,-.753,0);
  if(home){
   // Две свободные штанины, высокие носки и розовые плюшевые зайцы.
   loft(leg,[[-.813,.116],[-.72,.143],[-.586,.161],[-.433,.197,.208],[-.13,.205,.226],[.079,.161]],skin,.066);
   loft(leg,[[-.557,.224,.239],[-.507,.24,.247],[-.367,.242,.256],[-.148,.244,.268],[.018,.234,.266],[.074,.211,.24]],pale,.051,36);
   band(leg,-.52,.244,.251,.022,pink,.07);
   for(let row=0;row<3;row++)for(let i=0;i<6;i++){
    const a=PI*(i/3+row/6);
    heart(leg,.251*sin(a),-.104-.157*row,(.274-.009*row)*cos(a),.067,a)
   }
   loft(shin,[[-.713,.11],[-.579,.102],[-.433,.116],[-.255,.153],[-.094,.139],[.029,.155],[.096,.125]],skin,.071);
   loft(shin,[[-.783,.132],[-.56,.124],[-.37,.142],[-.229,.171],[-.184,.157]],'#f7f5f0',.067);
   for(const [y,h,r,k] of [[-.19,.067,.168,cream],[-.247,.026,.172,pink],[-.305,.026,.165,pink]])band(shin,y,r,r,h,k,.061);
   ball(foot,0,-.037,.071,.149,.153,.245,cream,.064);
   loft(foot,[[-.276,.221,.378,0,.135],[-.247,.239,.41,0,.132],[-.169,.248,.42,0,.13],[-.146,.233,.409,0,.126]],'#da557e',.11);
   band(foot,-.195,.251,.426,.025,'#ffc4d8',.074,0,.13);
   ball(foot,0,-.099,.238,.259,.166,.337,pink,.055,26);
   ball(foot,0,-.017,.34,.228,.208,.214,'#ffacc8',.08,24);
   for(let i of [-1,1]){
    ball(foot,.108*i,.181,.311,.078,.164,.063,pink,.05,18,-.324*i);
    ball(foot,.108*i,.195,.346,.044,.119,.047,'#ffe4cd',.06,16,-.324*i);
    ball(foot,.081*i,.01,.534,.019,.025,.02,'#422135',.05,12);
    ball(foot,.03*i,-.058,.539,.044,.038,.024,cream,.05,12)
   }
   ball(foot,0,-.037,.571,.021,.015,.013,'#934258',.05,10);
   continue
  }
  loft(leg,[[-.864,.102],[-.8,.155],[-.68,.169],[-.561,.184],[-.453,.185,.21],[-.24,.207,.233],[-.06,.208,.218],[.103,.151]],leather,.056);
  loft(shin,[[-.71,.136],[-.563,.142],[-.49,.159],[-.433,.149],[-.285,.183],[-.17,.178],[-.052,.153],[.05,.155],[.121,.064]],'#1b202d',.071);
  block(leg,.167*d,-.429,-.011,.086,.328,.277,coal);block(leg,.185*d,-.332,-.006,.091,.087,.288,'#303745');
  block(leg,.233*d,-.349,.075,.012,.055,.034,gold);
  ball(shin,0,-.008,.108,.132,.16,.069,coal,.136);
  for(let i=0;i<3;i++)band(shin,-.434-i*.053,.161,.163,.025,leather,.127);
  // Высокие ботинки с толстой рифлёной подошвой.
  loft(foot,[[-.235,.181,.343,0,.105],[-.162,.19,.351,0,.101],[-.079,.184,.333,0,.09],[-.044,.173,.286,0,.066],[.045,.159,.178],[.208,.163,.171],[.239,.145,.164]],'#171b25',.18);
  loft(foot,[[-.263,.164,.324,0,.11],[-.24,.196,.368,0,.11],[-.166,.198,.372,0,.11],[-.151,.185,.36,0,.106]],black,.1);
  band(foot,-.17,.199,.373,.017,iron,.14,0,.11);
  for(let i=0;i<6;i++)block(foot,0,-.26,-.168+.109*i,.282,.052,.075,black,.073);
  for(let i=0;i<2;i++)band(foot,.135+i*.078,.176,.193,.055,leather);
  block(foot,.125*d,.132,.111,.081,.052,.086,steel);
  for(let i=0;i<5;i++){
   const y=.109-i*.042,z=.174+.042*i;
   tube(foot,[[-.102,y,z-.029],[0,y-.015,z+.016],[.102,y+.012,z-.029]],.012,iron,.18)
  }
 }
 for(const b of bones){b.v=new Float32Array(b.v);b.ix=new Uint16Array(b.ix)}
 return {j,bones}
}
function microPose(rig,t,spin,act,q,glide,reduced,transform){
 const {j,bones}=rig,{root,pelvis,body,head,coat}=j;
 for(const b of bones){b.rx=b.ry=b.rz=b.twist=0;b.scale=1;b.hide=false}
 const still=reduced?0:1,breath=sin(t*1.9)*still,u=sin(PI*clamp(q))**2;
 const check=act==='adjust'||act==='warm'?u:0,nod=act==='wave'||act==='snack'?u:0,run=act==='skate',stride=sin(glide*PI*2);
 root.ry=spin;root.rx=.031;root.x=root.y=root.z=0;
 body.ry=-.035+.035*sin(1.46*t)*still;body.rx=.012*breath;body.y=.03+.008*breath;
 head.rx=.028+.027*breath+.21*nod+.293*check;head.ry=-.048+.126*sin(.98*t)*still+.29*check;
 head.rz=-.029-.065*nod;coat.rx=.041+.022*breath;coat.ry=-.024*breath;
 j.watch.ry=.425;
 for(const d of [-1,1]){
  const A=j['arm'+d],B=j['fore'+d],H=j['hand'+d],L=j['leg'+d],K=j['shin'+d],F=j['foot'+d];
  A.rz=d*(.237+.014*breath);A.rx=.011+d*.063;B.rx=-.251+.032*breath;B.rz=-.161*d;H.ry=-.264*d;
  L.rz=d*.161;K.rz=-d*.038;L.rx=-.081-.052*d;K.rx=.119;F.ry=.246*d;F.rx=-L.rx-K.rx-.03;F.rz=-L.rz-K.rz;
  if(d===1){A.rx-=.723*check;A.rz+=.04*check;B.rx-=.96*check;B.rz-=1.09*check;B.twist=.45*check}
  if(d===-1){A.rz-=.12*nod;A.rx-=.19*nod;B.rx-=.46*nod;B.rz+=.73*nod}
  if(act==='sleep'){head.rx+=.13*u;A.rx-=.45*u;B.rx-=.93*u;B.rz-=d*.71*u}
  if(act==='win'||act?.startsWith?.('score')){A.rx-=.47*u;B.rx-=1.12*u;B.rz-=d*1.24*u;head.rx-=.106*u}
  if(run){const f=stride*d;A.rx=.21+f*1.09;B.rx=-.79+.43*f;L.rx=-.43+.58*f;K.rx=.62-.42*f;F.rx=-L.rx-K.rx-.03;F.rz=-L.rz-K.rz;body.rx=.38;head.rx=-.32;coat.rx=.59}
 }
 if(j.kid){head.scale=1.44;head.y=1.96}
 if(j.home){
  coat.hide=true;
  const blink=still&&(t%3.87<.118||t%10.76>10.643);
  for(const d of [-1,1]){
   const e=j['eye'+d],i=j['iris'+d],shut=j['shut'+d],b=j['brow'+d];
   b.ry=e.ry=shut.ry=.339*d;b.y=.018+.009*breath;
   e.hide=i.hide=!!blink;shut.hide=!blink;
   i.x=-d*.007+.008*sin(t*1.37)*still;
   i.y=.002+.003*breath;
   if(act?.happy){e.hide=i.hide=true;shut.hide=false}
   if(act?.surprise){
    e.hide=i.hide=false;shut.hide=true;
    b.y+=.018*act.surprise;e.scale+=.067*act.surprise;i.scale-=.08*act.surprise
   }
  }
 }
 if(typeof act==='object')act.pose?.(j,t);
 for(const b of bones)transform(b)
}

return {easeML,gate,microKit,microPose};})();
__m['figure.js']=(()=>{
const {microKit,microPose}=__m['micro.js'];
const {snowHead,snowPaw,greeting,poseMao}=__m['mao.js'];
const {SKIN,HAIR,SUITS}=__m['skater.js'];
// Модель из колец и объёмных сечений. Координаты в системе суставов, Y вверх, лицо к +Z.
const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos,cl=x=>Math.min(1,Math.max(0,x));
const rgb=c=>typeof c==='string'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255):c;
const tint=(c,k)=>rgb(c).map(n=>cl(n*k));
const unit=a=>{const d=Math.hypot(...a)||1;return a.map(x=>x/d)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));
function transform(b){
 const {rx:x,ry:y,rz:z}=b,A=cos(x),B=sin(x),C=cos(y),D=sin(y),E=cos(z),F=sin(z);
 const m=[C*E+D*B*F,A*F,-D*E+C*B*F,0,-C*F+D*B*E,A*E,D*F+C*B*E,0,D*A,-B,C*A,0,b.x,b.y,b.z,1];
 if(b.twist){
  const u=cos(b.twist),v=sin(b.twist);
  for(let i=0;i<3;i++){const a=m[i],c=m[i+8];m[i]=a*u-c*v;m[i+8]=a*v+c*u}
 }
 if(b.scale&&b.scale!==1)for(let i=0;i<12;i++)m[i]*=b.scale;
 const t=b.world;
 if(!b.up){t.set(m);return}
 const p=b.up.world;
 for(let j=0;j<16;j+=4)for(let i=0;i<3;i++)t[j+i]=p[i]*m[j]+p[i+4]*m[j+1]+p[i+8]*m[j+2]+p[i+12]*m[j+3];
 t[15]=1
}
function rig(a,mini=false,winter=false){
 const bones=[],j={};
 function node(k,up,x=0,y=0,z=0){
  const n={up,x,y,z,rx:0,ry:0,rz:0,v:[],ix:[],world:new Float32Array(16)};
  j[k]=n;bones.push(n);return n
 }
 function mesh(b,rows,cols,fn,c,shine){
  let base=b.v.length/10;
  for(let i=0;i<=rows;i++)for(let k=0;k<cols;k++){
   const [q,n]=fn(i,k*TAU/cols),col=rgb(typeof c==='function'?c(i,k*TAU/cols):c);
   b.v.push(...q,...n,...col,shine);
   if(i){const v=base+cols*i+k,w=base+cols*i+(k+1)%cols;b.ix.push(v-cols,v,w,w,w-cols,v-cols)}
  }
 }
 // Сечение [высота, радиус X, радиус Z, центр X, центр Z].
 function loft(b,sections,c,shine=.1,cols=24){
   const f=(i,t)=>{const [y,x,z=x,cx=0,cz=0]=sections[i];return [cx+x*sin(t),y,cz+z*cos(t)]};
   mesh(b,sections.length-1,mini?Math.min(12,cols):cols,(i,t)=>{
    const p=f(i,t),up=sub(f(Math.min(i+1,sections.length-1),t),f(Math.max(0,i-1),t));
    return [p,unit(cross([sections[i][1]*cos(t),0,-(sections[i][2]??sections[i][1])*sin(t)],up))]
   },c,shine)
 }
 function ball(b,x,y,z,sx,sy,sz,c,shine=.12,detail=16,tilt=0,yaw=0){
  const k=sin(tilt),h=cos(tilt),d=sin(yaw),e=cos(yaw);
  const rot=(a,b,c)=>[e*(a*h-b*k)+d*c,a*k+b*h,-d*(a*h-b*k)+e*c];
  const n=mini?8:detail,m=Math.ceil(n*.65);
  mesh(b,m,n,(i,t)=>{
   const p=(i/m-.5)*PI,u=sin(t)*cos(p),v=sin(p),w=cos(t)*cos(p),r=rot(sx*u,sy*v,sz*w);
   return [[x+r[0],y+r[1],z+r[2]],unit(rot(u/sx,v/sy,w/sz))]
  },c,shine)
 }
 function tube(b,P,w,col,shine=.16,N=8){
  const pts=P.map(p=>p.slice(0,3)),dirs=pts.map((p,i)=>unit(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(0,i-1)])));
  let last=Math.abs(dirs[0][2])>.94?[1,0,0]:[0,0,1];
  const frames=dirs.map(d=>{const l=unit(cross(d,last)),r=unit(cross(l,d));last=r;return [l,r]});
  mesh(b,P.length-1,mini?5:N,(i,t)=>{
   const [l,r]=frames[i],rad=P[i][3]??w,normal=l.map((v,j)=>sin(t)*v+cos(t)*r[j]);
   return [pts[i].map((v,j)=>v+normal[j]*rad),normal]
  },col,shine)
 }
 function arc(b,p,q,r,w,c,shine=.16,tip=1){
  const pts=[];for(let i=0;i<=10;i++){let f=i/10;pts.push([...mix(mix(p,q,f),mix(q,r,f),f),w*(tip+(1-tip)*sin(PI*f))])}tube(b,pts,w,c,shine)
 }
 function band(b,y,r,depth,h,c,s=.28,x=0,z=0){loft(b,[[y-h/2,r,depth,x,z],[y+h/2,r,depth,x,z]],c,s)}
 function letters(b,x,y,z,size,c){
   const paths=[[[.8,1],[.23,1],[.03,.8],[.03,.18],[.2,0],[.8,0]],[[1,0],[1,1]],[[1.7,1],[1,.48],[1.73,0]],[[1.85,1],[2.67,1]],[[2.26,1],[2.26,0]],[[3.48,1],[2.99,1],[2.86,.84],[2.86,.16],[3,0],[3.52,0],[3.68,.17],[3.68,.84],[3.5,1],[3.4,1]]];
   for(const p of paths)tube(b,p.map(([u,v])=>[x+size*(u-1.94+.2*v),y+size*(v-.5),z-.008*(u-1.8)**2]),.095*size,c,.12,7)
 }
 if(a.ml)return microKit(a,{j,bones,node,ball,loft,tube,arc,band,unit,cross,sub,rgb,tint,mix,mini});
 const skin=SKIN[a.skin],hair=HAIR[a.hair],g=a.gear,mao=!!a.mao,sex=mao?0:a.sex,edge='#101a32',dark='#0c1527',white='#fffbfa',steel='#9aa9c3',gold='#ffb837';
 const [,base,main,trim,accent]=SUITS[g.suit],boot=SUITS[g.boot],blade=SUITS[g.blade],hat=SUITS[g.hat],mitt=SUITS[g.glove],glass=SUITS[g.glass];
 const root=node('root',null),pelvis=node('pelvis',root,0,1.52,0),body=node('body',pelvis,0,.03,0);
 j.female=sex===1;j.winter=winter;j.plainFace=sex&&!g.glass&&!g.hat;
 ball(pelvis,0,.02,0,sex?.424:.404,.239,.277,base,.2,24);
 if(sex){
   // Посадка женского гоночного комбинезона. Грудной объём плавно переходит в талию.
   loft(body,[[-.12,.362,.252],[-.04,.416,.286],[.05,.42,.285],[.15,.382,.26],[.26,.32,.227],[.36,.301,.214],[.45,.306,.23],[.58,.351,.246],[.76,.39,.258],[.895,.393,.235],[.97,.29,.19],[1.02,.16,.148]],base,.18,36);
   loft(body,[[.383,.304,.223],[.452,.314,.241,0,.008],[.517,.329,.263,0,.022],[.58,.369,.305,0,.048],[.64,.398,.327,0,.061],[.705,.412,.326,0,.062],[.772,.415,.303,0,.046],[.86,.403,.266,0,.023],[.934,.351,.228,0,.012],[1.02,.16,.16]],main,.15,40);
 }else{
 loft(body,[[-.09,.37,.254],[.1,.397,.266],[.27,sex?.327:.348,.24],[.52,.357,.251],[.74,sex?.41:.434,.281],[.86,.423,.244],[.97,.31,.2],[1.02,.16,.152]],base,.18,32);
 loft(body,[[.38,.349,.251],[.53,.363,.26],[.735,sex?.418:.44,.29],[.86,.433,.255],[.96,.32,.215],[1.02,.164,.16]],main,.15,36);
 }
 // Боковые вставки и окантовка спортивного комбинезона.
 for(const side of [-1,1]){
   const pat=(i,t)=>sex?[[.116,.409,.281],[.212,.357,.248],[.34,.31,.225],[.45,.322,.251,.008],[.525,.342,.274,.026],[.598,.385,.326,.052],[.69,.418,.334,.062],[.765,.424,.315,.048],[.864,.415,.277,.024]][i]:[[.12,.398,.268],[.28,.346,.247],[.53,.37,.263],[.72,sex?.423:.445,.297],[.87,.437,.26]][i];
   const cut=(i,t,v)=>{const [y,x,z,cz=0]=pat(i),u=side*(.36+i*(sex?.084:.153))+side*v;
     return [[x*sin(u),y,cz+z*cos(u)],unit([sin(u),0,cos(u)])]};
   // Ленты по скруглённой поверхности.
   for(let h=0;h<(g.suit>1?3:2);h++){
    let offset=[.03,.199,.32][h],width=[.094,.033,.02][h];
    for(let i=0;i<(sex?8:4);i++){const o=body.v.length/10;
     for(const [jj,sign]of [[i,-1],[i,1],[i+1,1],[i+1,-1]]){
       const [p,n]=cut(jj,0,offset+width*sign);body.v.push(...p,...n,...rgb([trim,accent,trim][h]),.3)
     }
     body.ix.push(o,o+1,o+2,o+2,o+3,o)
    }
   }
 }
 band(body,.13,sex?.409:.399,sex?.28:.269,.043,main,.2);
 ball(body,0,1.05,0,.16,.21,.156,mao?white:skin);band(body,1,.216,.204,.17,base);band(body,1.05,.22,.21,.033,trim);
 tube(body,sex?[[0,.14,.278],[0,.26,.23],[0,.356,.216],[0,.45,.251],[0,.517,.29],[0,.58,.358],[0,.64,.393],[0,.705,.395],[0,.772,.355],[0,.86,.297],[0,.95,.243],[0,1.05,.214]]:[[0,.15,.273],[0,.4,.261],[0,.55,.27],[0,.739,.297],[0,.869,.262],[0,1.06,.214]],.012,dark);
 ball(body,0,.946,.244,.017,.041,.013,steel,.6);
 if(!mini)letters(body,0,.666,sex?.397:.306,sex?.103:.116,white);
 if(g.suit>=3)for(let i=-1;i<2;i++)ball(body,.06*i,.535,sex?.316:.264,.017,.019,.01,gold,.75,10);
 // Голова с отдельной осью наклона.
 const head=node('head',body,0,1.655,.014);
 if(mao){
   j.unshaded=!g.glass&&!g.hat;
   snowHead({node,mesh,ball,loft,tube,arc,band,head,pelvis,body,mix,unit,rgb,tint,mini,g,hat,glass,letters,winter})
 }else{
 loft(head,sex?[[-.593,.028,.034,0,.083],[-.57,.156,.154,0,.089],[-.511,.297,.301,0,.091],[-.392,.46,.441,0,.068],[-.252,.6,.558,0,.038],[-.04,.664,.623],[.197,.665,.61],[.424,.563,.488],[.577,.35,.321],[.65,.01,.01]]:[[-.606,.038,.045,0,.078],[-.585,.195,.179,0,.082],[-.532,.346,.316,0,.076],[-.421,.514,.454,0,.058],[-.258,.633,.565,0,.028],[-.043,.681,.624],[.197,.672,.605],[.424,.563,.488],[.577,.35,.321],[.65,.01,.01]],skin,.1,44);
 ball(head,0,-.224,.598,sex?.044:.055,sex?.031:.036,sex?.035:.042,tint(skin,.96),.09);
 for(const side of [-1,1]){
  const X=side*.265;
  ball(head,.666*side,-.13,-.018,.106,.145,.096,skin,.08);
  if(!mini)ball(head,.702*side,-.133,.054,.039,.079,.031,tint(skin,.86),.05);
  ball(head,(sex?.4:.415)*side,-.242,sex?.463:.46,sex?.113:.095,sex?.048:.037,.017,mix(rgb(skin),rgb('#ec6370'),.43),.06,16,side*.08,side*.67);
  const eye=node('eye'+side,head,X,-.081,.563);
  ball(eye,0,0,0,.15,.168,.044,'#452535',.04,24,0,.36*side);
  ball(eye,0,-.009,.008,.15,.16,.043,white,.25,24,0,.36*side);
  const off=-side*.013;
  ball(eye,off,-.006,.034,.109,.143,.037,'#12253a',.26,24,0,.36*side);
  ball(eye,off,-.036,.045,.099,.111,.032,a.hair===3?'#3b83ac':sex?'#31888b':'#956339',.24,24,0,.36*side);
  ball(eye,off,-.001,.059,.079,.109,.026,'#151326',.1,24,0,.36*side);
  ball(eye,off-.039,.062,.088,.034,.038,.018,white,.1,16);
  ball(eye,off+.044,-.051,.078,.014,.017,.016,white,.1,12);
  if(sex&&!mini){
    arc(eye,[-side*.122,.093,.058],[-side*.006,.244,.045],[side*.14,.072,-.021],.019,'#301a2e',.05,.35);
    for(let k=0;k<3;k++)arc(eye,[side*(.093+.017*k),.124-.032*k,.002],[side*(.157+.017*k),.135-.034*k,-.019],[side*(.166+.024*k),.189-.038*k,-.034],.0145,'#30182a',.06,.08);
    for(let k=0;k<3;k++)ball(head,side*(.343+.047*k),-.229+.013*(k%2),.523-.034*k,.009,.009,.012,tint(skin,.69),.04,8);
  }
  const shut=node('blink'+side,head,X,-.08,.564);
  arc(shut,[-.132,-.016,side*.055],[0,.075,.026],[.132,-.016,-side*.055],.016,'#3b2231',.04,.5);
  if(sex)arc(head,[side*.117,.135,.617],[side*.273,.238,.58],[side*.441,.132,.468],.023,tint(hair,.58),.08,.22);
  else arc(head,[side*.127,.139,.607],[side*.238,.21,.583],[side*.4,.146,.489],sex?.022:.03,tint(hair,.66),.09,.26);
 }
 const smile=node('smile',head,0,-.34,.565);
 if(sex){
   arc(smile,[-.115,.019,-.021],[0,-.078,-.027],[.115,.019,-.021],.028,'#c6475e',.08,.08);
   arc(smile,[-.105,.016,-.009],[0,-.048,.002],[.105,.016,-.009],.011,'#7c293e',.08,.17)
 }else arc(smile,[-.122,.017,-.005],[0,-.085,.024],[.122,.017,-.005],.014,'#6c2a2a',.04,.47);
 const laugh=node('laugh',head,0,-.347,.567);
 ball(laugh,0,0,0,.129,.072,.018,'#5b222c',.06,24);
 ball(laugh,0,-.036,.01,.077,.034,.013,'#ef7886',.08,20);
 ball(laugh,0,.031,.013,.105,.023,.014,white,.25);
 // Волосы и хвост расположены сзади, чёлка набрана из сужающихся прядей.
 ball(head,0,.101,-.201,.73,.664,.61,hair,.19,32);
 for(const side of [-1,1]){
  ball(head,side*.611,.172,.12,.105,.288,.208,hair,.17,20,side*.06);
 }
 if(sex){
   for(const side of [-1,1]){
     arc(head,[side*.554,.382,.21],[side*.788,-.108,.239],[side*.517,-.513,.294],.099,hair,.21,.03);
     arc(head,[side*.619,.214,.232],[side*.736,-.19,.233],[side*.539,-.44,.303],.024,tint(hair,1.12),.24,.03);
   }
   ball(head,.288,.448,-.692,.207,.19,.177,main,.45,20);
   const pony=node('tail',head,.32,.45,-.765);
   loft(pony,[[-1.412,.005,.005,.374,-.219],[-1.298,.122,.114,.31,-.224],[-1.147,.193,.181,.303,-.19],[-.996,.241,.212,.342,-.156],[-.79,.253,.24,.397,-.132],[-.65,.258,.25,.411,-.125],[-.492,.27,.25,.408,-.123],[-.337,.263,.243,.352,-.15],[-.241,.258,.237,.28,-.145],[-.132,.232,.235,.193,-.127],[.046,.185,.217,0,-.078],[.084,.07,.07,0,-.046]],hair,.23)
 }
 if(sex&&!g.hat&&!winter){
   ball(head,0,.33,-.085,.704,.42,.558,hair,.18,30);
   for(const side of [-1,1])for(let i=0;i<4;i++){
     const x=side*.16-.161,v=.058*i;
     const p=[x,.65,.13],q=[side*.49,.485+v,.739-v],r=[side*(.547+.03*i),.037+.016*i,.341-.04*i];
     const strand=[];for(let j=0;j<=16;j++){const f=j/16;strand.push([...mix(mix(p,q,f),mix(q,r,f),f),.015+.137*(1-f)+.095*sin(f*PI)])}
     tube(head,strand,0,tint(hair,.94+.061*cos(i*7)),.22,16)
   }
 }else if(!g.hat&&!winter){
  for(let k=0;k<7;k++){
    const t=k/6;
    const p=[.47-.95*t,.56,.14],q=[.55-1.15*t+.096,.82-.26*t,.563-.13*t],r=[.72-1.217*t,.085+.136*Math.sin(PI*t)+.06*cos(12*t),.304+.264*Math.sin(PI*t)];
    const strand=[];for(let i=0;i<=12;i++){const f=i/12;strand.push([...mix(mix(p,q,f),mix(q,r,f),f),.012+.164*(1-f)+.077*sin(f*PI)])}
    tube(head,strand,0,tint(hair,.94+.08*cos(k*8)),.23,16);
  }
  if(!sex)arc(head,[0,.58,.21],[-.24,.823,.21],[-.51,.817,.149],.127,hair,.17,.1);
 }else if(!winter){
   loft(head,[[.18,.762,.752,0,-.042],[.307,.782,.776,0,-.05],[.489,.712,.698,0,-.046],[.651,.582,.555,0,-.04],[.774,.353,.36,0,-.036],[.83,.012,.014]],hat[2],.54,36);
   band(head,.202,.77,.768,.062,hat[1],.35,0,-.04);
   for(const side of [-1,1]){
    ball(head,side*.684,.096,-.113,.09,.211,.28,hat[1],.38,20);
    arc(head,[.36*side,.384,.62],[.66*side,.591,.304],[.69*side,.228,-.409],.049,hat[3],.53);
    for(let k=0;k<2;k++)ball(head,side*(.136+k*.213),.752-k*.068,-.021,.062,.074,.318,edge,.15,18,side*.39)
   }
   if(!mini)letters(head,0,.55,.663,.102,white)
 }
 // Очки для скоростного бега. Стёкла приподняты, чтобы была видна мимика.
 const glasses=node('glasses',head,0,.288,g.hat?.082:0);
 for(const side of [-1,1]){
   const x=side*.291;
   arc(glasses,[x,.012,.56],[side*.724,0,.555],[side*.735,-.045,-.076],.037,glass[2],.48);
   ball(glasses,x,-.002,.538,.332,.14,.075,glass[1],.45,24,.15*side,.42*side);
   ball(glasses,x,.003,.553,.324,.132,.075,glass[3],.46,24,.15*side,.42*side);
   ball(glasses,x,.006,.57,.301,.109,.082,g.glass?glass[4]:'#24559d',.87,24,.15*side,.42*side);
   if(!mini)arc(glasses,[.11*side,.049,.714],[.27*side,.102,.652],[.44*side,.095,.54],.014,white,.6,.3);
 }
 ball(glasses,0,.015,.681,.076,.039,.038,glass[2],.42);
 }

 for(const side of [-1,1]){
  const arm=node('arm'+side,body,side*(sex?.359:.394),.824,.01);
  loft(arm,[[-.55,.127,.13],[-.424,.138,.141],[-.204,.162,.157],[-.046,.164,.174],[.053,.14,.143],[.125,.075,.09],[.146,.008,.01]],main,.21);
  band(arm,-.264,.162,.16,.133,base);band(arm,-.197,.168,.161,.032,trim);band(arm,-.313,.156,.155,.018,accent);
  const fore=node('fore'+side,arm,0,-.493,0);
  loft(fore,[[-.456,.104,.115],[-.38,.114,.122],[-.184,.143,.152],[-.046,.14,.135],[.015,.128,.139],[.098,.041,.045]],base,.19);
  band(fore,-.289,.132,.149,.055,main);band(fore,-.365,.128,.137,.025,trim);
  const hand=node('hand'+side,fore,0,-.429,0);
  if(mao)snowPaw({ball,loft,band,hand,fore,mitt,mini,side});
  else{
  ball(hand,0,-.099,0,.137,.166,.152,mitt[1],.21,18);
  ball(hand,.076*side,-.083,0,.073,.11,.14,mitt[2],.24);
  ball(hand,-.081*side,-.064,.098,.065,.09,.075,mitt[1],.18);
  if(!mini)for(let k=0;k<3;k++)ball(hand,.009,-.187,.076-.072*k,.102,.083,.061,mitt[1],.17,10);
  band(hand,.012,.124,.135,.055,mitt[2]);band(hand,.031,.125,.139,.018,mitt[3]);
  }
  const leg=node('leg'+side,pelvis,.198*side,-.012,0);
  loft(leg,[[-.643,.118,.128],[-.553,.145,.154],[-.319,.18,.191],[-.195,.199,.208],[.015,.2,.208],[.102,.139,.123]],base,.24);
  // Контрастные лампасы вдоль бедра.
  arc(leg,[.197*side,0,.009],[.199*side,-.245,.04],[side*.144,-.514,.037],.037,main,.25,.58);
  band(leg,-.433,.175,.185,.049,main);band(leg,-.489,.164,.17,.029,trim);
  const shin=node('shin'+side,leg,0,-.557,0);
  ball(shin,0,.001,0,.147,.147,.159,base,.2);
  loft(shin,[[-.655,.091,.106],[-.498,.113,.132,0,-.016],[-.303,.143,.159,0,-.034],[-.179,.149,.165,0,-.021],[0,.139,.15]],base,.26);
  band(shin,-.297,.15,.167,.086,main,.31,0,-.027);band(shin,-.355,.147,.164,.019,accent,.37,0,-.025);
  const foot=node('foot'+side,shin,0,-.602,0);
  loft(foot,[[-.183,.121,.254,0,.085],[-.148,.137,.291,0,.118],[-.063,.139,.288,0,.12],[-.012,.133,.237,0,.076],[.051,.131,.148,0,-.008],[.084,.12,.143,0,-.008]],boot[1],.52);
  band(foot,.052,.134,.161,.052,boot[2],.37);
  arc(foot,[.131*side,-.068,-.041],[.16*side,-.14,.167],[.088*side,-.118,.33],.026,boot[2],.63);
  if(!mini)for(let k=0;k<4;k++){
   let z=.143+k*.041,y=.035-k*.026;
   arc(foot,[-.096,y-.02,z],[0,y+.045,z],[.096,y-.02,z],.009,boot[3],.22)
  }
  band(foot,-.165,.133,.286,.034,boot[2],.38,0,.117);
  for(const z of [-.102,.287])tube(foot,[[0,-.269,z,.032],[0,-.187,z,.059]],.032,g.blade>1?blade[4]:steel,.68,10);
  tube(foot,[[0,-.287,-.345,.01],[0,-.274,-.311],[0,-.269,.454],[0,-.256,.502,.006]],.026,g.blade?blade[2]:steel,.72);
  for(let k=0;k<2;k++)tube(foot,[[0,-.302+k*.013,-.349,.003],[0,-.312+k*.013,-.307],[0,-.313+k*.013,.463],[0,-.3+k*.013,.514,.006]],.01,k?'#7a8dac':'#f2fcff',.82)
 }
 if(winter)holidayKit({head,body,j,mao,sex,mini,ball,loft,tube,arc,band,node,main,trim});
 const apple=node('apple',j.hand1,0,-.14,.123);
 ball(apple,0,0,0,.154,.139,.145,'#f3293e',.4,22);
 tube(apple,[[0,.087,0],[.024,.185,0]],.015,'#583720');
 ball(apple,.063,.17,0,.07,.029,.037,'#91df49',.31,14,.34);
 const cup=node('cup',j.hand1,0,-.153,.086);
 loft(cup,[[.02,.022],[.044,.129],[.075,.116],[.088,.028],[.21,.04],[.254,.099],[.307,.147],[.433,.182],[.471,.164]],gold,.84);
 band(cup,.46,.184,.184,.047,'#ffe899',.7);
 for(let d of [-1,1])arc(cup,[.146*d,.439,0],[.368*d,.437,.01],[.101*d,.273,0],.024,gold,.75);
 for(const b of bones){b.v=new Float32Array(b.v);b.ix=new Uint16Array(b.ix)}
 return {j,bones}
}
// Праздничные детали прикреплены к тем же суставам. Экипировка игрока не меняется.
function holidayKit({head,body,j,mao,sex,mini,ball,loft,tube,arc,band,node,main,trim}){
 const red='#e01739',dark='#a11032',gold='#ffd76a',white='#fffaee',ice='#f8fdff';
 const brim=mao?.422:.314,rx=mao?.644:.781,rz=mao?.603:.739;
 loft(head,[[brim-.042,rx*.93,rz*.96,0,-.052],[brim+.112,rx*.994,rz*1.013,0,-.052],
 [brim+.282,rx*.889,rz*.889,.006,-.079],[brim+.44,rx*.702,rz*.71,.075,-.087],[brim+.546,rx*.46,rz*.529,.189,-.062],[brim+.579,.19,.218,.323,-.019],[brim+.595,.088,.096,.425,.033],[brim+.604,.003,.003,.458,.026]],red,.09,36);
 // Боковой загиб не закрывает уши ирбиса.
 arc(head,[.226,brim+.456,.047],[.485,brim+.616,.114],mao?[.381,brim+.334,.457]:[.697,brim+.274,.307],.148,red,.08,.51);
 const pom=node('pom',head,mao?.384:.685,brim+(mao?.298:.283),mao?.46:.306);
 ball(pom,0,0,0,.164,.174,.165,white,.05,20);
 loft(head,[[brim-.115,rx*.953,rz*.95,0,-.032],[brim-.09,rx*1.031,rz*1.043,0,-.035],[brim,rx*1.054,rz*1.061,0,-.04],[brim+.089,rx*1.021,rz*1.032,0,-.047],[brim+.114,rx*.976,rz*.989,0,-.047]],white,.06,40);
 if(!mini){
   for(let i=0;i<11;i++){const f=TAU*i/11;ball(pom,.119*sin(f),.113*cos(f),.04*sin(3*f),.059,.063,.078,ice,.07,10)}
   for(let i=0;i<36;i++){const f=TAU*i/36;ball(head,rx*1.013*sin(f),brim,rz*1.021*cos(f)-.04,.068,.107,.068,white,.05,10)}
   for(let i=-6;i<=6;i++){
     const t=i*.26,x=rx*.972*sin(t),z=rz*.976*cos(t)-.056;
     ball(head,x,brim+.191,z,.031,.048,.03,i%2?gold:white,.09,10,.46)
   }
 }
 // Мягкий шарф вокруг шеи, хвост над левым плечом, маленькая золотая звезда.
 loft(body,[[.86,.243,.235,0,.055],[.893,.32,.294,0,.068],[.962,.331,.321,0,.05],[1.046,.316,.311,0,.024],[1.105,.223,.223]],dark,.065,32);
 loft(body,[[.91,.307,.308,0,.063],[.955,.332,.331,0,.051],[1.022,.342,.333,0,.053],[1.068,.3,.321,0,.043],[1.101,.26,.278,0,.043]],red,.08,34);
 band(body,.961,.336,.335,.021,white,.14,0,.052);
 ball(body,-.249,.916,.196,.116,.106,.124,red,.12);
 const tail=node('scarf',body,-.231,.948,.18);
 loft(tail,[[-.55,.091,.032,-.147,.025],[-.46,.096,.037,-.141,.053],[-.313,.092,.043,-.119,.092],[-.153,.086,.049,-.083,.112],[0,.081,.065,0,.061]],red,.07);
 for(let i=0;i<2;i++)band(tail,-.493+i*.052,.1,.049,.03,white,.06,-.142,.044+i*.016);
 if(!mini){
   for(let k=0;k<6;k++)tube(tail,[[-.228+.032*k,-.54,.034],[-.23+.033*k,-.602,.023]],.012,white);
   for(let k=0;k<3;k++){
     let x=cos(k*PI/3)*.06,y=sin(k*PI/3)*.06;
     tube(body,[[-.249+x,.91+y,.329],[-.249-x,.91-y,.329]],.011,gold)
   }
 }
 for(const side of [-1,1]){
   band(j['fore'+side],-.224,.147,.162,.065,red);
   band(j['fore'+side],-.192,.151,.166,.026,white);
   band(j['leg'+side],-.372,.186,.193,.032,white)
 }
}
function animate(rig,t,spin,act='',q=0,glide=0,reduced=false){
 if(rig.j.micro)return microPose(rig,t,spin,act,q,glide,reduced,transform);
 const {j,bones}=rig,{root,head,body,pelvis}=j,sk=act==='skate',u=sin(PI*cl(q))**.65,wave=act==='wave'?u:0,sleep=act==='sleep'?u:0,walk=act==='warm'?u:0,apple=act==='snack'?u:0,clean=act==='polish'?u:0,win=act==='win'?u:0,adjust=act==='adjust'?u:0,cheer=Math.max(wave,win,apple,walk),stride=sk?sin(glide*TAU):0;
 for(const b of bones){b.rx=b.ry=b.rz=0;b.hide=false;b.scale=1;b.twist=0}
 root.x=0;root.z=0;
 if(j.female)root.scale=.929;
 if(j.pom){j.pom.rz=.27*sin(t*3);j.scarf.rz=-.055+.065*sin(t*3.1)+.14*walk;j.scarf.rx=.021+.108*sin(t*2.35)}

 root.ry=spin;root.rx=.04;root.y=.014+.01*sin(t*2.7)+.09*walk*Math.abs(sin(q*16))+.13*cheer*Math.abs(sin(q*8))-(sk?.27:0);
 pelvis.rz=sk?.086*stride:.027*sin(t*1.6)+.072*walk*sin(q*16);
 body.ry=sk?-.23*stride:.045*sin(1.7*t)-.21*apple+.21*walk*sin(q*16);
 body.rx=sk?.94:.032+.023*sin(t*2.7)+.165*sleep+.204*clean;
 head.rx=sk?-.75:-.102+.047*sin(t*1.9)+.198*sleep-.17*wave*sin(q*18)+.243*apple+.11*clean;
 head.ry=sk?.169*stride:-.07+.106*sin(t*1.2)+.32*adjust-.19*apple;
 head.rz=.026*sin(t*2.1)-.113*wave+.218*sleep-.06*walk;
 if(j.tail){j.tail.rz=.15*sin(t*2.2)+.24*walk*sin(q*16);j.tail.rx=.135+.08*sin(t*3.1)}
 j.glasses.y=.288-.318*adjust;
 j.apple.hide=apple<.05;j.cup.hide=win<.05;
 j.cup.rx=3.1*win;j.cup.rz=.56*win;
 j.laugh.hide=cheer<.36;j.smile.hide=!j.laugh.hide;
 const blink=act==='paw'&&j.snowTail?(!reduced&&((q>.313&&q<.332)||(q>.69&&q<.712))):sleep>.38||t%4.36<.136||(wave>.5&&q<.46)||apple>.92;
 for(const side of [-1,1]){
   const A=j['arm'+side],B=j['fore'+side],H=j['hand'+side],L=j['leg'+side],K=j['shin'+side],F=j['foot'+side],r=side===1,cycle=sin(q*16)*side;
   j['eye'+side].hide=blink;j['blink'+side].hide=!blink;
   A.rz=side*(.268+.035*sin(2*t+side)+.99*walk+(r?1.55*wave:1.75*win)+.43*sleep);
   A.rx=.012+walk*cycle*.6-.78*sleep;B.rx=-.239+.033*cos(2*t+side)-.53*walk-.84*sleep;
   B.rz=side*(-.111-.8*sleep+(r?wave*(.98+.43*sin(q*23)):win*.68));
   H.rz=r?wave*.45*sin(q*25):0;
   if(r){
    A.rx-=apple*1.11+adjust*1.28+win*1.45+clean*.8;
    A.rz+=apple*.183+adjust*.61+win*.55;
    B.rx-=apple*1.79+adjust*1.43+win*1.29+clean*.75;
    B.rz-=.91*apple+.71*adjust+.12*win+.59*clean;
   }else{A.rx-=.61*clean;B.rx-=1.29*clean;B.rz+=.53*clean}
   L.rz=side*(.111+.16*walk);L.rx=-.082-.042*side-.53*walk*Math.max(0,cycle)-(r?.04:1.28)*clean;
   K.rx=.11+walk*.33+(r?.02:.81)*clean;K.rz=-side*.032;
   F.ry=side*.19;F.rx=-L.rx-K.rx;
   if(sk){
    const sw=stride*side;
    A.rx=.33+1.26*sw;A.rz=.32*side;B.rx=-.85+.68*sw;B.rz=-.376*side;
    L.rx=-.74+.84*sw;K.rx=.97-.43*sw;L.rz=side*(.095+Math.max(0,sw)*.51);
    K.rz=-side*.12;F.rx=-L.rx-K.rx;F.ry=.18*side;
   }
 }
 if(j.snowTail)poseMao(j,t,q,act,spin,sk,adjust,reduced);
 if(j.winter||j.plainFace)j.glasses.hide=true;
 for(const b of bones)transform(b)
}
function softDriver(canvas){
 const c=canvas.getContext('2d');let pixels,depth;
 return {soft:true,dispose(){},draw(r,k,center){
  const W=canvas.width,H=canvas.height,z=H*k;
  if(!pixels||pixels.width!==W||pixels.height!==H){pixels=c.createImageData(W,H);depth=new Float32Array(W*H)}
  const out=pixels.data;out.fill(0);depth.fill(-10);
  for(const b of r.bones){
   if(b.hide||!b.ix.length)continue;
   const v=b.v,m=b.world,scale=Math.hypot(m[0],m[1],m[2])||1,F=b.screen||=new Float32Array(v.length*.6);
   for(let i=0,u=0;i<v.length;i+=10,u+=6){
    const x=v[i],y=v[i+1],zz=v[i+2],a=v[i+3],d=v[i+4],e=v[i+5];
    F[u]=W/2+(x*m[0]+y*m[4]+zz*m[8]+m[12])*z;
    F[u+1]=H/2-(x*m[1]+y*m[5]+zz*m[9]+m[13]-center)*z;
    F[u+2]=x*m[2]+y*m[6]+zz*m[10]+m[14];
    const nx=(m[0]*a+m[4]*d+m[8]*e)/scale,ny=(m[1]*a+m[5]*d+m[9]*e)/scale,nz=(m[2]*a+m[6]*d+m[10]*e)/scale;
    const l=.34*Math.max(0,-.44*nx+.68*ny+.59*nz)+.1*ny,side=Math.max(0,.85*nx+.35*ny-.38*nz);
    const rim=(1-Math.abs(nz))**2*(.036+.22*v[i+9]),spec=Math.pow(Math.max(0,-.33*nx+.4*ny+.855*nz),21)*v[i+9]*.57;
    F[u+3]=255*(v[i+6]*(.725+l)+.07*side+spec+.62*rim);
    F[u+4]=255*(v[i+7]*(.754+.96*l)+.18*side+.96*spec+.85*rim);
    F[u+5]=255*(v[i+8]*(.854+.89*l)+.285*side+.89*spec+rim)
   }
   const I=b.ix;
   for(let i=0;i<I.length;i+=3){
    const h=I[i]*6,f=I[i+1]*6,g=I[i+2]*6;
    const x=F[h],y=F[h+1],dx=F[f]-x,dy=F[f+1]-y,ex=F[g]-x,ey=F[g+1]-y,det=dx*ey-dy*ex;
    if(Math.abs(det)<.001)continue;
    const x0=Math.max(0,Math.ceil(x+Math.min(0,dx,ex))),x1=Math.min(W-1,Math.floor(x+Math.max(0,dx,ex)));
    const y0=Math.max(0,Math.ceil(y+Math.min(0,dy,ey))),y1=Math.min(H-1,Math.floor(y+Math.max(0,dy,ey)));
    for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
     const a=((cx-x)*ey-(cy-y)*ex)/det;if(a<0)continue;
     const d=((cy-y)*dx-(cx-x)*dy)/det;if(d<0||a+d>1.00001)continue;
     const t=1-a-d,j=cx+cy*W,p=t*F[h+2]+a*F[f+2]+d*F[g+2];
     if(depth[j]>=p)continue;
     depth[j]=p;
     for(let q=3;q<6;q++)out[j*4+q-3]=t*F[h+q]+a*F[f+q]+d*F[g+q];
     out[j*4+3]=255
    }
   }
  }
  c.putImageData(pixels,0,0)
 }}
}
function idFor(a){if(a.ml)return "ml/"+(a.mlLook||"hood");return [+!!a.mao,a.sex,a.skin,a.hair,...Object.values(a.gear)].join('/')}
function studioPhoto(canvas){
 const H=canvas.height,W=canvas.width,joined={bones:[]},gear={suit:0,boot:0,blade:0,glass:0,glove:0,hat:0};
 for(const [x,yaw,type,scale,shift] of [[0,0,3,1,-.198],[-1.19,.32,0,.95,.011],[1.19,-.38,1,.97,.014],[.005,-.07,2,.738,-.425]]){
  const r=rig({name:'',ml:type===3,mao:type===2,sex:type===1?1:0,hair:type===1?2:0,skin:0,gear:{...gear,suit:type===2?3:0}});
  const j=r.j;animate(r,2.1,yaw,'',0,0,true);
  j.root.scale=scale;j.root.x=x;j.root.y=shift;j.root.z=type===2?1.24:type===3?-.196:.196;
  j.body.rx=.016;j.body.ry=0;j.head.ry=type===3?-.04:-yaw*.72;j.head.rz=type===3?-.03:yaw*.46;
  if(type===3){
   j.head.rx=.028;j.body.rx=.018;j.head.y=1.69;
   for(const d of [-1,1]){
    let A=j['arm'+d],B=j['fore'+d],H=j['hand'+d];
    A.rz=d*1.422;A.rx=.144;A.scale=1.24;B.rz=-d*.195;B.rx=-.86;H.rz=-.8*d
   }
  }else{
   j.laugh.hide=false;j.smile.hide=true;
   for(const d of [-1,1]){
    j['eye'+d].hide=true;j['blink'+d].hide=false;
    const A=j['arm'+d],B=j['fore'+d],inside=x*d<0;
    A.rx=type===2?-.83:inside?.338:-.972;A.rz=d*(type===2?1.19:inside?1.44:-.4);
    B.rz=type===2?1.15*d:-1.03*d;B.rx=type===2?-.318:-.74
   }
  }
  for(const b of r.bones){transform(b);if(b.bend)b.bend()}
  if(type===3){
   // Объятие: от плеча руки расходятся за спинами ребят и ложатся на дальние плечи.
   for(const d of [-1,1]){
    const bend=(b,a,c,wide)=>{
     const v=unit(sub(a,c)),e=unit(cross(v,[0,0,1])),z=unit(cross(e,v)),w=b.world;
     for(let i=0;i<3;i++){w[i]=e[i]*wide;w[i+4]=(a[i]-c[i])/b.len;w[i+8]=z[i]*wide;w[i+12]=a[i]}
    };
    const A=j['arm'+d],B=j['fore'+d],H=j['hand'+d],k=[d*1.57,2.38,-.194],h=[d*1.676,2.325,.359];
    A.len=.627;B.len=.541;H.len=.25;
    bend(A,[d*.53,2.569,-.202],k,1.05);bend(B,k,h,1.08);bend(H,h,[d*1.506,2.181,.415],1.2);
    if(d===1)transform(j.watch)
   }
  }
  joined.bones.push(...r.bones)
 }
 softDriver(canvas).draw(joined,Math.min(W/H/4.228,.371),2.816)
}

return {rig,animate,transform,softDriver,studioPhoto}})();
const studio=(()=>{
const {studioPhoto}=__m['figure.js'];
const {gate,easeML}=__m['micro.js'];
const {sin,cos,PI,min,max,round,abs}=Math;
const $=id=>document.getElementById(id);
const pieces=['Золотой наушник','Певец года, по собственному мнению','Кубки страны · Масс-старт','Мастер спорта по спорту','Страж тени'];
const stamps=['ML','ПЕВЕЦ ГОДА','I   •   2016','МАСТЕР СПОРТА',''];
const dialogs=[
 ['Делаем игру. Главный герой скромный.','ИИ · Имя героя?','MicroLazer, разумеется.'],
 ['Нужен трек с мощным вступлением.','ИИ · На сколько тактов?','Пока я эффектно вхожу.'],
 ['Напиши программу для тренировок.','ИИ · Включить отдых?','Начнём с него.'],
 ['Сделаем приложение для тренера.','ИИ · Что на главном экране?','«Я же говорил». Крупно.'],
 ['ИИ, как звучать менее пафосно?','ИИ · Начните с простого «привет».','Приветствую, смертные… Ой.']
];
const gold='#ecc070',blue='#6edffc';
function atelier(ctx){
 const c=ctx;
 function grad(x,y,X,Y,...a){const g=c.createLinearGradient(x,y,X,Y);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
 function box(x,y,w,h,r,k,b=null,l=1){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=k;c.fill();
  if(b){c.lineWidth=l;c.strokeStyle=b;c.stroke()}
 }
 function dot(x,y,w,h,k,b=null,l=1){c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fillStyle=k;c.fill();if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}}
 function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,r,g)}
 function line(a,k,l=1,fill=false){c.beginPath();for(let z=0;z<a.length;z+=2)c.lineTo(a[z],a[z+1]);if(fill){c.closePath();c.fillStyle=k;c.fill()}else{c.lineWidth=l;c.lineJoin=c.lineCap='round';c.strokeStyle=k;c.stroke()}}
 function label(s,x,y,size,color,align='center',face='Mont'){c.fillStyle=color;c.textAlign=align;c.font='800 '+size+'px '+face+',sans-serif';c.fillText(s,x,y)}
 return {grad,box,dot,glow,line,label}
}
let family;
function photo(){
 if(family)return family;
 const canvas=document.createElement('canvas');canvas.width=984;canvas.height=636;
 const c=canvas.getContext('2d'),{grad,box,dot,glow,line}=atelier(c);
 const img=document.createElement('canvas');img.width=canvas.width;img.height=canvas.height;studioPhoto(img);
 box(0,0,984,636,0,grad(0,0,0,636,'#246894','#81d3f0','#d3e9f2','#fff3d4'));
 for(let i=0;i<17;i++){let x=i*59;glow(x,46+83*sin(i/5),30,'#ffffbdc1');dot(x,46+83*sin(i/5),6,6,'#fffade')}
 for(let i=0;i<12;i++)line([0,502+i*15,984,443+i*15],i===3?'#d6493a':'#5d9bb8',4);
 c.drawImage(img,0,0);
 // Отражение света на стекле камеры.
 box(0,0,984,636,0,grad(0,0,650,636,'#ffecb61c','#ffe08d08','#18305220'));
 family=canvas;return canvas
}
function trophy(c,i,x,y,s){
 const {grad,box,dot,glow,line,label}=atelier(c);
 c.save();c.translate(x,y);c.scale(s,s);
 const metal=grad(-33,0,34,0,'#8a4721','#ffc85a','#fff3b9','#d4872a','#813b16','#ffc94a','#fff7cc'),iron=grad(-32,0,34,0,'#465768','#e5faff','#647487','#c2d6e4');
 glow(0,-46,76,i===4?'#fc45312c':'#d2842a45');dot(1,1,55,5,'#02040999');
 if(i===2){
  for(const d of [-1,1]){
   c.beginPath();c.moveTo(d*23,-87);c.bezierCurveTo(d*66,-102,d*48,-54,d*14,-52);c.lineWidth=5;c.strokeStyle=metal;c.stroke()
  }
  line([-34,-95,-27,-60,-5,-39,-9,-24,-27,-20,27,-20,9,-24,5,-39,27,-60,34,-95],metal,0,true);
  dot(0,-94,34,6,'#894415','#f8ca62',3);
  box(-29,-85,58,4,0,'#fff5b4');box(-27,-22,54,6,2,metal);box(-10,-47,20,6,2,metal);
  label('1',0,-57,29,'#67391b');
 }else if(i===0){
  c.beginPath();c.arc(0,-55,35,PI-.12,PI*2+.12);c.strokeStyle=metal;c.lineWidth=10;c.stroke();
  for(let d of [-1,1]){box(d*31-10,-65,20,36,8,metal);box(d*23-4,-62,8,33,3,'#6a391b','#ffef91',2)}
  box(-4,-53,8,34,4,metal);dot(0,-21,23,5,metal);label('♪',-1,-50,33,'#f7cd6f')
 }else if(i===1){
  c.save();c.translate(-1,-55);c.rotate(.38);box(-7,1,14,43,3,metal);
  box(-18,-35,36,43,17,metal,'#fff4c4',2);
  for(let k=0;k<6;k++)box(-13,-28+k*5,26,2,1,'#77451a');
  box(-20,-8,40,4,2,metal);c.restore();
  label('★',28,-70,18,sun())
 }else if(i===3){
  box(-29,-76,58,59,3,'#203d56',iron,4);
  line([-25,-84,-11,-85,2,-63,12,-85,27,-85,6,-52,-5,-52],'#dd353d',1,true);
  dot(0,-46,20,20,metal,'#ffeeb6',2);label('МС',0,-41,14,'#5c3220')
 }else{
  // Маленькая авторская фигурка в маске они с парными красными рогами.
  for(let d of [-1,1]){
   line([d*13,-56,d*35,-90,d*29,-59,d*17,-49],'#bc3236',0,true);
   line([d*5,-43,d*25,-37,d*34,-17,d*9,-19],'#5b2632',0,true);
   box(d*13-11,-23,22,12,4,'#191a26','#6a4c55',1.8)
  }
  dot(0,-35,16,20,'#57303c');dot(0,-57,27,24,'#1b1421','#e76e54',2);
  for(const d of [-1,1]){
   line([d*6,-49,d*21,-58,d*12,-47],'#ffe6b7',0,true);
   line([d*4,-68,d*13,-61,d*24,-67],'#d1333e',4);
   line([d*5,-42,d*17,-45,d*14,-38],'#eadabc',2)
  }
 }
 function sun(){return '#ffda80'}
 box(-44,-17,88,18,3,grad(0,-16,0,0,'#47474c','#12111b'),'#ad8146',1.8);
 if(stamps[i]){box(-36,-14,72,12,1,metal);label(stamps[i],0,-5,i===3?6.3:i===1?7.3:9,'#301807')}
 c.restore()
}
function skyline(c,W,H){
 const {grad,box,dot,glow,line}=atelier(c);let state=86;
 function random(){return (state=(state*16807)%2147483647)/2147483647}
 box(0,0,W,H,0,grad(0,0,0,H,'#060c1c','#1a3059','#5c5b88','#f69f78','#232d49','#050b16'));
 glow(.27*W,.42*H,H*.45,'#f7896a65');
 for(let i=0;i<90;i++)dot(random()*W,random()*H*.36,1.1,1.1,'#dddfff70');
 dot(W*.705,H*.177,H*.045,H*.045,'#f4f4ed');glow(W*.705,H*.177,H*.14,'#7bceff43');
 for(let i=0;i<3;i++){
  for(let x=0;x<W;){
   const w=(.052+.126*random())*W,y=(.39+.115*i+random()*.22)*H;
   box(x,y,w,H-y,1,['#3b3b58','#222940','#101933'][i]);
   for(let j=x+5;j<x+w-4;j+=8)for(let k=y+7;k<H;k+=9)if(random()<.36)box(j,k,3,4,0,random()<.58?'#f7a4609d':'#b9dfff8c');
   x+=w
  }
  if(i===0)for(let j=0;j<4;j++){
   const x=(.12+.135*j)*W,w=.139*W,y=[.31,.16,.235,.355][j]*H;
   line([x,y+.065*H,x+w,y,x+w,H,x,H],grad(x,0,x+w,0,'#13243a','#524c6a','#13233b'),1,true);
   for(let z=0;z<33;z++)line([x+2,y+.065*H+z*9,x+w-2,y+z*9],z%4===0?'#62d1fcaf':'#eec8ac6a',1.5);
   line([x,y+.065*H,x+w,y,x+w,H],j%2?'#58c8fca8':'#fcb97896',2)
  }
 }
}
function screen(c,x,y,w,h){
 const {grad,box,dot,glow,line,label}=atelier(c);c.save();c.translate(x,y);c.scale(w/220,h/134);
 glow(110,69,166,'#1ae5ff3b');box(98,116,22,41,3,'#343c52');box(60,151,100,6,3,'#151c2d');
 box(0,0,220,134,6,'#060a12','#596880',3);
 box(6,7,208,117,1,grad(0,7,220,115,'#0c223d','#102335','#221930'));
 for(let i=0;i<3;i++)dot(17+8*i,14,2,2,['#ff9461','#dfc553','#59ceab'][i]);
 for(let i=0;i<10;i++){
  const z=13+absInt(12*sin(i)),y=28+8*i;
  box(z,y,14,3,1,[blue,'#af79ff',gold][i%3]);box(z+18,y,34+12*cos(i*2),3,1,i%3?'#5980a8':'#9ee3ca')
 }
 for(let i=0;i<29;i++){
  const n=2+absInt(23*sin(i*7)*sin(i*.165));box(90+4*i,67-n/2,2.4,n,1,grad(0,52,0,82,'#a8b7ff','#61f8ff','#2771df'))
 }
 line([85,18,85,110],'#3e5a7495',1);label('ML',147,49,23,'#d6edff');box(101,94,96,2,1,'#5d7a93');box(101,94,52,2,1,blue);
 c.restore()
}
function absInt(x){return round(Math.abs(x))}
function paint(c,w,h){
 const {grad,box,dot,glow,line,label}=atelier(c);
 const W=w*1000/h,H=1000;
 c.setTransform(h/1000,0,0,h/1000,0,0);
 const left=min(W*.292,389),right=min(W*.269,362),edge=W-right;
 box(0,0,W,H,0,grad(0,0,0,H,'#111627','#222c44','#121725','#040715'));
 // Деревянные рейки и контурное освещение.
 for(let x=0;x<W;x+=18){box(x,0,8,755,0,'#01081763');box(x+8,0,2,754,0,'#3842567e')}
 box(left-11,0,edge-left+22,773,0,grad(0,0,0,800,'#09162a','#1d3249','#101e30','#080c17'));
 const cx=W/2;
 glow(cx,356,464,'#51b7ff54');
 for(const d of [-1,1]){const x=d<0?left-9:edge+9;glow(x,389,191,'#2ba7ff37');box(x,0,4,732,0,'#74ceffc6')}
 for(let i=1;i<4;i++){const y=178+i*154;
  line([left,y-83,cx,y+5,edge,y-83],'#040a151f',28);line([left,y-68,cx,y+19,edge,y-68],'#ceeaff0b',3)
 }
 box(0,746,W,254,0,grad(0,731,0,1000,'#25334b','#171e2b','#111522'));
 for(let i=-10;i<11;i++)line([cx+i*86,750,cx+i*177,1000],'#0000006e',2);
 for(let i of [792,858,946])line([0,i,W,i],'#7287a324',1.6);
 box(0,740,W,7,0,'#0d101e');box(0,749,W,3,0,'#f7c37a9b');
 dot(cx,862,min(.356*W,357),86,'#131d30','#3a4b64',4);dot(cx,862,min(.347*W,346),79,'#101623','#95b3c151',2);
 dot(cx,873,min(.22*W,216),39,'#050611c2');
 const px=left*.08,pw=left*.82,ph=pw*.644,py=137;
 c.save();c.beginPath();c.rect(0,py+ph+36,left-26,305);c.clip();c.translate(0,py+ph+36);skyline(c,left-26,305);c.restore();
 box(0,py+ph+32,left-23,7,0,'#242a3a');box(left*.28,py+ph+36,7,291,0,'#111928');
 box(px-7,py-5,pw+14,ph+13,4,'#060a10','#b48854',4);
 box(px,py,pw,ph,0,'#fff2dc');c.drawImage(photo(),px+5,py+5,pw-10,ph-10);
 // Полка для пяти наград.
 const sx=edge+24,sw=right-35;
 box(sx,70,sw,653,7,'#12131c','#404051',5);
 const places=[];
 for(let row=0;row<3;row++){
  const sy=84+row*209;box(sx+7,sy,sw-14,194,1,grad(sx,sy,sx,sy+194,'#784a32','#362638','#211c27'));
  box(sx+15,sy,sw-30,4,2,'#ffda88');glow(sx+sw*.48,sy+27,123,'#ffb8543d');
  box(sx-3,sy+192,sw+6,15,2,'#443037','#936148',2);
  for(let i of row===0?[2]:row===1?[0,1]:[3,4]){
   const x=sx+sw*(i===2?.5:i===0||i===3?.27:.736),y=sy+188;
   trophy(c,i,x,y,min(sw/(i===2?108:205),i===2?1.72:1.415));
   places.push({x:x/W,y:(y-75)/H,i})
  }
 }
 // Студийный стол, монитор, клавиатура и колонки.
 const mw=min(left*.92,318),mh=mw*.595;
 box(0,624,left*.993,173,3,grad(0,600,0,787,'#453a42','#0a1021'));
 box(11,650,left*.847,112,3,'#0d1321');for(let i=0;i<2;i++){box(17,657+i*54,left*.79,47,3,'#212840');box(left*.27,667+i*54,left*.24,4,2,'#907555')}
 line([0,577,left-11,577,left+36,638,0,638],grad(0,574,0,647,'#393548','#735444'),0,true);
 box(0,635,left+36,15,2,'#291d21');box(0,631,left+36,5,2,'#b08459');
 screen(c,5,598-mh*1.14,mw,mh);
 for(let i=0;i<3;i++)for(let j=0;j<13;j++)box(9+j*mw*.05,605+i*7,mw*.044,5,1,i===2?'#708aa4':'#171e34');
 dot(.78*mw,614,17,10,'#161d30',blue,1.3);
 glow(left*.58,596,172,'#169fe721');
 // Ячейки для открытия фото и полки.
 return {photo:[(px-7)/W,(py-5)/H,(pw+14)/W,(ph+13)/H],case:[sx/W,.072,sw/W,.65],pc:[0,(595-mh*1.14)/H,mw/W,(mh*1.14+43)/H],places}
}

return {paint,photo}})();
const E=__m['economy.js'],F=__m['figure.js'];
const actor=i=>({...__m['skater.js'].initialSkater(),name:['Саша','Алиса','Мей Мей','MicroLazer'][i],sex:+(i===1),hair:i===1?2:0,ml:i===3,mao:i===2});
return {E,F,studio,actor}
}
if(typeof module!=='undefined')module.exports=createLapGuest;
