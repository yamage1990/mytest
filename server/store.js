import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { addDays, daysBetween, shanghaiToday } from './dates.js'
import { CATEGORIES, buildReport, categoryMeta, routeQuery } from './skills.js'

const DATA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'workbench.json')

export const SOURCES = ['Google 搜索', 'Google Maps', 'LinkedIn', 'Alibaba', '展会', '朋友介绍', '其他']
export const STAGES = ['新线索', '已联系', '需求确认', '报价中', '谈判', '已成交']
export const GRADES = ['A', 'B', 'C']

let queue = Promise.resolve()

function uid(prefix) {
  return `${prefix}${Math.random().toString(36).slice(2, 8)}`
}

function readDb() {
  if (!fs.existsSync(DATA_FILE)) {
    const db = { customers: [], followups: [], todos: [], reports: [] }
    seed(db, shanghaiToday())
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true })
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2))
    return db
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
}

function writeDb(db) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true })
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2))
}

function mutate(fn) {
  const run = queue.then(() => {
    const db = readDb()
    const result = fn(db)
    writeDb(db)
    return result
  })
  queue = run.then(() => {}, () => {})
  return run
}

export function getState() {
  return present(readDb())
}

export function createCustomer(input) {
  return mutate((db) => {
    const today = shanghaiToday()
    const customer = normalizeCustomer(input, today)
    customer.id = uid('c')
    customer.createdAt = today
    customer.nextFollowUp = addDays(today, 1)
    db.customers.push(customer)
    return { customer, state: present(db) }
  })
}

export function patchCustomer(id, input) {
  return mutate((db) => {
    const customer = db.customers.find((item) => item.id === id)
    if (!customer) fail(404, '找不到这个客户')
    if (input.stage !== undefined) customer.stage = requiredChoice(input.stage, STAGES, '阶段')
    if (input.grade !== undefined) customer.grade = requiredChoice(input.grade, GRADES, '等级')
    if (input.productNeed !== undefined) customer.productNeed = requiredText(input.productNeed, '产品需求')
    if (input.nextFollowUp !== undefined) {
      customer.nextFollowUp = input.nextFollowUp ? requiredDate(input.nextFollowUp, '下次跟进') : null
    }
    if (input.country !== undefined) customer.country = requiredText(input.country, '国家')
    if (input.contact !== undefined) customer.contact = requiredText(input.contact, '联系人')
    if (input.email !== undefined) customer.email = optionalEmail(input.email)
    if (input.source !== undefined) customer.source = requiredChoice(input.source, SOURCES, '来源')
    if (input.name !== undefined) customer.name = requiredText(input.name, '客户名称')
    return { customer, state: present(db) }
  })
}

export function addFollowup(id, input) {
  return mutate((db) => {
    const customer = db.customers.find((item) => item.id === id)
    if (!customer) fail(404, '找不到这个客户')
    const content = requiredText(input.content, '跟进内容')
    const today = shanghaiToday()
    const followup = {
      id: uid('f'),
      customerId: id,
      content,
      createdAt: today,
    }
    db.followups.push(followup)
    customer.nextFollowUp = input.nextAt ? requiredDate(input.nextAt, '下次跟进') : null
    return { followup, state: present(db) }
  })
}

export function patchTodo(id, input) {
  return mutate((db) => {
    const todo = db.todos.find((item) => item.id === id)
    if (!todo) fail(404, '找不到这条待办')
    if (input.done !== undefined) todo.done = Boolean(input.done)
    return { todo, state: present(db) }
  })
}

export function searchSkill(input) {
  return mutate((db) => {
    const query = requiredText(input.query, '问题')
    const routed = routeQuery(query, input.categoryId || null)
    if (!routed) fail(400, '没有匹配的技能。可以点左侧类目，或换成「这个品怎么定价」「给这个客户出报价」。')
    const customer = input.customerId
      ? db.customers.find((item) => item.id === input.customerId)
      : null
    if (input.customerId && !customer) fail(404, '找不到要关联的客户')
    const report = buildReport({
      query,
      category: routed.category,
      customer,
      via: routed.via,
      matched: routed.matched,
    })
    db.reports.push(report)
    return { report, state: present(db) }
  })
}

