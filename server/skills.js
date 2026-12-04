import fs from 'node:fs'
import path from 'node:path'

export const SKILL_ROOT = process.env.SKILL_ROOT || '/cursor/stores/user/skills'

const MODEL_KEY_NAMES = [
  'OPENAI_API_KEY',
  'ANTHROPIC_API_KEY',
  'AZURE_OPENAI_API_KEY',
  'GEMINI_API_KEY',
  'GOOGLE_API_KEY',
  'OPENROUTER_API_KEY',
  'MISTRAL_API_KEY',
  'MODEL_API_KEY',
]

export const CATEGORIES = [
  {
    id: 'market',
    label: '选品与市场调查',
    folder: 'amazon-product-research',
    kind: 'market',
    blurb: '看需求、份额口径、趋势和竞争，不把猜测写成市场事实。',
    example: '灯具市场调查，看份额和趋势',
    keywords: ['选品', '市场调查', '市场调研', '市场份额', '份额', '趋势', '品类', '市场'],
  },
  {
    id: 'competitor',
    label: '竞争对手',
    folder: 'amazon-competitor-analysis',
    kind: 'competitor',
    blurb: '对比可见标价、页面和评价，不估计对方销量。',
    example: '智能球泡的竞争对手怎么比',
    keywords: ['竞争对手', '竞品', '对标', '对手分析', '竞争分析'],
  },
  {
    id: 'packaging',
    label: '外包装',
    folder: 'ecommerce-skills/skills/etsy-shop-branding',
    kind: 'packaging',
    blurb: '销售包装和外箱唛头的设计备注。技能库没有单独的出口纸箱规范。',
    example: '这个台灯的外包装怎么设计',
    keywords: ['外包装', '包装设计', '彩盒', '纸箱', '唛头', '包材', '包装'],
  },
  {
    id: 'pricing',
    label: '定价',
    folder: 'ecommerce-skills/skills/competitive-pricing-strategy',
    kind: 'pricing',
    blurb: '先锁成本底线，再谈引流、主推和高配。没有成本就不写单价。',
    example: '这个品怎么定价',
    keywords: ['怎么定价', '定价', '售价', '价格建议', '定个价', '怎么卖'],
  },
  {
    id: 'quote',
    label: '报价与谈判',
    folder: 'export-sales-proposal',
    kind: 'quote',
    blurb: '一版可改的报价草稿：术语、阶梯、交期、付款、有效期。',
    example: '给这个客户出报价',
    keywords: ['报价单', '报价', '谈判', '形式发票', 'proforma', '条款'],
  },
  {
    id: 'outreach',
    label: '跟进与开发信',
    folder: 'export-outreach-cadence',
    kind: 'outreach',
    blurb: '开发信和后续三封的节奏，不做成群发模板。',
    example: '给这个客户写一封开发信',
    keywords: ['开发信', '跟进邮件', '冷邮件', '触达', 'linkedin'],
  },
  {
    id: 'listing',
    label: '店铺与刊登',
    folder: 'amazon-listing-optimization',
    kind: 'listing',
    blurb: '标题、五点和描述的结构，认证未核实的不写进标题。',
    example: '给这款庭院灯写刊登标题',
    keywords: ['刊登', 'listing', '五点', '商品页', '标题', '店铺'],
  },
]

const SKIP_HEADING = /install|usage example|^usage$|prerequisite|related skill|nexscope|best practice|^status$|limitation|参考资料|^critical|handoff|integration/i

export function modelStatus() {
  const configured = MODEL_KEY_NAMES.some((name) => {
    const value = process.env[name]
    return typeof value === 'string' && value.trim().length > 0
  })
  const note = configured
    ? '本机有模型密钥，但本工作台不调用外部接口。以下是按技能章节整理的结构化草稿，数字和结论都待核实。'
    : '未配置实时模型调用。以下是按技能章节整理的结构化草稿，数字和结论都待核实，不能当作市场事实。'
  return { configured, note }
}

export function skillFile(category) {
  return path.join(SKILL_ROOT, category.folder, 'SKILL.md')
}

