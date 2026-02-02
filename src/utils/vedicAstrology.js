/**
 * 印度占星（Vedic/Prashna）计算模块
 * - Lahiri 岁差校正（Ayanamsa）→ 恒星制 Sidereal
 * - 整宫制（Whole Sign House）：上升点所在星座 = 第一宫
 * - 经度时差校准（真太阳时 / 本地平时）用于 Lagna 计算
 */

import {
  SunPosition,
  EclipticGeoMoon,
  SiderealTime,
  DEG2RAD,
  RAD2DEG,
} from 'astronomy-engine'

const OBLIQUITY_DEG = 23.43928

const SIGNS = [
  '白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座',
  '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座',
]

/** 城市经纬度（含太原 112.5°E），用于印占与经度时差 */
const VEDIC_COORDS = {
  '中国-北京-东城区': { latitude: 39.9042, longitude: 116.4074 },
  '中国-北京-西城区': { latitude: 39.9042, longitude: 116.4074 },
  '中国-上海-黄浦区': { latitude: 31.2304, longitude: 121.4737 },
  '中国-广东-广州': { latitude: 23.1291, longitude: 113.2644 },
  '中国-广东-深圳': { latitude: 22.5431, longitude: 114.0579 },
  '中国-江苏-南京': { latitude: 32.0603, longitude: 118.7969 },
  '中国-浙江-杭州': { latitude: 30.2741, longitude: 120.1551 },
  '中国-四川-成都': { latitude: 30.5728, longitude: 104.0668 },
  '中国-湖北-武汉': { latitude: 30.5928, longitude: 114.3162 },
  '中国-陕西-西安': { latitude: 34.3416, longitude: 108.9398 },
  '中国-山西-太原': { latitude: 37.8706, longitude: 112.5519 },
  '中国-山西-大同': { latitude: 40.0768, longitude: 113.3001 },
  '中国-山西-阳泉': { latitude: 37.8570, longitude: 113.5833 },
  '中国-山西-长治': { latitude: 36.1951, longitude: 113.1163 },
  '中国-山西-晋城': { latitude: 35.4904, longitude: 112.8518 },
  '中国-山西-朔州': { latitude: 39.3308, longitude: 112.4334 },
  '中国-山西-晋中': { latitude: 37.6872, longitude: 112.7536 },
  '中国-山西-运城': { latitude: 35.0228, longitude: 111.0073 },
  '中国-山西-忻州': { latitude: 38.4167, longitude: 112.7333 },
  '中国-山西-临汾': { latitude: 36.0881, longitude: 111.5190 },
  '中国-山西-吕梁': { latitude: 37.5245, longitude: 111.1344 },
}

function getCoords(location) {
  try {
    if (!location || typeof location !== 'object') {
      return { latitude: 39.9042, longitude: 116.4074 }
    }
    const key = `${location.country || ''}-${location.province || ''}-${location.city || ''}`
    return VEDIC_COORDS[key] || { latitude: 39.9042, longitude: 116.4074 }
  } catch (_) {
    return { latitude: 39.9042, longitude: 116.4074 }
  }
}

/**
 * 本地时钟（东八区）→ UTC，可选经度时差校准
 * 中国采用东八区（120°E）。启用校准时：LMT = 钟面 - (120 - 经度) * 4 分钟，再转 UTC。
 * 太原 112.5°E → 减 30 分钟后再按东八区转 UTC。
 */
function localToUtc(birthDate, birthTime, longitude) {
  const [y, m, d] = birthDate.split('-').map(Number)
  const [hh, mm] = birthTime.split(':').map(Number)
  const stdLon = 120
  const deltaMin = (stdLon - longitude) * 4
  let totalMin = hh * 60 + mm - deltaMin - 8 * 60
  const dayOffset = Math.floor(totalMin / (24 * 60))
  totalMin = ((totalMin % (24 * 60)) + 24 * 60) % (24 * 60)
  const utcH = Math.floor(totalMin / 60)
  const utcM = totalMin % 60
  const dUtc = new Date(Date.UTC(y, m - 1, d, utcH, utcM, 0))
  if (dayOffset !== 0) dUtc.setUTCDate(dUtc.getUTCDate() + dayOffset)
  return dUtc
}

/**
 * Lahiri Ayanamsa（度）
 * A = 16.90709*(Y/1000) - 0.757371*(Y/1000)^2 - 6.92416
 * B = (Month - 1 + Day/30) * 1.1574074/1000
 * Ayanamsa = A + B
 * 使用 UTC 日历来算。
 */
function lahiriAyanamsaDeg(utcDate) {
  const y = utcDate.getUTCFullYear()
  const m = utcDate.getUTCMonth() + 1
  const d =
    utcDate.getUTCDate() +
    utcDate.getUTCHours() / 24 +
    utcDate.getUTCMinutes() / 1440
  const yr = y + (m - 1 + d / 30) / 12
  const y1 = yr / 1000
  const A = 16.90709 * y1 - 0.757371 * y1 * y1 - 6.92416
  const B = (m - 1 + d / 30) * (1.1574074 / 1000)
  return A + B
}

