import { calculateVedicChart } from '../src/utils/vedicAstrology.js'

const result = calculateVedicChart('2000-08-03', '15:15', {
  country: '中国',
  province: '山西',
  city: '太原',
})

console.log('2000-08-03 15:15 太原 印占结果:')
console.log('  上升星座:', result.上升星座, '(期望: 天蝎座)')
console.log('  月亮星座:', result.月亮星座, '(期望: 处女座)')
console.log('  太阳星座:', result.太阳星座)
console.log('  宫位制:', result.宫位制)
console.log('  Lahiri Ayanamsa:', result.Lahiri_Ayanamsa_度, '°')
console.log('  经度校正:', result.经度校正)
console.log('  太阳所在宫:', result.太阳所在宫, '| 月亮所在宫:', result.月亮所在宫)

const okAsc = result.上升星座 === '天蝎座'
const okMoon = result.月亮星座 === '处女座'
console.log('\n校验:', okAsc && okMoon ? '通过' : '未通过')
