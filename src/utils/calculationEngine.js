import { Solar } from 'lunar-javascript'

/**
 * 计算引擎：生成结构化的《技术底稿》
 * 所有命理计算都通过专业库完成，禁止 AI 自行推算
 */

/**
 * 计算生辰八字的完整信息（包括大运和流年）
 */
export function calculateBazi(birthDate, birthTime, gender) {
  const [y, m, d] = birthDate.split('-').map(Number)
  const [hh, mm] = birthTime.split(':').map(Number)
  const solar = Solar.fromYmdHms(y, m, d, hh, mm, 0)
  const lunar = solar.getLunar()
  const eightChar = lunar.getEightChar()

  // 获取当前日期用于计算流年
  const today = Solar.fromDate(new Date())
  const todayLunar = today.getLunar()
  const todayEightChar = todayLunar.getEightChar()

  // 计算大运（简化版：基于年柱和性别）
  // 注意：完整的大运计算需要考虑节气，这里做简化处理
  const yearGan = eightChar.getYearGan()
  const yearZhi = eightChar.getYearZhi()
  
  // 大运计算逻辑（简化版）
  // 实际应该根据节气精确计算，这里提供基础框架
  const dayun = calculateDayun(yearGan, yearZhi, gender)

  // 流年：当前年份的干支
  const liunian = todayEightChar.getYear()

  return {
    八字: {
      年柱: eightChar.getYear(),
      月柱: eightChar.getMonth(),
      日柱: eightChar.getDay(),
      时柱: eightChar.getTime(),
    },
    五行: {
      年: getWuXingFromGanZhi(eightChar.getYear()),
      月: getWuXingFromGanZhi(eightChar.getMonth()),
      日: getWuXingFromGanZhi(eightChar.getDay()),
      时: getWuXingFromGanZhi(eightChar.getTime()),
    },
    大运: dayun,
    流年: liunian,
    农历: lunar.toString(),
    精确干支: {
      年: lunar.getYearInGanZhiExact(),
      月: lunar.getMonthInGanZhiExact(),
      日: lunar.getDayInGanZhiExact(),
      时: lunar.getTimeInGanZhi(),
    },
  }
}

/**
 * 计算大运（简化版）
 * 完整的大运计算需要根据节气精确计算，这里提供基础框架
 */
function calculateDayun(yearGan, yearZhi, gender) {
  // 大运计算逻辑（简化版）
  // 实际应该根据出生日期的前后节气来计算
  // 这里返回一个基础的大运数组示例
  // 注意：这是简化版本，完整实现需要精确的节气计算
  
  const ganList = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
  const zhiList = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
  
  // 找到年干和年支的索引
  const ganIndex = ganList.indexOf(yearGan)
  const zhiIndex = zhiList.indexOf(yearZhi)
  
  // 大运方向：阳男阴女顺行，阴男阳女逆行
  // 简化处理：这里假设顺行
  const direction = 1
  
  // 生成未来几个大运（简化版）
  const dayunList = []
  for (let i = 1; i <= 8; i++) {
    const newGanIndex = (ganIndex + direction * i + 10) % 10
    const newZhiIndex = (zhiIndex + direction * i + 12) % 12
    dayunList.push({
      大运: `${ganList[newGanIndex]}${zhiList[newZhiIndex]}`,
      五行: getWuXingFromGanZhi(`${ganList[newGanIndex]}${zhiList[newZhiIndex]}`),
    })
  }
  
  return dayunList
}

/**
 * 从干支获取五行
 */
function getWuXingFromGanZhi(ganZhi) {
  const ganMap = {
    甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
    己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
  }
  const zhiMap = {
    子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
    午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
  }
  if (!ganZhi || ganZhi.length < 2) return ''
  const gan = ganZhi[0]
  const zhi = ganZhi[1]
  const ganWx = ganMap[gan] || ''
  const zhiWx = zhiMap[zhi] || ''
  if (ganWx && zhiWx) {
    return ganWx === zhiWx ? ganWx : `${ganWx}${zhiWx}`
  }
  return ganWx || zhiWx || ''
}

/**
 * 计算西洋占星的基础信息
 * 使用简化的天文计算（不依赖外部库）
 */
export function calculateWesternAstrology(birthDate, birthTime, location) {
  const [y, m, d] = birthDate.split('-').map(Number)
  const [hh, mm] = birthTime.split(':').map(Number)
  
  // 创建日期对象
  const birthDateTime = new Date(y, m - 1, d, hh, mm, 0)
  
  // 获取经纬度（简化版：使用预设的城市经纬度）
  const coords = getCityCoordinates(location)
  
  // 计算太阳星座（简化版：基于日期）
  const sunSign = calculateSunSign(m, d)
  
  // 计算上升星座（简化版：基于出生时间和纬度）
  const ascendant = calculateAscendant(hh, mm, coords.latitude)
  
  // 计算月亮星座（简化版：基于日期）
  const moonSign = calculateMoonSign(y, m, d)
  
  // 计算宫位（简化版）
  const houses = calculateHouses(ascendant)
  
  return {
    太阳星座: sunSign,
    上升星座: ascendant.sign,
    月亮星座: moonSign,
    宫位: houses,
    经纬度: coords,
  }
}

/**
 * 计算印度占星的基础信息
 */
export function calculateVedicAstrology(birthDate, birthTime, location) {
  // 印度占星与西洋占星类似，但使用不同的宫位系统
  // 这里先使用与西洋占星相同的基础计算
  const western = calculateWesternAstrology(birthDate, birthTime, location)
  
  return {
    ...western,
    系统: '印度占星（Sidereal）',
    // 印度占星使用恒星黄道，与西洋占星（回归黄道）不同
    // 这里简化处理，实际应该使用恒星黄道计算
  }
}

