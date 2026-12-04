import { CATALOG } from './skillCatalog.js'

const KEY = 'trade-workbench-v1'

export const SOURCES = ['Google 搜索', 'Google Maps', 'LinkedIn', 'Alibaba', '展会', '朋友介绍', '其他']
export const STAGES = ['新线索', '已联系', '需求确认', '报价中', '谈判', '已成交']
export const GRADES = ['A', 'B', 'C']
export const TYPES = ['经销商', '工程商', '零售商', '品牌商', '其他']

const NOTE = '未配置实时模型调用。以下是按技能章节整理的结构化草稿，数字和结论都待核实，不能当作市场事实。'

export function shanghaiToday(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function weekday(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('zh-CN', { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, day)))
}

function addDays(iso, days) {
  const [year, month, day] = iso.split('-').map(Number)
  const next = new Date(Date.UTC(year, month - 1, day + days))
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, '0')}-${String(next.getUTCDate()).padStart(2, '0')}`
}

function daysBetween(fromIso, toIso) {
  const [fy, fm, fd] = fromIso.split('-').map(Number)
  const [ty, tm, td] = toIso.split('-').map(Number)
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86400000)
}

function uid(prefix) {
  return `${prefix}${Math.random().toString(36).slice(2, 8)}`
}

function emptyDb() {
  return { customers: [], followups: [], todos: [], reports: [] }
}

function readDb() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // 损坏的本地记录就重新铺示例。
  }
  const db = emptyDb()
  seed(db, shanghaiToday())
  writeDb(db)
  return db
}

function writeDb(db) {
  localStorage.setItem(KEY, JSON.stringify(db))
}

export function loadState() {
  return present(readDb())
}

export function resetState() {
  const db = emptyDb()
  seed(db, shanghaiToday())
  writeDb(db)
  return present(db)
}

export function createCustomer(input) {
  const db = readDb()
  const today = shanghaiToday()
  const customer = {
    id: uid('c'),
    name: requiredText(input.name, '客户名称'),
    country: requiredText(input.country, '国家'),
    contact: requiredText(input.contact, '联系人'),
    email: optionalEmail(input.email),
    source: requiredChoice(input.source, SOURCES, '来源'),
    type: requiredChoice(input.type || '经销商', TYPES, '类型'),
    grade: requiredChoice(input.grade, GRADES, '等级'),
    productNeed: requiredText(input.productNeed, '产品需求'),
    stage: '新线索',
    createdAt: today,
    nextFollowUp: addDays(today, 1),
  }
  db.customers.push(customer)
  writeDb(db)
  return { customer, state: present(db) }
}

export function patchCustomer(id, input) {
  const db = readDb()
  const customer = db.customers.find((item) => item.id === id)
  if (!customer) fail('找不到这个客户')
  if (input.stage !== undefined) customer.stage = requiredChoice(input.stage, STAGES, '阶段')
  if (input.grade !== undefined) customer.grade = requiredChoice(input.grade, GRADES, '等级')
  if (input.type !== undefined) customer.type = requiredChoice(input.type, TYPES, '类型')
  if (input.productNeed !== undefined) customer.productNeed = requiredText(input.productNeed, '产品需求')
  if (input.nextFollowUp !== undefined) customer.nextFollowUp = input.nextFollowUp || null
  writeDb(db)
  return { customer, state: present(db) }
}

export function addFollowup(id, input) {
  const db = readDb()
  const customer = db.customers.find((item) => item.id === id)
  if (!customer) fail('找不到这个客户')
  const content = requiredText(input.content, '跟进内容')
  const today = shanghaiToday()
  db.followups.push({ id: uid('f'), customerId: id, content, createdAt: today })
  customer.nextFollowUp = input.nextAt || null
  writeDb(db)
  return { state: present(db) }
}

export function patchTodo(id, input) {
  const db = readDb()
  const todo = db.todos.find((item) => item.id === id)
  if (!todo) fail('找不到这条待办')
  if (input.done !== undefined) todo.done = Boolean(input.done)
  writeDb(db)
  return { state: present(db) }
}

export function searchSkill(input) {
  const db = readDb()
  const query = requiredText(input.query, '问题')
  const routed = routeQuery(query, input.categoryId || null)
  if (!routed) fail('没有匹配的技能。可以点左侧类目，或换成「这个品怎么定价」「给这个客户出报价」。')
  const customer = input.customerId ? db.customers.find((item) => item.id === input.customerId) : null
  if (input.customerId && !customer) fail('找不到要关联的客户')
  const report = buildReport({ query, category: routed.category, customer, via: routed.via, matched: routed.matched })
  db.reports.push(report)
  writeDb(db)
  return { report, state: present(db) }
}

function present(db) {
  const today = shanghaiToday()
  const customers = db.customers.map((customer) => ({
    ...customer,
    type: customer.type || '其他',
    lastContactAt: lastContact(customer.id, db.followups),
    followCount: db.followups.filter((item) => item.customerId === customer.id).length,
  }))
  const reminders = []
  for (const customer of customers) {
    const age = daysBetween(customer.createdAt, today)
    if (customer.followCount === 0 && age >= 1) {
      reminders.push({
        id: `new-${customer.id}`,
        type: 'new-customer',
        customerId: customer.id,
        title: `新客户次日跟进：${customer.name}`,
        reason: '新客户 1 天内需首次跟进',
        due: addDays(customer.createdAt, 1),
      })
    }
    if (customer.grade === 'A') {
      const last = customer.lastContactAt || customer.createdAt
      const silent = daysBetween(last, today)
      if (silent >= 7) {
        reminders.push({
          id: `silent-${customer.id}`,
          type: 'a-silent',
          customerId: customer.id,
          title: `A级已静默 ${silent} 天：${customer.name}`,
          reason: 'A级客户 7 天无跟进',
          due: addDays(last, 7),
        })
      }
    }
  }
  const newIds = new Set(reminders.filter((item) => item.type === 'new-customer').map((item) => item.customerId))
  const scheduled = customers
    .filter((customer) => customer.nextFollowUp && customer.nextFollowUp <= today)
    .filter((customer) => !(newIds.has(customer.id) && customer.nextFollowUp === addDays(customer.createdAt, 1)))
    .map((customer) => ({
      id: `due-${customer.id}`,
      type: 'scheduled',
      customerId: customer.id,
      title: `到期跟进：${customer.name}`,
      reason: '计划跟进日已到',
      due: customer.nextFollowUp,
    }))
  const openTodos = db.todos.filter((todo) => !todo.done && todo.due <= today).map((todo) => ({
    id: todo.id,
    type: 'todo',
    customerId: todo.customerId,
    title: todo.title,
    reason: '手工待办',
    due: todo.due,
    todo: true,
  }))
  const todayItems = [...reminders, ...scheduled, ...openTodos].sort((a, b) => a.due.localeCompare(b.due))
  const month = today.slice(0, 7)
  return {
    today,
    meta: { sources: SOURCES, stages: STAGES, grades: GRADES, types: TYPES },
    customers,
    followups: db.followups,
    todos: db.todos,
    reports: [...db.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    categories: CATALOG,
    reminders,
    todayItems,
    stats: {
      total: customers.length,
      newThisMonth: customers.filter((customer) => customer.createdAt.startsWith(month)).length,
      dueCount: todayItems.length,
      aCount: customers.filter((customer) => customer.grade === 'A').length,
      wonCount: customers.filter((customer) => customer.stage === '已成交').length,
      sourceMix: SOURCES.map((source) => ({ label: source, count: customers.filter((customer) => customer.source === source).length })),
      funnel: STAGES.map((stage) => ({ label: stage, count: customers.filter((customer) => customer.stage === stage).length })),
      gradeMix: GRADES.map((grade) => ({ label: `${grade}级`, count: customers.filter((customer) => customer.grade === grade).length })),
      typeMix: TYPES.map((type) => ({ label: type, count: customers.filter((customer) => customer.type === type).length })),
    },
  }
}

function lastContact(customerId, followups) {
  const dates = followups.filter((item) => item.customerId === customerId).map((item) => item.createdAt).sort()
  return dates.at(-1) || null
}

function routeQuery(query, forcedId) {
  if (forcedId) {
    const category = CATALOG.find((item) => item.id === forcedId)
    if (!category) fail('未知类目')
    return { category, matched: scoreQuery(query, category.keywords).matched, via: 'category' }
  }
  let best = null
  for (const category of CATALOG) {
    const hit = scoreQuery(query, category.keywords)
    if (hit.score <= 0) continue
    const longer = best && hit.matched.join('').length > best.matched.join('').length
    if (!best || hit.score > best.score || (hit.score === best.score && longer)) {
      best = { category, matched: hit.matched, score: hit.score, via: 'keyword' }
    }
  }
  return best
}

function buildReport({ query, category, customer, via, matched }) {
  const ctx = {
    query: query.trim(),
    customer,
    product: customer?.productNeed || '提问里的品类（灯具、家居或消费电子等待确认）',
    place: customer?.country || '未指定国家',
    who: customer ? `${customer.name}（${customer.country}，${customer.contact}）` : '未关联客户',
  }
  return {
    id: `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    query: ctx.query,
    categoryId: category.id,
    categoryLabel: category.label,
    skillFolder: category.folder,
    skillTitle: category.title,
    via,
    matchedKeywords: matched,
    kind: category.kind,
    customerId: customer?.id || null,
    liveModel: false,
    note: NOTE,
    highlights: highlightsFor(category.kind, ctx),
    sections: (category.sections || []).map((section) => ({
      heading: section.heading,
      level: section.level,
      bullets: bulletsFor(section.heading, ctx),
    })),
    createdAt: new Date().toISOString(),
  }
}

