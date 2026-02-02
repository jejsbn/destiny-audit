/**
 * 常识过滤与年龄校验（生命周期逻辑锁）
 * - 根据出生日期与目标流年计算实际年龄
 * - 情感/事业等事件的年龄约束与动态权重
 * - 提供通用拦截器，供所有分析模块（八字/紫微/西占/印占）调用
 */

const CURRENT_YEAR = new Date().getFullYear()

/**
 * 常识过滤拦截器：供所有分析模块调用，获取年龄校验后的规则与上下文。
 * 如 12 岁以下不测婚恋、13–22 岁不测职场等约束均由此统一产出。
 * @param {string} birthDate - "YYYY-MM-DD"
 * @param {string} question - 用户问题
 * @returns {{ 目标流年, 流年实岁, 生命周期阶段, 常识过滤与年龄校验 }}
 */
export function createLifecycleInterceptor(birthDate, question) {
  return buildLifecycleContext(birthDate, question)
}

/**
 * 从用户问题中解析目标流年（默认当前年）
 * 匹配如：2026年、2026 年、明年、今年、2027
 */
export function parseTargetYear(question) {
  if (!question || typeof question !== 'string') return CURRENT_YEAR
  const q = question.trim()
  const numMatch = q.match(/(\d{4})\s*年?/)
  if (numMatch) return parseInt(numMatch[1], 10)
  if (/明年/.test(q)) return CURRENT_YEAR + 1
  if (/今年/.test(q)) return CURRENT_YEAR
  return CURRENT_YEAR
}

/**
 * 计算在目标流年时的实岁年龄（以该年末计，已过生日）
 * @param {string} birthDate - "YYYY-MM-DD"
 * @param {number} targetYear
 */
export function ageAtYear(birthDate, targetYear) {
  const y = parseInt(birthDate.slice(0, 4), 10)
  if (targetYear < y) return 0
  if (targetYear === y) return 0
  return targetYear - y
}

/**
 * 生命周期阶段
 * @param {number} age
 * @returns {'0-12'|'13-22'|'23+'}
 */
export function lifecycleStage(age) {
  if (age <= 12) return '0-12'
  if (age <= 22) return '13-22'
  return '23+'
}

/**
 * 生成注入给模型的「常识过滤与年龄校验」规则文案
 * @param {number} age - 目标流年时的年龄
 * @param {number} targetYear
 */
export function getLifecycleRules(age, targetYear) {
  const stage = lifecycleStage(age)
  const rules = []

  rules.push(`【生命周期逻辑锁】目标流年 ${targetYear} 年时，求问者实岁 ${age} 岁，属「${stage}」阶段。在进行任何运势或事件预测前，必须遵守以下约束；违反即属逻辑错误。`)

  if (stage === '0-12') {
    rules.push('情感关系：严禁将本年龄段判定为「正式确定关系」「初恋」或「婚姻」窗口。若出现情感类星象/十神感应，一律重写为「受长辈宠爱」「性格萌芽」或「家庭氛围」相关表述。')
    rules.push('事业财运：严禁解释为「职场晋升」「创业成功」「独立投资」。一律重写为「学业表现」「兴趣萌发」或「家庭环境变动」。')
    rules.push('核心关注点：健康、家庭关系、基础性格形成。')
  } else if (stage === '13-22') {
    rules.push('情感关系：可谈及朦胧好感、同伴关系，但严禁将本年龄段断为「结婚」「订婚」等正式关系落定；若星象偏桃花，宜表述为「人际缘分」「自我认知」相关。')
    rules.push('事业财运：严禁「职场晋升」「创业成功」「独立投资」等表述。一律重写为「学业表现」「竞赛、升学」「兼职或实习初体验」「家庭经济环境变动」。')
    rules.push('核心关注点：学业、同伴关系、自我意识、志向萌芽。')
  } else {
    rules.push('情感关系：可全面解读婚恋、桃花、正缘等。')
    rules.push('事业财运：可全面解读职场、创业、投资等。')
    rules.push('核心关注点：职业发展、婚恋、独立财富、家庭责任等均可深度分析。')
  }

  rules.push('动态修正：根据上述年龄段调整关键词解释与事件权重，避免与常识冲突。')
  return rules.join('\n')
}

/**
 * 供 draft / prompt 使用的汇总对象
 * @param {string} birthDate - "YYYY-MM-DD"
 * @param {string} question
 */
export function buildLifecycleContext(birthDate, question) {
  const targetYear = parseTargetYear(question)
  const age = ageAtYear(birthDate, targetYear)
  const stage = lifecycleStage(age)
  return {
    目标流年: targetYear,
    流年实岁: age,
    生命周期阶段: stage,
    常识过滤与年龄校验: getLifecycleRules(age, targetYear),
  }
}
