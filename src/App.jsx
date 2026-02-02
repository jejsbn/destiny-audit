import './App.css'
import { useMemo, useState } from 'react'
import { Solar } from 'lunar-javascript'
import InputField from './components/InputField'
import ResultDisplay from './components/ResultDisplay'
import { ENGINES } from './constants/engines'
import { postChat, postChatJson } from './api'
import { generateTechnicalDraft, calculateBazi } from './utils/calculationEngine'
import { createLifecycleInterceptor } from './utils/lifecycle'

// 国家、省、市数据
const locationData = {
  中国: {
    北京: ['东城区', '西城区', '朝阳区', '丰台区', '石景山区', '海淀区', '门头沟区', '房山区', '通州区', '顺义区', '昌平区', '大兴区', '怀柔区', '平谷区', '密云区', '延庆区'],
    上海: ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '闵行区', '宝山区', '嘉定区', '浦东新区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区'],
    广东: ['广州', '深圳', '珠海', '汕头', '佛山', '韶关', '湛江', '肇庆', '江门', '茂名', '惠州', '梅州', '汕尾', '河源', '阳江', '清远', '东莞', '中山', '潮州', '揭阳', '云浮'],
    江苏: ['南京', '无锡', '徐州', '常州', '苏州', '南通', '连云港', '淮安', '盐城', '扬州', '镇江', '泰州', '宿迁'],
    浙江: ['杭州', '宁波', '温州', '嘉兴', '湖州', '绍兴', '金华', '衢州', '舟山', '台州', '丽水'],
    山东: ['济南', '青岛', '淄博', '枣庄', '东营', '烟台', '潍坊', '济宁', '泰安', '威海', '日照', '临沂', '德州', '聊城', '滨州', '菏泽'],
    四川: ['成都', '自贡', '攀枝花', '泸州', '德阳', '绵阳', '广元', '遂宁', '内江', '乐山', '南充', '眉山', '宜宾', '广安', '达州', '雅安', '巴中', '资阳'],
    湖北: ['武汉', '黄石', '十堰', '宜昌', '襄阳', '鄂州', '荆门', '孝感', '荆州', '黄冈', '咸宁', '随州', '恩施'],
    湖南: ['长沙', '株洲', '湘潭', '衡阳', '邵阳', '岳阳', '常德', '张家界', '益阳', '郴州', '永州', '怀化', '娄底', '湘西'],
    河南: ['郑州', '开封', '洛阳', '平顶山', '安阳', '鹤壁', '新乡', '焦作', '濮阳', '许昌', '漯河', '三门峡', '南阳', '商丘', '信阳', '周口', '驻马店', '济源'],
    福建: ['福州', '厦门', '莆田', '三明', '泉州', '漳州', '南平', '龙岩', '宁德'],
    安徽: ['合肥', '芜湖', '蚌埠', '淮南', '马鞍山', '淮北', '铜陵', '安庆', '黄山', '滁州', '阜阳', '宿州', '六安', '亳州', '池州', '宣城'],
    辽宁: ['沈阳', '大连', '鞍山', '抚顺', '本溪', '丹东', '锦州', '营口', '阜新', '辽阳', '盘锦', '铁岭', '朝阳', '葫芦岛'],
    河北: ['石家庄', '唐山', '秦皇岛', '邯郸', '邢台', '保定', '张家口', '承德', '沧州', '廊坊', '衡水'],
    陕西: ['西安', '铜川', '宝鸡', '咸阳', '渭南', '延安', '汉中', '榆林', '安康', '商洛'],
    江西: ['南昌', '景德镇', '萍乡', '九江', '新余', '鹰潭', '赣州', '吉安', '宜春', '抚州', '上饶'],
    重庆: ['万州区', '涪陵区', '渝中区', '大渡口区', '江北区', '沙坪坝区', '九龙坡区', '南岸区', '北碚区', '綦江区', '大足区', '渝北区', '巴南区', '黔江区', '长寿区', '江津区', '合川区', '永川区', '南川区', '璧山区', '铜梁区', '潼南区', '荣昌区', '开州区', '梁平区', '武隆区', '城口县', '丰都县', '垫江县', '忠县', '云阳县', '奉节县', '巫山县', '巫溪县', '石柱县', '秀山县', '酉阳县', '彭水县'],
    黑龙江: ['哈尔滨', '齐齐哈尔', '鸡西', '鹤岗', '双鸭山', '大庆', '伊春', '佳木斯', '七台河', '牡丹江', '黑河', '绥化', '大兴安岭'],
    云南: ['昆明', '曲靖', '玉溪', '保山', '昭通', '丽江', '普洱', '临沧', '楚雄', '红河', '文山', '西双版纳', '大理', '德宏', '怒江', '迪庆'],
    广西: ['南宁', '柳州', '桂林', '梧州', '北海', '防城港', '钦州', '贵港', '玉林', '百色', '贺州', '河池', '来宾', '崇左'],
    山西: ['太原', '大同', '阳泉', '长治', '晋城', '朔州', '晋中', '运城', '忻州', '临汾', '吕梁'],
    吉林: ['长春', '吉林', '四平', '辽源', '通化', '白山', '松原', '白城', '延边'],
    贵州: ['贵阳', '六盘水', '遵义', '安顺', '毕节', '铜仁', '黔西南', '黔东南', '黔南'],
    新疆: ['乌鲁木齐', '克拉玛依', '吐鲁番', '哈密', '昌吉', '博尔塔拉', '巴音郭楞', '阿克苏', '克孜勒苏', '喀什', '和田', '伊犁', '塔城', '阿勒泰', '石河子', '阿拉尔', '图木舒克', '五家渠', '北屯', '铁门关', '双河', '可克达拉', '昆玉', '胡杨河'],
    内蒙古: ['呼和浩特', '包头', '乌海', '赤峰', '通辽', '鄂尔多斯', '呼伦贝尔', '巴彦淖尔', '乌兰察布', '兴安盟', '锡林郭勒盟', '阿拉善盟'],
    海南: ['海口', '三亚', '三沙', '儋州', '五指山', '琼海', '文昌', '万宁', '东方', '定安', '屯昌', '澄迈', '临高', '白沙', '昌江', '乐东', '陵水', '保亭', '琼中'],
    宁夏: ['银川', '石嘴山', '吴忠', '固原', '中卫'],
    青海: ['西宁', '海东', '海北', '黄南', '海南', '果洛', '玉树', '海西'],
    西藏: ['拉萨', '日喀则', '昌都', '林芝', '山南', '那曲', '阿里'],
    香港: ['中西区', '湾仔区', '东区', '南区', '深水埗区', '油尖旺区', '九龙城区', '黄大仙区', '观塘区', '荃湾区', '屯门区', '元朗区', '北区', '大埔区', '沙田区', '西贡区', '离岛区'],
    澳门: ['花地玛堂区', '花王堂区', '望德堂区', '大堂区', '风顺堂区', '嘉模堂区', '路凼填海区', '圣方济各堂区'],
    台湾: ['台北', '新北', '桃园', '台中', '台南', '高雄', '基隆', '新竹', '嘉义', '宜兰', '花莲', '台东', '澎湖', '金门', '连江'],
  },
  其他: {
    其他: ['其他'],
  },
}