function present(db) {
  const today = shanghaiToday()
  const customers = db.customers.map((customer) => ({
    ...customer,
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
        customerName: customer.name,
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
          customerName: customer.name,
          title: `A级已静默 ${silent} 天：${customer.name}`,
          reason: 'A级客户 7 天无跟进',
          due: addDays(last, 7),
        })
      }
    }
  }
  const reminderIds = new Set(reminders.filter((item) => item.type === 'new-customer').map((item) => item.customerId))
  const scheduled = customers
    .filter((customer) => customer.nextFollowUp && customer.nextFollowUp <= today)
    .filter((customer) => {
      if (!reminderIds.has(customer.id)) return true
      return customer.nextFollowUp !== addDays(customer.createdAt, 1)
    })
    .map((customer) => ({
      id: `due-${customer.id}`,
      type: 'scheduled',
      customerId: customer.id,
      customerName: customer.name,
      title: `到期跟进：${customer.name}`,
      reason: '计划跟进日已到',
      due: customer.nextFollowUp,
    }))
  const openTodos = db.todos
    .filter((todo) => !todo.done && todo.due <= today)
    .map((todo) => ({
      id: todo.id,
      type: 'todo',
      customerId: todo.customerId,
      customerName: customers.find((item) => item.id === todo.customerId)?.name || '',
      title: todo.title,
      reason: '手工待办',
      due: todo.due,
      todo: true,
    }))
  const todayItems = [...reminders, ...scheduled, ...openTodos].sort((a, b) => a.due.localeCompare(b.due))
  const month = today.slice(0, 7)
  const sourceMix = SOURCES.map((source) => ({
    label: source,
    count: customers.filter((customer) => customer.source === source).length,
  }))
  const funnel = STAGES.map((stage) => ({
    label: stage,
    count: customers.filter((customer) => customer.stage === stage).length,
  }))
  const gradeMix = GRADES.map((grade) => ({
    label: `${grade}级`,
    count: customers.filter((customer) => customer.grade === grade).length,
  }))
  return {
    today,
    meta: { sources: SOURCES, stages: STAGES, grades: GRADES },
    customers,
    followups: db.followups,
    todos: db.todos,
    reports: [...db.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    categories: CATEGORIES.map(categoryMeta),
    reminders,
    todayItems,
    stats: {
      total: customers.length,
      newThisMonth: customers.filter((customer) => customer.createdAt.startsWith(month)).length,
      dueCount: todayItems.length,
      aCount: customers.filter((customer) => customer.grade === 'A').length,
      sourceMix,
      funnel,
      gradeMix,
    },
  }
}

function lastContact(customerId, followups) {
  const dates = followups
    .filter((item) => item.customerId === customerId)
    .map((item) => item.createdAt)
    .sort()
  return dates.at(-1) || null
}

function normalizeCustomer(input, today) {
  return {
    name: requiredText(input.name, '客户名称'),
    country: requiredText(input.country, '国家'),
    contact: requiredText(input.contact, '联系人'),
    email: optionalEmail(input.email),
    source: requiredChoice(input.source, SOURCES, '来源'),
    grade: requiredChoice(input.grade, GRADES, '等级'),
    productNeed: requiredText(input.productNeed, '产品需求'),
    stage: input.stage ? requiredChoice(input.stage, STAGES, '阶段') : '新线索',
    nextFollowUp: addDays(today, 1),
  }
}

function requiredText(value, label) {
  const text = String(value || '').trim()
  if (!text) fail(400, `请填写${label}`)
  return text
}

function requiredChoice(value, options, label) {
  const text = String(value || '').trim()
  if (!options.includes(text)) fail(400, `${label}不在可选范围内`)
  return text
}

function optionalEmail(value) {
  const text = String(value || '').trim()
  if (!text) return ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) fail(400, '邮箱格式不对')
  return text
}

function requiredDate(value, label) {
  const text = String(value || '').trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) fail(400, `${label}需要 YYYY-MM-DD`)
  return text
}

function fail(status, message) {
  const error = new Error(message)
  error.status = status
  throw error
}