function scoreQuery(query, keywords) {
  const text = query.toLowerCase()
  const used = []
  const matched = []
  let score = 0
  for (const keyword of [...keywords].sort((a, b) => b.length - a.length)) {
    const needle = keyword.toLowerCase()
    const at = text.indexOf(needle)
    if (at < 0) continue
    const end = at + needle.length
    if (used.some(([start, stop]) => at < stop && end > start)) continue
    used.push([at, end])
    matched.push(keyword)
    score += needle.length * needle.length
  }
  return { score, matched }
}

function requiredText(value, label) {
  const text = String(value || '').trim()
  if (!text) fail(`请填写${label}`)
  return text
}

function requiredChoice(value, options, label) {
  const text = String(value || '').trim()
  if (!options.includes(text)) fail(`${label}不在可选范围内`)
  return text
}

function optionalEmail(value) {
  const text = String(value || '').trim()
  if (!text) return ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) fail('邮箱格式不对')
  return text
}

function fail(message) {
  throw new Error(message)
}

function seed(db, today) {
  const day = (offset) => addDays(today, offset)
  db.customers = [
    ['c1', 'Nordic Light House AB', '瑞典', 'Anna Lindqvist', 'anna.lindqvist@nordiclighthouse.example', 'LinkedIn', '经销商', 'A', 'LED 吊灯与餐厅灯，北欧简约款', '谈判', day(-45), day(5)],
    ['c2', 'Gulf Living Trading LLC', '阿联酋', 'Ahmed Al-Farsi', 'ahmed@gulfliving.example', 'Alibaba', '工程商', 'A', '酒店工程筒灯与灯带', '报价中', day(-30), null],
    ['c3', 'BrightNest Inc', '美国', 'James Carter', 'james.carter@brightnest.example', 'Google 搜索', '品牌商', 'B', '智能球泡与灯带', '需求确认', day(-3), today],
    ['c4', 'CasaLuz Importadora', '墨西哥', 'María Gómez', 'maria@casaluz.example', '展会', '经销商', 'B', '装饰台灯与壁灯', '已联系', day(-18), today],
    ['c5', 'Tokyo Home Supply', '日本', 'Kenji Sato', 'kenji.sato@tokyohome.example', '朋友介绍', '零售商', 'A', '实木边几与台灯', '已成交', day(-80), day(14)],
    ['c6', 'EuroSocket GmbH', '德国', 'Lukas Weber', 'lukas.weber@eurosocket.example', 'Google Maps', '经销商', 'C', '旅行转换插头', '新线索', day(-1), today],
    ['c7', 'Maple & Beam', '加拿大', 'Sophie Tremblay', 'sophie@maplebeam.example', 'LinkedIn', '零售商', 'B', '实木家居与收纳', '需求确认', day(-2), day(4)],
    ['c8', 'Desert Glow Trading', '沙特', 'Faisal Al-Harbi', 'faisal@desertglow.example', 'Alibaba', '工程商', 'A', '太阳能庭院灯', '报价中', day(-22), null],
    ['c9', 'Han River Living', '韩国', 'Min-jun Park', 'minjun@hanriverliving.example', '展会', '品牌商', 'B', '空气炸锅与厨房小家电', '新线索', day(-1), today],
    ['c10', 'Lisbon Casa', '葡萄牙', 'Inês Costa', 'ines@lisboncasa.example', '其他', '零售商', 'C', '家居香薰机与小型家电', '已联系', day(-15), day(2)],
  ].map(([id, name, country, contact, email, source, type, grade, productNeed, stage, createdAt, nextFollowUp]) => ({
    id, name, country, contact, email, source, type, grade, productNeed, stage, createdAt, nextFollowUp,
  }))
  db.followups = [
    ['f1', 'c1', '发了北欧简约款吊灯目录和餐厅灯尺寸图。', day(-20)],
    ['f2', 'c1', 'Anna 在比三家交期，关心 3000K 和可调光。', day(-2)],
    ['f3', 'c2', '酒店项目约 1200 套筒灯，已发 FOB 深圳阶梯表，单价等核价后才能定。', day(-10)],
    ['f4', 'c3', 'James 要确认色温和智能协议，认证文件还没要到。', day(-1)],
    ['f5', 'c4', '展会交换名片，约了视频看台灯系列。', day(-6)],
    ['f6', 'c5', '首单边几和台灯已出货，Kenji 在问补单窗口。', day(-6)],
    ['f7', 'c7', 'Sophie 要白胚和涂装两套成本，包装是否中性还没定。', day(-2)],
    ['f8', 'c8', 'Faisal 在看庭院灯的当地认证，报价先停在条款。', day(-15)],
    ['f9', 'c10', 'Inês 先看香薰机容量和插头规格，小家电放第二步。', day(-4)],
  ].map(([id, customerId, content, createdAt]) => ({ id, customerId, content, createdAt }))
  db.todos = [
    { id: 't1', title: '给 CasaLuz 发视频会议链接', due: today, done: false, customerId: 'c4' },
    { id: 't2', title: '整理灯具认证待确认项，先不写成已通过', due: today, done: false, customerId: null },
    { id: 't3', title: '补 Nordic Light House 的形式发票字段', due: day(2), done: false, customerId: 'c1' },
  ]
  db.reports = []
}