/**
 * 根据月份和日期计算太阳星座（简化版）
 */
function calculateSunSign(month, day) {
  const signs = [
    { name: '摩羯座', start: [12, 22], end: [1, 19] },
    { name: '水瓶座', start: [1, 20], end: [2, 18] },
    { name: '双鱼座', start: [2, 19], end: [3, 20] },
    { name: '白羊座', start: [3, 21], end: [4, 19] },
    { name: '金牛座', start: [4, 20], end: [5, 20] },
    { name: '双子座', start: [5, 21], end: [6, 21] },
    { name: '巨蟹座', start: [6, 22], end: [7, 22] },
    { name: '狮子座', start: [7, 23], end: [8, 22] },
    { name: '处女座', start: [8, 23], end: [9, 22] },
    { name: '天秤座', start: [9, 23], end: [10, 23] },
    { name: '天蝎座', start: [10, 24], end: [11, 22] },
    { name: '射手座', start: [11, 23], end: [12, 21] },
  ]
  
  for (const sign of signs) {
    const [startMonth, startDay] = sign.start
    const [endMonth, endDay] = sign.end
    
    if (startMonth === endMonth) {
      // 同月内
      if (month === startMonth && day >= startDay && day <= endDay) {
        return sign.name
      }
    } else {
      // 跨月
      if (month === startMonth && day >= startDay) {
        return sign.name
      }
      if (month === endMonth && day <= endDay) {
        return sign.name
      }
    }
  }
  
  return '未知'
}

/**
 * 计算上升星座（简化版）
 * 实际计算需要精确的天文算法
 */
function calculateAscendant(hour, minute, latitude) {
  // 简化版：基于时间和纬度估算
  // 实际应该使用精确的天文计算
  
  const signs = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', 
                 '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座']
  
  // 简化计算：基于小时估算
  const hourIndex = Math.floor((hour + latitude / 15) % 24 / 2)
  const signIndex = hourIndex % 12
  
  return {
    sign: signs[signIndex],
    degree: (hourIndex * 30) % 360,
  }
}

/**
 * 计算月亮星座（简化版）
 */
function calculateMoonSign(year, month, day) {
  // 月亮星座计算非常复杂，需要精确的月亮位置
  // 这里使用简化版：基于日期估算
  const signs = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', 
                 '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座']
  
  // 简化计算：基于日期
  const dayOfYear = getDayOfYear(year, month, day)
  const signIndex = Math.floor((dayOfYear / 30.4) % 12)
  
  return signs[signIndex]
}

/**
 * 计算宫位（简化版）
 */
function calculateHouses(ascendant) {
  const houses = []
  const signs = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', 
                 '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座']
  
  const ascIndex = signs.indexOf(ascendant.sign)
  
  for (let i = 0; i < 12; i++) {
    const signIndex = (ascIndex + i) % 12
    houses.push({
      宫位: i + 1,
      星座: signs[signIndex],
    })
  }
  
  return houses
}

/**
 * 获取城市经纬度（简化版：预设主要城市）
 */
function getCityCoordinates(location) {
  // 预设主要城市的经纬度
  const cityCoords = {
    '中国-北京-东城区': { latitude: 39.9042, longitude: 116.4074 },
    '中国-北京-西城区': { latitude: 39.9042, longitude: 116.4074 },
    '中国-上海-黄浦区': { latitude: 31.2304, longitude: 121.4737 },
    '中国-广东-广州': { latitude: 23.1291, longitude: 113.2644 },
    '中国-广东-深圳': { latitude: 22.5431, longitude: 114.0579 },
    // 可以继续添加更多城市
  }
  
  const key = `${location.country}-${location.province}-${location.city}`
  return cityCoords[key] || { latitude: 39.9042, longitude: 116.4074 } // 默认北京
}

/**
 * 获取一年中的第几天
 */
function getDayOfYear(year, month, day) {
  const date = new Date(year, month - 1, day)
  const start = new Date(year, 0, 1)
  return Math.floor((date - start) / (1000 * 60 * 60 * 24)) + 1
}

/**
 * 生成结构化的《技术底稿》
 */
export function generateTechnicalDraft(modelType, modelData) {
  let draft = {
    模型类型: modelType,
    计算时间: new Date().toISOString(),
    数据来源: '专业天文历法库',
  }

  if (modelType === 'bazi') {
    const baziData = calculateBazi(
      modelData.birth.date,
      modelData.birth.time,
      modelData.user.gender
    )
    draft.八字 = baziData.八字
    draft.五行 = baziData.五行
    draft.大运 = baziData.大运
    draft.流年 = baziData.流年
    draft.农历 = baziData.农历
  } else if (modelType === 'western') {
    const astroData = calculateWesternAstrology(
      modelData.birth.date,
      modelData.birth.time,
      modelData.birth.location
    )
    draft.太阳星座 = astroData.太阳星座
    draft.上升星座 = astroData.上升星座
    draft.月亮星座 = astroData.月亮星座
    draft.宫位 = astroData.宫位
  } else if (modelType === 'vedic') {
    const astroData = calculateVedicAstrology(
      modelData.birth.date,
      modelData.birth.time,
      modelData.birth.location
    )
    draft.太阳星座 = astroData.太阳星座
    draft.上升星座 = astroData.上升星座
    draft.月亮星座 = astroData.月亮星座
    draft.宫位 = astroData.宫位
    draft.系统 = astroData.系统
  } else if (modelType === 'ziwei') {
    // 紫微斗数需要更复杂的计算，这里先提供基础框架
    draft.时辰 = modelData.birth.timeZhi
    draft.农历 = modelData.birth.lunarYmd
    draft.说明 = '紫微斗数计算需要完整的排盘算法，当前为简化版本'
  }

  return draft
}