function App() {
  const [form, setForm] = useState(() => {
    const saved = localStorage.getItem('converge:lastForm')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        // ignore
      }
    }
    return {
      name: '',
      gender: '',
      birthDate: '',
      birthTime: '',
      country: '',
      province: '',
      city: '',
      question: '',
    }
  })

  const [result, setResult] = useState(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [flashingIndex, setFlashingIndex] = useState(-1)
  const [currentStep, setCurrentStep] = useState(null) // null | 'selecting' | 'preparing' | 'generating'
  const [aiAnalysis, setAiAnalysis] = useState('') // 存储流式解析结果
  const [technicalDraft, setTechnicalDraft] = useState(null) // 存储技术底稿

  const canSubmit = useMemo(() => {
    // 按钮启用条件：姓名、生日（日期和时间）、地点（国家、省、市）、提问都必须填写
    return (
      form.name.trim() &&
      form.birthDate &&
      form.birthTime &&
      form.country &&
      form.province &&
      form.city &&
      form.question.trim()
    )
  }, [form])

  // 获取当前国家下的省份列表
  const provinces = useMemo(() => {
    if (!form.country || !locationData[form.country]) return []
    return Object.keys(locationData[form.country])
  }, [form.country])

  // 获取当前省份下的城市列表
  const cities = useMemo(() => {
    if (!form.country || !form.province || !locationData[form.country]?.[form.province]) return []
    return locationData[form.country][form.province]
  }, [form.country, form.province])

  function setField(key, value) {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      // 级联选择：选择国家时清空省和市，选择省时清空市
      if (key === 'country') {
        next.province = ''
        next.city = ''
      } else if (key === 'province') {
        next.city = ''
      }
      localStorage.setItem('converge:lastForm', JSON.stringify(next))
      return next
    })
  }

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

  // 根据时辰转换为地支（子丑寅卯等）
  function getTimeZhi(hour, minute) {
    const totalMinutes = hour * 60 + minute
    const zhiIndex = Math.floor((totalMinutes + 30) / 120) % 12
    const zhiList = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
    return zhiList[zhiIndex]
  }

  async function handleAnalyze(e) {
    e.preventDefault()

    // 初始化状态
    setIsCalculating(true)
    setShowResult(false)
    setAiAnalysis('')
    setCurrentStep('selecting')

    try {
      // ========== 第一步：智能模式判定 ==========
      const modelSelectionResponse = await postChatJson([
        {
          role: 'system',
          content:
            '你是一个命理调度专家。根据用户问题，从 [ziwei(紫微斗数), bazi(生辰八字), western(西占), vedic(印占)] 中选出最适合的一种。仅返回 JSON：{"model": "key", "reason": "理由"}',
        },
        {
          role: 'user',
          content: form.question.trim(),
        },
      ])

      let modelResult
      try {
        const content = modelSelectionResponse.choices?.[0]?.message?.content || ''
        // 尝试解析 JSON（可能包含 markdown 代码块）
        const jsonMatch = content.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          modelResult = JSON.parse(jsonMatch[0])
        } else {
          modelResult = JSON.parse(content)
        }
      } catch (parseError) {
        console.error('解析模型选择结果失败:', parseError)
        // 默认使用 bazi
        modelResult = { model: 'bazi', reason: '解析失败，默认使用生辰八字' }
      }

      let selectedModel = modelResult.model || 'bazi'
      const q = form.question.trim()
      // 归一化常见笔误（紫薇→紫微），避免漏识别用户指定紫微斗数；自检时搜 "紫薇|ziwei" 确认覆盖
      const qNorm = q.replace(/紫薇/g, '紫微')

      // 用户明确指定测算方式 → 最高优先级，覆盖一切（含话题默认）
      const explicitMethodPatterns = [
        { model: 'bazi', keywords: ['用八字', '按八字', '八字算', '拿八字', '生辰八字算', '用生辰八字'] },
        { model: 'ziwei', keywords: ['用紫微', '按紫微', '紫微算', '紫微斗数', '紫微斗数算', '用紫微斗数'] },
        { model: 'western', keywords: ['用西占', '按西占', '西占算', '西洋占星', '用西洋占星'] },
        { model: 'vedic', keywords: ['用印占', '按印占', '印占算', '印度占星', '用印度占星', 'Prashna'] },
      ]
      const userExplicit = explicitMethodPatterns.find(({ keywords }) =>
        keywords.some((kw) => qNorm.includes(kw))
      )

      if (userExplicit) {
        selectedModel = userExplicit.model
        const methodNames = { bazi: '生辰八字', ziwei: '紫微斗数', western: '西洋占星', vedic: '印度占星' }
        modelResult = {
          ...modelResult,
          model: userExplicit.model,
          reason: `用户明确要求使用${methodNames[userExplicit.model]}测算`,
        }
      } else {
        const vedicTopicKeywords = ['桃花', '婚恋', '爱情', '感情', '事业']
        const useVedicForTopic = vedicTopicKeywords.some((kw) => q.includes(kw))
        if (useVedicForTopic && selectedModel !== 'vedic') {
          selectedModel = 'vedic'
          modelResult = {
            ...modelResult,
            model: 'vedic',
            reason: '桃花、婚恋、爱情、感情、事业类话题统一使用印度占星（Prashna）测算',
          }
        }
      }
      console.log('选定的模型:', selectedModel, '理由:', modelResult.reason)

      // ========== 第二步：特定模型数据准备 ==========
      setCurrentStep('preparing')

      let modelData = {}

      if (selectedModel === 'bazi') {
        const location = `${form.country}-${form.province}-${form.city}`
        const baziData = calculateBazi(
          form.birthDate,
          form.birthTime,
          form.gender,
          location
        )
        modelData = {
          type: 'bazi',
          user: {
            name: form.name.trim(),
            gender: form.gender,
            location,
          },
          birth: {
            date: form.birthDate,
            time: form.birthTime,
            solarYmdHms: baziData.solarYmdHms,
          },
          bazi: {
            year: baziData.八字.年柱,
            month: baziData.八字.月柱,
            day: baziData.八字.日柱,
            time: baziData.八字.时柱,
          },
          lunarInfo: baziData.lunarInfo,
        }
      } else if (selectedModel === 'ziwei') {
        // 紫微斗数：重点提取出生时辰（子丑寅卯等）
        const [y, m, d] = form.birthDate.split('-').map(Number)
        const [hh, mm] = form.birthTime.split(':').map(Number)
        const timeZhi = getTimeZhi(hh, mm)
        const solar = Solar.fromYmdHms(y, m, d, hh, mm, 0)
        const lunar = solar.getLunar()

        modelData = {
          type: 'ziwei',
          user: {
            name: form.name.trim(),
            gender: form.gender,
          },
          birth: {
            date: form.birthDate,
            time: form.birthTime,
            timeZhi, // 时辰地支
            lunarYmd: lunar.toString(),
          },
        }
      } else if (selectedModel === 'western') {
        // 西洋占星：提取精确的分钟和地理位置
        const [y, m, d] = form.birthDate.split('-').map(Number)
        const [hh, mm] = form.birthTime.split(':').map(Number)

        modelData = {
          type: 'western',
          user: {
            name: form.name.trim(),
          },
          birth: {
            date: form.birthDate,
            time: form.birthTime,
            datetime: `${form.birthDate}T${form.birthTime}:00`,
            location: {
              country: form.country,
              province: form.province,
              city: form.city,
            },
            // 精确到分钟的时间戳
            timestamp: new Date(`${form.birthDate}T${form.birthTime}:00`).getTime(),
          },
        }
      } else if (selectedModel === 'vedic') {
        // 印度占星：类似西洋占星，需要精确时间和地理位置
        const [y, m, d] = form.birthDate.split('-').map(Number)
        const [hh, mm] = form.birthTime.split(':').map(Number)

        modelData = {
          type: 'vedic',
          user: {
            name: form.name.trim(),
          },
          birth: {
            date: form.birthDate,
            time: form.birthTime,
            datetime: `${form.birthDate}T${form.birthTime}:00`,
            location: {
              country: form.country,
              province: form.province,
              city: form.city,
            },
            timestamp: new Date(`${form.birthDate}T${form.birthTime}:00`).getTime(),
          },
        }
      }

      // ========== 生成《技术底稿》==========
      // 使用专业库计算，生成结构化的技术底稿
      const draft = generateTechnicalDraft(selectedModel, modelData)
      setTechnicalDraft(draft)
      console.log('《技术底稿》已生成:', draft)

      // 保存基础结果用于显示
      if (modelData.bazi) {
        setResult({
          bazi: modelData.bazi,
          user: modelData.user,
        })
        setShowResult(true)
      }

      // ========== 第三步：大师结论生成 ==========
      setCurrentStep('generating')

      const modelNames = {
        bazi: '生辰八字',
        ziwei: '紫微斗数',
        western: '西洋占星',
        vedic: '印度占星',
      }

      const lifecycleCtx = createLifecycleInterceptor(form.birthDate, form.question.trim())

      const systemPrompt = `你是"人生逻辑建模专家"。基于专业天文历法库生成的《技术底稿》（数据真实不可篡改），进行逻辑建模和推导分析。

**禁令：** 仅基于【${modelNames[selectedModel]}】分析；禁止自行推算干支/星体/相位；禁止修改底稿；禁止提及 AI/DeepSeek/娱乐；禁用"观你八字""老夫"等陈旧词汇；禁用"1. 2. 3."分点列举；用 Markdown，排版松散有呼吸感。

**结构：** 全局一篇长文，自然段落换行。第一段：说明选择【${modelNames[selectedModel]}】原因，给出核心命理参数（八字：干支、五行、格局；占星：宫位、相位、上升；紫微：星曜、宫位），语感硬核专业冷峻。第二段及后续：将性格作为"驱动逻辑"嵌入具体事件，语气兼具顶级猎头的毒辣与心理咨询师的穿透力，用场景、行为、反应支撑（例："当 deadline 逼近你凌晨三点醒来反复检查邮件"而非"你容易焦虑"），每段一个逻辑转折，不生硬分点。

**常识过滤（必须执行）：** 依据目标流年实岁年龄动态调整，禁止与常识矛盾的表述。
${lifecycleCtx.常识过滤与年龄校验}

结合《技术底稿》和用户问题，输出一篇流畅长文：首段技术底气，后续丰富性与现实细节。`

      const userPrompt = `《技术底稿》（由专业天文历法库生成，数据真实且不可篡改）：\n${JSON.stringify(draft, null, 2)}\n\n【生命周期与年龄校验】目标流年 ${lifecycleCtx.目标流年} 年，流年实岁 ${lifecycleCtx.流年实岁} 岁，阶段 ${lifecycleCtx.生命周期阶段}。分析时须严格遵循系统提示中的常识过滤与年龄校验规则。\n\n用户问题：${form.question.trim()}\n\n模型选择信息：系统选择了【${modelNames[selectedModel]}】模型，选择原因：${modelResult.reason || '该模型在处理此类问题时权重最高'}`

      await postChat(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        {
          onChunk: (chunk) => {
            setAiAnalysis((prev) => prev + chunk)
          },
          onComplete: (completeText) => {
            setAiAnalysis(completeText)
            setIsCalculating(false)
            setCurrentStep(null)
          },
          onError: (error) => {
            console.error('AI 解析失败:', error)
            setAiAnalysis(`解析失败: ${error.message}`)
            setIsCalculating(false)
            setCurrentStep(null)
          },
        }
      )
    } catch (error) {
      console.error('分析过程出错:', error)
      alert(`分析失败: ${error.message}${error.status ? ` (状态码: ${error.status})` : ''}`)
      setIsCalculating(false)
      setCurrentStep(null)
    }
  }

  function onSubmit(e) {
    handleAnalyze(e)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <h1 className="brandTitle">
            合盘 <span className="brandEn">CONVERGE</span>
          </h1>
          <p className="brandSlogan">聚合四种命理模型，为您提供跨维度的精准洞察</p>
          <div className="engines">
            {ENGINES.map((engine, index) => (
              <div key={engine.name} className={`engineTag ${flashingIndex === index ? 'flashing' : ''}`}>
                [ {engine.name} ] {engine.description}
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="main">
        <form className="form" onSubmit={onSubmit}>
          <div className="formRowInline formRow2">
            <InputField
              type="text"
              value={form.name}
              onChange={(value) => setField('name', value)}
              placeholder="姓名"
              required
            />
            <InputField
              type="select"
              value={form.gender}
              onChange={(value) => setField('gender', value)}
              placeholder="性别"
              options={['男', '女', '其他']}
              required
            />
          </div>

          <div className="formRowInline formRow2">
            <InputField
              type="date"
              value={form.birthDate}
              onChange={(value) => setField('birthDate', value)}
              required
            />
            <InputField
              type="time"
              value={form.birthTime}
              onChange={(value) => setField('birthTime', value)}
              required
            />
          </div>

          <div className="formRowInline formRow3">
            <InputField
              type="select"
              value={form.country}
              onChange={(value) => setField('country', value)}
              placeholder="国家"
              options={Object.keys(locationData)}
              required
            />
            <InputField
              type="select"
              value={form.province}
              onChange={(value) => setField('province', value)}
              placeholder="省/直辖市"
              options={provinces}
              disabled={!form.country}
              required
            />
            <InputField
              type="select"
              value={form.city}
              onChange={(value) => setField('city', value)}
              placeholder="市/区"
              options={cities}
              disabled={!form.province}
              required
            />
          </div>

          <div className="formRow">
            <InputField
              type="textarea"
              value={form.question}
              onChange={(value) => setField('question', value)}
              placeholder="请在此描述您的困惑或愿景，AI 将结合四种模型为您精准拆解。"
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
            {currentStep && (
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 300 }}>
                {currentStep === 'selecting' && '1. 判定中 → 正在选择最适合的命理模型...'}
                {currentStep === 'preparing' && '2. 推演中 → 正在准备模型所需数据...'}
                {currentStep === 'generating' && '3. 解析中 → AI 大师正在生成结论...'}
              </div>
            )}
            <button
              className={`submitBtn ${canSubmit && !isCalculating ? 'submitBtnActive submitBtnReady' : ''}`}
              type="submit"
              disabled={!canSubmit || isCalculating}
            >
              {isCalculating
                ? currentStep === 'selecting'
                  ? '正在判定最佳模型...'
                  : currentStep === 'preparing'
                  ? '正在准备数据...'
                  : currentStep === 'generating'
                  ? '正在生成解析...'
                  : '计算中...'
                : '开启合盘分析'}
            </button>
          </div>
        </form>

        <ResultDisplay
          result={result}
          showResult={showResult}
          getWuXingFromGanZhi={getWuXingFromGanZhi}
          aiAnalysis={aiAnalysis}
          isGenerating={currentStep === 'generating'}
          technicalDraft={technicalDraft}
        />
      </main>
    </div>
  )
}

export default App