export function readSkill(category) {
  const file = skillFile(category)
  if (!fs.existsSync(file)) {
    return { file, available: false, title: '', headings: [], sections: [] }
  }
  const raw = fs.readFileSync(file, 'utf8')
  const body = stripFrontmatter(raw)
  const title = (body.match(/^#\s+(.+)$/m) || [null, category.folder])[1].trim()
  const parsed = parseSkill(body)
  const headings = parsed.outside.filter((item) => !item.skip)
  return {
    file,
    available: true,
    title: cleanHeading(title),
    headings,
    sections: pickSections(parsed),
  }
}

export function categoryMeta(category) {
  const skill = readSkill(category)
  return {
    id: category.id,
    label: category.label,
    folder: category.folder,
    kind: category.kind,
    blurb: category.blurb,
    example: category.example,
    title: skill.title,
    available: skill.available,
  }
}

export function routeQuery(query, forcedId) {
  const text = String(query || '').trim()
  if (forcedId) {
    const category = CATEGORIES.find((item) => item.id === forcedId)
    if (!category) {
      const error = new Error('未知类目')
      error.status = 400
      throw error
    }
    return { category, matched: matchedKeywords(text, category.keywords), via: 'category' }
  }
  let best = null
  for (const category of CATEGORIES) {
    const hit = scoreQuery(text, category.keywords)
    if (hit.score <= 0) continue
    const longer = best && hit.matched.join('').length > best.matched.join('').length
    if (!best || hit.score > best.score || (hit.score === best.score && longer)) {
      best = { category, matched: hit.matched, score: hit.score, via: 'keyword' }
    }
  }
  return best
}

export function buildReport({ query, category, customer, via, matched }) {
  const skill = readSkill(category)
  const { configured, note } = modelStatus()
  const ctx = {
    query: query.trim(),
    customer,
    product: customer?.productNeed || '提问里的品类（灯具、家居或消费电子等待确认）',
    place: customer?.country || '未指定国家',
    who: customer ? `${customer.name}（${customer.country}，${customer.contact}）` : '未关联客户',
  }
  if (!skill.available) {
    const error = new Error(`读不到技能文件：${category.folder}`)
    error.status = 500
    throw error
  }
  return {
    id: `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    query: ctx.query,
    categoryId: category.id,
    categoryLabel: category.label,
    skillFolder: category.folder,
    skillTitle: skill.title,
    skillFile: skill.file,
    via,
    matchedKeywords: matched,
    kind: category.kind,
    customerId: customer?.id || null,
    liveModel: false,
    modelConfigured: configured,
    note,
    highlights: highlightsFor(category.kind, ctx),
    sections: skill.sections.map((section) => ({
      heading: section.text,
      level: section.level,
      bullets: bulletsFor(section.text, ctx),
    })),
    createdAt: new Date().toISOString(),
  }
}

function highlightsFor(kind, ctx) {
  if (kind === 'market') {
    return [
      {
        title: '份额',
        paragraphs: [
          '这是口径，不是已核验份额。没有平台或海关来源之前，不写百分比。',
          `市场：${ctx.place}。品类：${ctx.product}。`,
          '待回填三列：品牌款、工厂白牌、本地卖家，各占可见供给的哪一档（高 / 中 / 低，或留空）。',
        ],
      },
      {
        title: '趋势',
        paragraphs: [
          '没有接趋势接口，不画曲线，也不写“正在增长”。',
          '待回填：近 12 个月方向（升 / 平 / 降）、旺季月份、是否受装修季或礼品季带动。',
          `记录日期按工作台当天。提问：${ctx.query}。`,
        ],
      },
      {
        title: '竞争',
        paragraphs: [
          '只记页面上看得到的东西：价格带、评分门槛、配送方式、是否本地仓。',
          '建议先抓 5 个同类在售链接，写上抓取日期。不估计销量，不编品牌名单。',
          `对象：${ctx.who}。`,
        ],
      },
    ]
  }
  if (kind === 'pricing') {
    return [
      {
        title: '价格建议',
        paragraphs: [
          '按竞品定价技能写结构。不调用外部价格接口，成本没填就不写单价。',
          `品类：${ctx.product}。市场：${ctx.place}。`,
        ],
        pre: [
          '1. 成本底线（待填）',
          '   出厂价 + 包材 + 内陆运费 + 出口杂费 + 国际运费分摊 + 佣金或平台费',
          '2. 情景毛利（假设，不是承诺）',
          '   保守 20% / 主推 30% / 高配 40%',
          '   主推售价 ≈ 成本底线 / (1 - 0.30)，底线填上之后才能算',
          '3. 对外怎么拆',
          '   引流款 / 主推款 / 高配或工程款',
          '   B2B 用 500 / 1000 / 3000 阶梯，不和零售指导价混在一列',
          '4. 还没核验',
          '   竞品可见标价、关税、认证、汇率、贸易术语',
        ].join('\n'),
      },
    ]
  }
  if (kind === 'quote') {
    const name = ctx.customer?.contact || '[联系人]'
    const company = ctx.customer?.name || '[客户公司]'
    return [
      {
        title: '报价草稿',
        paragraphs: ['可复制后改。单价全部留空，确认成本前不能外发。'],
        pre: [
          '报价草稿（非正式，未核价）',
          '',
          `致：${name} / ${company}`,
          `国家：${ctx.place}`,
          `产品：${ctx.product}`,
          '贸易术语：FOB [起运港待填]',
          '币种：USD',
          '数量阶梯：',
          '- 500 pcs：USD [待填] / pc',
          '- 1,000 pcs：USD [待填] / pc',
          '- 3,000 pcs：USD [待填] / pc',
          '样品：费用与运费待确认；首单能否抵扣待写明',
          '交期：收到定金后 [待填] 天',
          '付款：30% T/T 定金，70% 见提单副本（可改）',
          '有效期：7 天',
          '不含：目的港关税、进口认证、目的港送货',
        ].join('\n'),
      },
    ]
  }
  if (kind === 'packaging') {
    return [
      {
        title: '设计备注',
        paragraphs: [
          '选用技能的说明里包含包装。目录里没有单独的出口外箱规范，下面是草稿结构，不是实测工艺。',
          `目的地语言按 ${ctx.place} 准备。品类：${ctx.product}。`,
        ],
        pre: [
          '销售包装',
          '- 正面：品名、一句话用途、主色（待客户确认）',
          '- 侧面：规格、材质、条码',
          '- 认证标志：未核实前不印',
          '',
          '外箱',
          '- 瓦楞层数与装箱数量待填',
          '- 唛头：品名 / 数量 / 毛重 / 净重 / 尺寸 / 目的港 / 箱号',
          '- 易碎、向上、防潮按实际加，不默认全印',
          '',
          '印刷：四色。条码放背面右下。是否中性包装待确认。',
        ].join('\n'),
      },
    ]
  }
  if (kind === 'competitor') {
    return [
      {
        title: '对比要记的字段',
        paragraphs: [
          '不编竞争对手名单，也不写份额。',
          '每个链接只记：变体、可见标价、是否含运费、评分与评价数、配送、抓取日期。',
          `对象：${ctx.who}。品类：${ctx.product}。`,
        ],
      },
    ]
  }
  if (kind === 'outreach') {
    const first = ctx.customer?.contact?.split(/\s+/)[0] || '[Name]'
    const company = ctx.customer?.name || '[Company]'
    return [
      {
        title: '触达节奏',
        paragraphs: [
          '第 1 封只确认需求还在不在。',
          '第 3 天补一个具体问题：数量、认证或包装。',
          '第 7 天给下一步，或者停下。不要三封抄同一段。',
        ],
      },
      {
        title: '开发信草稿',
        paragraphs: ['英文可改。不要连同空白单价一起发出。'],
        pre: [
          `Subject: Follow-up for ${company}`,
          '',
          `Hello ${first},`,
          '',
          `I am writing about: ${ctx.product}.`,
          'If this is still on your sourcing list, tell me the quantity and the spec you care about (size, certification, packing).',
          'I can then send a one-page quote. Unit prices stay blank until costing is confirmed.',
          '',
          'Would a short call this week be useful?',
          '',
          '[签名 / 工厂名 / 电话待补]',
        ].join('\n'),
      },
    ]
  }
  const product = ctx.product
  return [
    {
      title: '刊登草稿',
      paragraphs: ['按平台字数和类目再改。未核实的认证不要写进标题。'],
      pre: [
        `标题：${product}，加上关键规格和使用场景 [规格待填]`,
        '',
        '五点：',
        '1. 用途 — 放在什么空间、解决什么问题 [待填]',
        '2. 规格 — 尺寸、功率或容量、材质、接口 [待填]',
        '3. 包装 — 销售包装与外箱数量 [待填]',
        '4. 适配 — 电压、适用地区（认证未核实就不要写型号）',
        '5. 售后 — 质保和备件口径 [待填]',
        '',
        '描述：先写使用场景，再写规格，最后写包装和交期。',
      ].join('\n'),
    },
  ]
}

function bulletsFor(heading, ctx) {
  const h = heading.toLowerCase()
  const base = `提问「${ctx.query}」。对象：${ctx.who}。品类：${ctx.product}。`
  if (/evidence|scope|输入|已知|原则|collection/.test(h)) {
    return [
      base,
      '已有的只有工作台里的客户字段。成本、链接、认证、税率都算未知。',
      '假设会标明。未知不补造成交数字。',
    ]
  }
  if (/comparable|offer|竞品|competition|竞争|matrix|performance|listing quality|review/.test(h)) {
    return [
      base,
      `待收集 ${ctx.place} 市场 5 个同类链接：变体、可见标价、运费、评分、抓取日期。`,
      '不估计销量，不写份额百分比。',
    ]
  }
  if (/guardrail|unit economic|经济|profit|成本|margin/.test(h)) {
    return [
      base,
      '底线 = 出厂 + 包材 + 内陆 + 国际运费分摊 + 佣金或平台费。',
      '底线未填时，不输出单价。',
    ]
  }
  if (/price|定价|architecture|executive|recommendation|价值/.test(h)) {
    return [
      base,
      '结构：引流 / 主推 / 高配，再加 500、1000、3000 的阶梯。',
      '主推情景毛利先按 30% 列公式，数字等成本表回填。',
    ]
  }
  if (/trend|demand|market intelligence|季节|season|intelligence/.test(h)) {
    return [
      base,
      '趋势只留口径：近 12 个月方向、旺季月份、是否礼品季拉动。',
      '没有趋势接口，不写升降结论。',
    ]
  }
  if (/share|份额|market entry|opportunity|scoring|market/.test(h)) {
    return [
      base,
      '份额口径：品牌款、工厂白牌、本地卖家的可见供给。',
      '百分比等有来源后再填。',
    ]
  }
  if (/packag|包装|brand|visual|image|banner|capabilit/.test(h)) {
    return [
      base,
      '销售包装写清品名、一句用途、规格、语言（英语 + 目的国）。',
      '外箱唛头：品名、数量、毛净重、尺寸、目的港、箱号。认证标未核实不印。',
    ]
  }
  if (/title|bullet|description|listing|keyword|刊登|搜索/.test(h)) {
    return [
      base,
      '标题草稿：品类 + 关键规格 + 使用场景，控制在平台字数内。',
      '五点写买家用途和规格，不堆无关热词。',
    ]
  }
  if (/邮件|outreach|cadence|触达|节奏|个性化/.test(h)) {
    return [
      base,
      '第一封只做一件事：确认需求是否仍在，并约下一步。',
      '第 3 天和第 7 天各一封，问题不同，不复制同一段。',
    ]
  }
  if (/quote|报价|条款|提案|输出|workflow|流程|how it works|procedure|rollout|next|action/.test(h)) {
    return [
      base,
      '输出保持可改的骨架：贸易术语、数量阶梯、交期、付款、有效期、不含项。',
      '发出前换成已确认的单价。本步没有外部查询。',
    ]
  }
  return [
    base,
    '本节按技能标题留出结构，正式对外前需要改写。',
    '未接入实时资料。',
  ]
}

function pickSections(parsed) {
  for (const fence of parsed.fences) {
    const inOutput = isOutput(fence.afterHeading) || isOutput(fence.outputContext)
    if (!inOutput) continue
    const inside = headingsIn(fence.text).filter((item) => !item.skip)
    if (inside.length >= 2) return inside.slice(0, 6)
  }
  const headings = parsed.outside.filter((item) => !item.skip)
  const workflowAt = headings.findIndex((item) => item.level === 2 && /workflow|工作流程|how it works|^procedure$/i.test(item.text))
  if (workflowAt >= 0) {
    const steps = []
    for (let i = workflowAt + 1; i < headings.length; i += 1) {
      if (headings[i].level <= 2) break
      steps.push(headings[i])
      if (steps.length >= 6) break
    }
    if (steps.length >= 3) return steps
  }
  return headings.filter((item) => item.level === 2).slice(0, 6)
}

function parseSkill(body) {
  const outside = []
  const fences = []
  let inFence = false
  let fenceLines = []
  let lastHeading = ''
  let outputContext = ''
  for (const line of body.split('\n')) {
    if (/^```/.test(line.trim())) {
      if (inFence) {
        fences.push({ afterHeading: lastHeading, outputContext, text: fenceLines.join('\n') })
        inFence = false
        fenceLines = []
      } else {
        inFence = true
      }
      continue
    }
    if (inFence) {
      fenceLines.push(line)
      continue
    }
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim())
    if (!match) continue
    const text = cleanHeading(match[2])
    if (!text) continue
    lastHeading = text
    if (isOutput(text)) outputContext = text
    outside.push({ level: match[1].length, text, skip: SKIP_HEADING.test(text) })
  }
  return { outside, fences }
}

function headingsIn(text) {
  const found = []
  for (const line of text.split('\n')) {
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim())
    if (!match) continue
    const heading = cleanHeading(match[2])
    if (!heading) continue
    found.push({ level: match[1].length, text: heading, skip: SKIP_HEADING.test(heading) })
  }
  return found
}

function isOutput(text) {
  return /output format|输出格式|^output$/i.test(text || '')
}

function scoreQuery(query, keywords) {
  const text = query.toLowerCase()
  const used = []
  const matched = []
  let score = 0
  const sorted = [...keywords].sort((a, b) => b.length - a.length)
  for (const keyword of sorted) {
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

function matchedKeywords(query, keywords) {
  return scoreQuery(query, keywords).matched
}

function stripFrontmatter(text) {
  return text.replace(/^---\n[\s\S]*?\n---\n/, '')
}

function cleanHeading(text) {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
