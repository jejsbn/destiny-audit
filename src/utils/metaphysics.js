/**
 * 干支引擎归口：流年判定、时柱校准（经度真太阳时校正）
 * 所有与流年干支、经度时差相关的计算逻辑集中于此
 */

/** 六十甲子序（1984 甲子年起算），用于公历年份→流年干支硬映射 */
const GAN_ZHI_CYCLE = [
  '甲子', '乙丑', '丙寅', '丁卯', '戊辰', '己巳', '庚午', '辛未', '壬申', '癸酉',
  '甲戌', '乙亥', '丙子', '丁丑', '戊寅', '己卯', '庚辰', '辛巳', '壬午', '癸未',
  '甲申', '乙酉', '丙戌', '丁亥', '戊子', '己丑', '庚寅', '辛卯', '壬辰', '癸巳',
  '甲午', '乙未', '丙申', '丁酉', '戊戌', '己亥', '庚子', '辛丑', '壬寅', '癸卯',
  '甲辰', '乙巳', '丙午', '丁未', '戊申', '己酉', '庚戌', '辛亥', '壬子', '癸丑',
  '甲寅', '乙卯', '丙辰', '丁巳', '戊午', '己未', '庚申', '辛酉', '壬戌', '癸亥',
]

const ANCHOR_YEAR = 1984

/**
 * 流年干支：按公历年份强绑定，不做立春/节气跨年判定。
 * 2025→乙巳，2026→丙午，2027→丁未。确保与大众认知一致。
 * @param {number} gregorianYear - 公历年份
 * @returns {string} 流年干支，如 "丙午"
 */
export function liunianFromGregorianYear(gregorianYear) {
  const idx = ((gregorianYear - ANCHOR_YEAR) % 60 + 60) % 60
  return GAN_ZHI_CYCLE[idx]
}

/** 城市经度表（八字/时柱用），用于真太阳时校准 */
const BAZI_LONGITUDE = {
  '中国-北京-东城区': 116.4074, '中国-北京-西城区': 116.4074,
  '中国-上海-黄浦区': 121.4737, '中国-广东-广州': 113.2644, '中国-广东-深圳': 114.0579,
  '中国-江苏-南京': 118.7969, '中国-浙江-杭州': 120.1551, '中国-四川-成都': 104.0668,
  '中国-湖北-武汉': 114.3162, '中国-陕西-西安': 108.9398,
  '中国-宁夏-银川': 106.2731, '中国-宁夏-石嘴山': 106.3765, '中国-宁夏-吴忠': 106.1988,
  '中国-宁夏-固原': 106.2426, '中国-宁夏-中卫': 105.1968,
  '中国-山西-太原': 112.5519, '中国-山西-大同': 113.3001, '中国-山西-阳泉': 113.5833,
  '中国-山西-长治': 113.1163, '中国-山西-晋城': 112.8518, '中国-山西-朔州': 112.4334,
  '中国-山西-晋中': 112.7536, '中国-山西-运城': 111.0073, '中国-山西-忻州': 112.7333,
  '中国-山西-临汾': 111.519, '中国-山西-吕梁': 111.1344,
}

/**
 * 生成 location 键
 * @param {string|{country,province,city}} location
 * @returns {string}
 */
function locationKey(location) {
  if (typeof location === 'string') return location
  return `${location.country}-${location.province}-${location.city}`
}

/**
 * 获取城市经度（八字时柱用）。仅当有经度数据时返回，否则 null。
 * 「其他」等未知地点返回 null。
 * @param {string|{country,province,city}} location
 * @returns {number|null} 经度或 null
 */
export function getCityLongitudeForBazi(location) {
  if (!location) return null
  const key = locationKey(location)
  if (key.startsWith('其他-')) return null
  return BAZI_LONGITUDE[key] ?? null
}

/**
 * 仅经度时差校正（东八区 120°E 基准，每度 4 分钟），用于时柱判定前的真太阳时换算。
 * 不含时差方程。可产生日界跨越。
 * @param {number} year
 * @param {number} month
 * @param {number} day
 * @param {number} hour
 * @param {number} minute
 * @param {number} longitude - 东经为正
 * @returns {{ year: number, month: number, day: number, hour: number, minute: number }} Corrected Time
 */
export function applyLongitudeCorrectionOnly(year, month, day, hour, minute, longitude) {
  const deltaMin = (120 - longitude) * 4
  let total = hour * 60 + minute - deltaMin
  const base = new Date(year, month - 1, day)
  const dayOffset = Math.floor(total / (24 * 60))
  total = ((total % (24 * 60)) + 24 * 60) % (24 * 60)
  const h = Math.floor(total / 60)
  const m = Math.floor(total % 60)
  const out = new Date(base)
  out.setDate(out.getDate() + dayOffset)
  return {
    year: out.getFullYear(),
    month: out.getMonth() + 1,
    day: out.getDate(),
    hour: h,
    minute: m,
  }
}