function mod360(x) {
  let t = x % 360
  if (t < 0) t += 360
  return t
}

/**
 * 黄经 → 星座名
 */
function signFromLongitude(lon) {
  const i = Math.floor(mod360(lon) / 30) % 12
  return SIGNS[i]
}

function signIndexFromLongitude(lon) {
  return Math.floor(mod360(lon) / 30) % 12
}

/**
 * 回归制 → 恒星制：减去 Lahiri Ayanamsa
 */
function toSiderealLongitude(tropicalLon, ayanamsaDeg) {
  return mod360(tropicalLon - ayanamsaDeg)
}

/**
 * GMST (h) → LMST (h)：LMST = GMST + longitude/15
 * RAMC (deg) = LMST * 15
 */
function gmstToLmstDeg(gmstHours, longitudeDeg) {
  const lmstH = gmstHours + longitudeDeg / 15
  return mod360(lmstH * 15)
}

/**
 * 热带上升点黄经（度）
 * RAMC = LMST(deg), φ = 纬度, ε = 黄赤交角
 * tan(λ_asc) = cos(RAMC) / -(cos(ε)*sin(RAMC) + sin(ε)*tan(φ))；atan2(x,y) 后做半球校正。
 */
function tropicalAscendantLongitude(ramcDeg, latDeg) {
  const ramc = ramcDeg * DEG2RAD
  const phi = latDeg * DEG2RAD
  const eps = OBLIQUITY_DEG * DEG2RAD
  const cosE = Math.cos(eps)
  const sinE = Math.sin(eps)
  const tanP = Math.tan(phi)
  const x = Math.cos(ramc)
  const y = -(cosE * Math.sin(ramc) + sinE * tanP)
  let lam = Math.atan2(x, y) * RAD2DEG
  if (lam < 0) lam += 360
  return lam
}

/**
 * 整宫制（Whole Sign）：上升点所在星座 = 第 1 宫，依序 2～12 宫。
 * 返回 [ { 宫位: 1, 星座 }, ... ]
 */
function wholeSignHouses(ascSignIndex) {
  return Array.from({ length: 12 }, (_, i) => ({
    宫位: i + 1,
    星座: SIGNS[(ascSignIndex + i) % 12],
  }))
}

/**
 * 行星所在宫位（整宫制）：行星星座索引 → 宫位 1–12
 */
function planetHouse(planetSignIndex, ascSignIndex) {
  let h = (planetSignIndex - ascSignIndex + 1) % 12
  if (h <= 0) h += 12
  return h
}

/**
 * 计算印度占星盘
 * @param {string} birthDate - "YYYY-MM-DD"
 * @param {string} birthTime - "HH:mm"
 * @param {{ country, province, city }} location
 */
export function calculateVedicChart(birthDate, birthTime, location) {
  const coords = getCoords(location)
  const { latitude, longitude } = coords

  const utcDate = localToUtc(birthDate, birthTime, longitude)
  const ayanamsa = lahiriAyanamsaDeg(utcDate)

  const sunEcl = SunPosition(utcDate)
  const moonEcl = EclipticGeoMoon(utcDate)
  const sunTropical = mod360(sunEcl.elon)
  const moonTropical = mod360(moonEcl.lon)

  const sunSidereal = toSiderealLongitude(sunTropical, ayanamsa)
  const moonSidereal = toSiderealLongitude(moonTropical, ayanamsa)

  const gmstHours = SiderealTime(utcDate)
  const ramcDeg = gmstToLmstDeg(gmstHours, longitude)
  const ascTropical = tropicalAscendantLongitude(ramcDeg, latitude)
  const ascSidereal = toSiderealLongitude(ascTropical, ayanamsa)

  const ascSign = signFromLongitude(ascSidereal)
  const ascSignIndex = signIndexFromLongitude(ascSidereal)
  const sunSign = signFromLongitude(sunSidereal)
  const moonSign = signFromLongitude(moonSidereal)
  const sunSignIndex = signIndexFromLongitude(sunSidereal)
  const moonSignIndex = signIndexFromLongitude(moonSidereal)

  const houses = wholeSignHouses(ascSignIndex)
  const sunHouse = planetHouse(sunSignIndex, ascSignIndex)
  const moonHouse = planetHouse(moonSignIndex, ascSignIndex)

  const deltaMin = Math.round((120 - longitude) * 4)
  const 经度校正说明 =
    deltaMin === 0
      ? '出生地经度与东八区基准一致，无时差校正'
      : `出生地经度 ${longitude.toFixed(2)}°E，相对东八区(120°E) ${deltaMin} 分钟时差校正，已参与 Lagna 计算`

  return {
    系统: '印度占星（Sidereal / Prashna）',
    宫位制: '整宫制（Whole Sign）',
    上升星座: ascSign,
    太阳星座: sunSign,
    月亮星座: moonSign,
    宫位: houses,
    太阳所在宫: sunHouse,
    月亮所在宫: moonHouse,
    Lahiri_Ayanamsa_度: Math.round(ayanamsa * 1000) / 1000,
    经度校正: 经度校正说明,
    经纬度: { 纬度: latitude, 经度: longitude },
  }
}