function seed(db, today) {
  const day = (offset) => addDays(today, offset)
  db.customers = [
    {
      id: 'c1',
      name: 'Nordic Light House AB',
      country: '瑞典',
      contact: 'Anna Lindqvist',
      email: 'anna.lindqvist@nordiclighthouse.example',
      source: 'LinkedIn',
      grade: 'A',
      productNeed: 'LED 吊灯与餐厅灯，北欧简约款',
      stage: '谈判',
      createdAt: day(-45),
      nextFollowUp: day(5),
    },
    {
      id: 'c2',
      name: 'Gulf Living Trading LLC',
      country: '阿联酋',
      contact: 'Ahmed Al-Farsi',
      email: 'ahmed@gulfliving.example',
      source: 'Alibaba',
      grade: 'A',
      productNeed: '酒店工程筒灯与灯带',
      stage: '报价中',
      createdAt: day(-30),
      nextFollowUp: null,
    },
    {
      id: 'c3',
      name: 'BrightNest Inc',
      country: '美国',
      contact: 'James Carter',
      email: 'james.carter@brightnest.example',
      source: 'Google 搜索',
      grade: 'B',
      productNeed: '智能球泡与灯带',
      stage: '需求确认',
      createdAt: day(-3),
      nextFollowUp: today,
    },
    {
      id: 'c4',
      name: 'CasaLuz Importadora',
      country: '墨西哥',
      contact: 'María Gómez',
      email: 'maria@casaluz.example',
      source: '展会',
      grade: 'B',
      productNeed: '装饰台灯与壁灯',
      stage: '已联系',
      createdAt: day(-18),
      nextFollowUp: today,
    },
    {
      id: 'c5',
      name: 'Tokyo Home Supply',
      country: '日本',
      contact: 'Kenji Sato',
      email: 'kenji.sato@tokyohome.example',
      source: '朋友介绍',
      grade: 'A',
      productNeed: '实木边几与台灯',
      stage: '已成交',
      createdAt: day(-80),
      nextFollowUp: day(14),
    },
    {
      id: 'c6',
      name: 'EuroSocket GmbH',
      country: '德国',
      contact: 'Lukas Weber',
      email: 'lukas.weber@eurosocket.example',
      source: 'Google Maps',
      grade: 'C',
      productNeed: '旅行转换插头',
      stage: '新线索',
      createdAt: day(-1),
      nextFollowUp: today,
    },
    {
      id: 'c7',
      name: 'Maple & Beam',
      country: '加拿大',
      contact: 'Sophie Tremblay',
      email: 'sophie@maplebeam.example',
      source: 'LinkedIn',
      grade: 'B',
      productNeed: '实木家居与收纳',
      stage: '需求确认',
      createdAt: day(-2),
      nextFollowUp: day(4),
    },
    {
      id: 'c8',
      name: 'Desert Glow Trading',
      country: '沙特',
      contact: 'Faisal Al-Harbi',
      email: 'faisal@desertglow.example',
      source: 'Alibaba',
      grade: 'A',
      productNeed: '太阳能庭院灯',
      stage: '报价中',
      createdAt: day(-22),
      nextFollowUp: null,
    },
    {
      id: 'c9',
      name: 'Han River Living',
      country: '韩国',
      contact: 'Min-jun Park',
      email: 'minjun@hanriverliving.example',
      source: '展会',
      grade: 'B',
      productNeed: '空气炸锅与厨房小家电',
      stage: '新线索',
      createdAt: day(-1),
      nextFollowUp: today,
    },
    {
      id: 'c10',
      name: 'Lisbon Casa',
      country: '葡萄牙',
      contact: 'Inês Costa',
      email: 'ines@lisboncasa.example',
      source: '其他',
      grade: 'C',
      productNeed: '家居香薰机与小型家电',
      stage: '已联系',
      createdAt: day(-15),
      nextFollowUp: day(2),
    },
  ]
  db.followups = [
    { id: 'f1', customerId: 'c1', content: '发了北欧简约款吊灯目录和餐厅灯尺寸图。', createdAt: day(-20) },
    { id: 'f2', customerId: 'c1', content: 'Anna 在比三家交期，关心 3000K 和可调光。', createdAt: day(-2) },
    { id: 'f3', customerId: 'c2', content: '酒店项目约 1200 套筒灯，已发 FOB 深圳阶梯表，单价等核价后才能定。', createdAt: day(-10) },
    { id: 'f4', customerId: 'c3', content: 'James 要确认色温和智能协议，认证文件还没要到。', createdAt: day(-1) },
    { id: 'f5', customerId: 'c4', content: '展会交换名片，约了视频看台灯系列。', createdAt: day(-6) },
    { id: 'f6', customerId: 'c5', content: '首单边几和台灯已出货，Kenji 在问补单窗口。', createdAt: day(-6) },
    { id: 'f7', customerId: 'c7', content: 'Sophie 要白胚和涂装两套成本，包装是否中性还没定。', createdAt: day(-2) },
    { id: 'f8', customerId: 'c8', content: 'Faisal 在看庭院灯的当地认证，报价先停在条款。', createdAt: day(-15) },
    { id: 'f9', customerId: 'c10', content: 'Inês 先看香薰机容量和插头规格，小家电放第二步。', createdAt: day(-4) },
  ]
  db.todos = [
    { id: 't1', title: '给 CasaLuz 发视频会议链接', due: today, done: false, customerId: 'c4' },
    { id: 't2', title: '整理灯具认证待确认项，先不写成已通过', due: today, done: false, customerId: null },
    { id: 't3', title: '补 Nordic Light House 的形式发票字段', due: day(2), done: false, customerId: 'c1' },
  ]
  db.reports = []
}
