import { calculateBazi } from '../src/utils/calculationEngine.js'

const location = '中国-宁夏-石嘴山'
const r = calculateBazi('1997-10-23', '07:00', '男', location)

console.log('1997-10-23 07:00 石嘴山 八字:', r.八字)
console.log('  时柱:', r.八字.时柱, '(期望: 乙卯)')
console.log('  日柱:', r.八字.日柱, '(戊子日 卯时 → 五虎遁 乙卯)')

const ok = r.八字.时柱 === '乙卯'
process.exit(ok ? 0 : 1)
