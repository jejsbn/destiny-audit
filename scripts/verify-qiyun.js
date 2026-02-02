import { computeQiyunDayun } from '../src/utils/qiyun.js'

const r = computeQiyunDayun('2000-08-03', '15:15', '女')
console.log('2000-08-03 15:15 女 起运:', r.起运年龄, '顺逆:', r.顺逆)
console.log('大运[0]:', r.大运[0])
const ok = r.起运年龄 >= 8 && r.起运年龄 <= 11 && r.顺逆 === '逆'
process.exit(ok ? 0 : 1)