function highlightsFor(kind, ctx) {
  if (kind === 'market') {
    return [
      { title: '份额', paragraphs: ['这是口径，不是已核验份额。没有平台或海关来源之前，不写百分比。', `市场：${ctx.place}。品类：${ctx.product}。`, '待回填三列：品牌款、工厂白牌、本地卖家。'] },
      { title: '趋势', paragraphs: ['没有接趋势接口，不画曲线，也不写正在增长。', '待回填：近 12 个月方向（升 / 平 / 降）、旺季月份。', `提问：${ctx.query}。`] },
      { title: '竞争', paragraphs: ['只记页面上看得到的东西：价格带、评分门槛、配送方式、是否本地仓。', '建议先抓 5 个同类在售链接。不估计销量。', `对象：${ctx.who}。`] },
    ]
  }
  if (kind === 'pricing') {
    return [{
      title: '价格建议',
      paragraphs: ['按竞品定价技能写结构。不调用外部价格接口，成本没填就不写单价。', `品类：${ctx.product}。市场：${ctx.place}。`],
      pre: ['1. 成本底线（待填）', '   出厂价 + 包材 + 内陆运费 + 出口杂费 + 国际运费分摊 + 佣金或平台费', '2. 情景毛利（假设，不是承诺）', '   保守 20% / 主推 30% / 高配 40%', '   主推售价 ≈ 成本底线 / (1 - 0.30)，底线填上之后才能算', '3. 对外怎么拆：引流款 / 主推款 / 高配，B2B 用 500 / 1000 / 3000 阶梯', '4. 还没核验：竞品可见标价、关税、认证、汇率、贸易术语'].join('\n'),
    }]
  }
  if (kind === 'quote') {
    return [{
      title: '报价草稿',
      paragraphs: ['可复制后改。单价全部留空，确认成本前不能外发。'],
      pre: ['报价草稿（非正式，未核价）', '', `致：${ctx.customer?.contact || '[联系人]'} / ${ctx.customer?.name || '[客户公司]'}`, `国家：${ctx.place}`, `产品：${ctx.product}`, '贸易术语：FOB [起运港待填]', '币种：USD', '数量阶梯：', '- 500 pcs：USD [待填] / pc', '- 1,000 pcs：USD [待填] / pc', '- 3,000 pcs：USD [待填] / pc', '交期：收到定金后 [待填] 天', '付款：30% T/T 定金，70% 见提单副本（可改）', '有效期：7 天', '不含：目的港关税、进口认证、目的港送货'].join('\n'),
    }]
  }
  if (kind === 'packaging') {
    return [{
      title: '设计备注',
      paragraphs: ['技能库没有单独的出口外箱规范。下面是草稿结构，不是实测工艺。', `目的地：${ctx.place}。品类：${ctx.product}。`],
      pre: ['销售包装', '- 正面：品名、一句话用途、主色（待确认）', '- 侧面：规格、材质、条码', '- 认证标志：未核实前不印', '', '外箱唛头：品名 / 数量 / 毛重 / 净重 / 尺寸 / 目的港 / 箱号', '印刷：四色。是否中性包装待确认。'].join('\n'),
    }]
  }
  if (kind === 'competitor') {
    return [{ title: '对比要记的字段', paragraphs: ['不编竞争对手名单，也不写份额。', '每个链接只记：变体、可见标价、运费、评分、配送、抓取日期。', `对象：${ctx.who}。品类：${ctx.product}。`] }]
  }
  if (kind === 'outreach') {
    const first = ctx.customer?.contact?.split(/\s+/)[0] || '[Name]'
    return [
      { title: '触达节奏', paragraphs: ['第 1 封只确认需求还在不在。', '第 3 天补一个具体问题：数量、认证或包装。', '第 7 天给下一步，或者停下。'] },
      { title: '开发信草稿', paragraphs: ['英文可改。不要连同空白单价一起发出。'], pre: [`Subject: Follow-up for ${ctx.customer?.name || '[Company]'}`, '', `Hello ${first},`, '', `I am writing about: ${ctx.product}.`, 'If this is still on your sourcing list, tell me the quantity and the spec you care about.', 'Unit prices stay blank until costing is confirmed.', '', '[签名 / 工厂名 / 电话待补]'].join('\n') },
    ]
  }
  return [{
    title: '刊登草稿',
    paragraphs: ['按平台字数和类目再改。未核实的认证不要写进标题。'],
    pre: [`标题：${ctx.product}，加上关键规格和使用场景 [规格待填]`, '', '五点：', '1. 用途 [待填]', '2. 规格 [待填]', '3. 包装 [待填]', '4. 适配地区（认证未核实就不要写）', '5. 质保口径 [待填]'].join('\n'),
  }]
}

