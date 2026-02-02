/**
 * 八字起运、大运计算（节气校准）
 * 规则：阳男阴女顺排，阴男阳女逆排；顺从出生到下节、逆从出生到上节；3天=1岁，1时辰=10天。
 */

import { Solar } from 'lunar-javascript'

const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const YANG_GAN = { 甲: 1, 丙: 1, 戊: 1, 庚: 1, 壬: 1 }

function isYangYear(yearGan) {
  return !!YANG_GAN[yearGan]
}

/**
 * 顺逆：阳男阴女顺，阴男阳女逆
 */
function isShun(yearGan, gender) {
  const yang = isYangYear(yearGan)
  return (yang && gender === '男') || (!yang && gender === '女')
}

/**
 * 从出生到目标节气的分钟差（顺：到下节，逆：到上节）；按时刻比较（wholeDay=false）
 */
function minutesToJie(lunar, shun) {
  const birth = lunar.getSolar()
  const jie = shun ? lunar.getNextJie(false) : lunar.getPrevJie(false)
  if (!jie) return null
  const jieSolar = jie.getSolar()
  if (!jieSolar) return null
  if (shun) return jieSolar.subtractMinute(birth)
  return birth.subtractMinute(jieSolar)
}

/**
 * 折算起运岁数：3天=1岁；总分钟换自然天再除3，不另做时辰×10放大
 */
function minutesToSui(totalMinutes) {
  const totalDays = totalMinutes / 1440
  const sui = totalDays / 3
  return Math.max(0, Math.round(sui * 10) / 10)
}

function getWuXing(ganZhi) {
  const ganWx = { 甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土', 己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水' }
  const zhiWx = { 子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火', 午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水' }
  if (!ganZhi || ganZhi.length < 2) return ''
  const g = ganWx[ganZhi[0]] || ''
  const z = zhiWx[ganZhi[1]] || ''
  if (g && z) return g === z ? g : g + z
  return g || z
}

/**
 * 计算起运年龄与大运列表（节气校准）
 * @param {string} birthDate - "YYYY-MM-DD"
 * @param {string} birthTime - "HH:mm"
 * @param {string} gender - '男'|'女'
 */
export function computeQiyunDayun(birthDate, birthTime, gender) {
  const [y, m, d] = birthDate.split('-').map(Number)
  const [hh, mm] = birthTime.split(':').map(Number)
  const solar = Solar.fromYmdHms(y, m, d, hh, mm, 0)
  const lunar = solar.getLunar()
  const yearGz = lunar.getYearInGanZhiExact()
  const monthGz = lunar.getMonthInGanZhiExact()
  const yearGan = yearGz[0]
  const shun = isShun(yearGan, gender)

  const minutes = minutesToJie(lunar, shun)
  let qiyunSui = 0
  if (minutes != null && minutes >= 0) qiyunSui = minutesToSui(minutes)

  const ganIdx = GAN.indexOf(monthGz[0])
  const zhiIdx = ZHI.indexOf(monthGz[1])
  const step = shun ? 1 : -1
  const dayunList = []
  for (let i = 1; i <= 8; i++) {
    const g = (ganIdx + step * i + 100) % 10
    const z = (zhiIdx + step * i + 120) % 12
    const gz = GAN[g] + ZHI[z]
    dayunList.push({
      大运: gz,
      五行: getWuXing(gz),
      起运岁数: qiyunSui + (i - 1) * 10,
    })
  }

  return {
    起运年龄: qiyunSui,
    顺逆: shun ? '顺' : '逆',
    大运: dayunList,
  }
}