function bulletsFor(heading, ctx) {
  const h = heading.toLowerCase()
  const base = `提问「${ctx.query}」。对象：${ctx.who}。品类：${ctx.product}。`
  if (/evidence|scope|输入|已知|原则|collection/.test(h)) return [base, '已有的只有工作台里的客户字段。成本、链接、认证、税率都算未知。']
  if (/comparable|offer|竞品|competition|竞争|matrix|review/.test(h)) return [base, `待收集 ${ctx.place} 市场 5 个同类链接。不估计销量，不写份额百分比。`]
  if (/guardrail|economic|经济|profit|成本|margin/.test(h)) return [base, '底线 = 出厂 + 包材 + 内陆 + 国际运费分摊 + 佣金。底线未填时不输出单价。']
  if (/price|定价|architecture|executive|recommendation|价值/.test(h)) return [base, '结构：引流 / 主推 / 高配，再加数量阶梯。数字等成本表回填。']
  if (/trend|demand|intelligence|季节|season/.test(h)) return [base, '趋势只留口径：近 12 个月方向和旺季。没有趋势接口，不写升降结论。']
  if (/share|份额|market|opportunity|scoring/.test(h)) return [base, '份额口径：品牌款、工厂白牌、本地卖家。百分比等有来源后再填。']
  if (/packag|包装|brand|capabilit|output|输出/.test(h)) return [base, '销售包装写清品名和规格。外箱唛头待填。认证标未核实不印。']
  if (/title|bullet|description|listing|keyword|刊登/.test(h)) return [base, '标题写品类、规格和场景。五点写用途，不堆无关热词。']
  if (/邮件|cadence|触达|节奏/.test(h)) return [base, '第一封只确认需求是否仍在。第 3 天和第 7 天各换一个问题。']
  return [base, '本节按技能标题留出结构，正式对外前需要改写。未接入实时资料。']
}
