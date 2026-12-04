import { useEffect, useMemo, useState } from 'react'
import { addFollowup, createCustomer, loadState, patchCustomer, patchTodo, resetState, searchSkill, weekday } from './engine.js'

const NAV = [
  { id: 'home', label: '首页' },
  { id: 'customers', label: '客户管理' },
  { id: 'board', label: '跟进' },
  { id: 'reminders', label: '商机提醒' },
  { id: 'analysis', label: '数据分析' },
  { id: 'quotes', label: '报价单' },
  { id: 'assistant', label: 'AI助手' },
  { id: 'settings', label: '设置' },
]

export default function App() {
  const [state, setState] = useState(() => loadState())
  const [view, setView] = useState('home')
  const [backView, setBackView] = useState('customers')
  const [selectedId, setSelectedId] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [query, setQuery] = useState('')
  const [report, setReport] = useState(null)
  const [searching, setSearching] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [error, setError] = useState('')

  function openCustomer(id, fromView) {
    setBackView(fromView || (view === 'detail' ? backView : view))
    setSelectedId(id)
    setCustomerId(id)
    setView('detail')
  }

  function runSearch(text, categoryId) {
    const q = (text ?? query).trim()
    if (!q) {
      setError('先写一句问题，例如「这个品怎么定价」。')
      return
    }
    setError('')
    setSearching(true)
    setQuery(q)
    setView(categoryId && categoryId !== 'assistant' ? categoryId : 'assistant')
    try {
      const data = searchSkill({ query: q, categoryId: categoryId && categoryId !== 'assistant' ? categoryId : undefined, customerId: customerId || undefined })
      setState(data.state)
      setReport(data.report)
    } catch (err) {
      setError(err.message)
    } finally {
      setSearching(false)
    }
  }

  const selected = state?.customers.find((item) => item.id === selectedId) || null

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">外</div>
          <h1>外贸工作台</h1>
          <p>客户每天看，技能出草稿</p>
        </div>
        <div className="nav-group">
          <div className="nav-label">日常</div>
          {NAV.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? 'active' : ''}
              onClick={() => setView(item.id)}
            >
              {item.label}
            </button>
          ))}
          <div className="nav-label">技能</div>
          {state?.categories.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? 'active' : ''}
              onClick={() => setView(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="sidebar-foot">打开这个网站就能用。客户和草稿保存在这台浏览器里。</div>
      </aside>
      <div className="main">
        <header className="topbar">
          <form
            className="search-form"
            onSubmit={(event) => {
              event.preventDefault()
              runSearch()
            }}
          >
            <input
              type="text"
              value={query}
              placeholder="例如：这个品怎么定价，或给这个客户出报价"
              onChange={(event) => setQuery(event.target.value)}
              aria-label="技能搜索"
            />
            <select
              value={customerId}
              aria-label="关联客户"
              onChange={(event) => setCustomerId(event.target.value)}
            >
              <option value="">不关联客户</option>
              {state?.customers.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <button className="btn primary" type="submit" disabled={searching}>
              {searching ? '整理中' : '查询'}
            </button>
          </form>
          {state && <div className="date-chip">{state.today} {weekday(state.today)}</div>}
          <button className="btn" type="button" onClick={() => setView('reminders')}>
            今日待办
            {state?.stats.dueCount ? <span className="badge">{state.stats.dueCount}</span> : null}
          </button>
          <button className="btn primary" type="button" onClick={() => setShowAdd(true)}>
            新增客户
          </button>
        </header>
        <div className="workspace">
          <div className="content">
            {error && <div className="error">{error}</div>}
            {!state && <p>正在读取本地数据…</p>}
            {state && view === 'home' && (
              <Home state={state} onOpen={openCustomer} onSearch={runSearch} onTodo={setState} setError={setError} />
            )}
            {state && view === 'customers' && (
              <CustomerList state={state} onOpen={(id) => openCustomer(id, 'customers')} />
            )}
            {state && view === 'detail' && selected && (
              <CustomerDetail
                state={state}
                customer={selected}
                onBack={() => setView(backView)}
                onChange={setState}
                onReport={setReport}
                setError={setError}
              />
            )}
            {state && view === 'board' && (
              <Board state={state} onOpen={(id) => openCustomer(id, 'board')} onChange={setState} setError={setError} />
            )}
            {state && view === 'reminders' && (
              <Reminders state={state} onOpen={(id) => openCustomer(id, 'reminders')} onChange={setState} setError={setError} />
            )}
            {state && view === 'analysis' && (
              <Analysis state={state} onOpen={openCustomer} onReport={(item) => { setReport(item); setView('assistant') }} />
            )}
            {state && view === 'quotes' && (
              <Quotes state={state} onReport={(item) => { setReport(item); setView('assistant') }} />
            )}
            {state && view === 'assistant' && (
              <Assistant state={state} report={report} searching={searching} onSearch={runSearch} onClose={() => setReport(null)} />
            )}
            {state && view === 'settings' && (
              <Settings onReset={() => { setState(resetState()); setReport(null); setError('') }} />
            )}
            {state && state.categories.some((item) => item.id === view) && (
              <CategoryPage
                category={state.categories.find((item) => item.id === view)}
                reports={state.reports.filter((item) => item.categoryId === view)}
                report={report?.categoryId === view ? report : null}
                searching={searching}
                onSearch={runSearch}
                onReport={(item) => { setReport(item); setView(item.categoryId) }}
              />
            )}
          </div>
        </div>
      </div>
      {showAdd && state && (
        <AddCustomer
          meta={state.meta}
          onClose={() => setShowAdd(false)}
          onCreated={(data) => {
            setState(data.state)
            setShowAdd(false)
            openCustomer(data.customer.id, 'customers')
          }}
          setError={setError}
        />
      )}
    </div>
  )
}

function Home({ state, onOpen, onSearch, onTodo, setError }) {
  const { stats, todayItems } = state
  return (
    <section>
      <div className="page-head">
        <div>
          <h2>今日进度</h2>
          <p>一个页面看客户、跟进和今天要做的事。数据在这台浏览器里，刷新还在。</p>
        </div>
      </div>
      <div className="stats">
        <Stat label="全部客户" value={stats.total} />
        <Stat label="本月新增" value={stats.newThisMonth} />
        <Stat label="待跟进" value={stats.dueCount} />
        <Stat label="A级重点" value={stats.aCount} />
        <Stat label="成交" value={stats.wonCount} />
      </div>
      <div className="split">
        <div className="card">
          <h3>来源构成</h3>
          <Bars rows={stats.sourceMix} />
        </div>
        <div className="card">
          <h3>销售漏斗</h3>
          <Bars rows={stats.funnel} />
        </div>
      </div>
      <div className="card">
        <h3>今日跟进</h3>
        <TodayTable items={todayItems} customers={state.customers} onOpen={onOpen} onTodo={onTodo} setError={setError} />
      </div>
      <div className="chips">
        <span className="hint">试一句：</span>
        <button className="btn" type="button" onClick={() => onSearch('这个品怎么定价')}>这个品怎么定价</button>
        <button className="btn" type="button" onClick={() => onSearch('灯具市场调查，看份额和趋势')}>灯具市场调查</button>
        <button className="btn" type="button" onClick={() => onSearch('给这个客户出报价')}>给这个客户出报价</button>
      </div>
    </section>
  )
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function Bars({ rows }) {
  const max = Math.max(1, ...rows.map((row) => row.count))
  return (
    <div className="bars">
      {rows.map((row) => (
        <div className="bar-row" key={row.label}>
          <span className="bar-label" title={row.label}>{row.label}</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `${(row.count / max) * 100}%` }} />
          </span>
          <span className="bar-count">{row.count}</span>
        </div>
      ))}
    </div>
  )
}

function TodayTable({ items, customers, onOpen, onTodo, setError }) {
  if (!items.length) return <p className="empty">今天没有待跟进。</p>
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>事项</th>
            <th>原因</th>
            <th>日期</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const customer = customers.find((row) => row.id === item.customerId)
            return (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>{item.reason}</td>
                <td>{item.due}</td>
                <td>
                  <div className="row-actions">
                    {customer && (
                      <button className="linkish" type="button" onClick={() => onOpen(customer.id)}>
                        打开
                      </button>
                    )}
                    {item.todo && (
                      <button className="linkish" type="button" onClick={() => finishTodo(item.id, onTodo, setError)}>
                        完成
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function CustomerList({ state, onOpen }) {
  const [text, setText] = useState('')
  const [grade, setGrade] = useState('')
  const [stage, setStage] = useState('')
  const [type, setType] = useState('')
  const rows = useMemo(() => {
    return state.customers.filter((customer) => {
      const blob = `${customer.name} ${customer.country} ${customer.contact} ${customer.productNeed}`.toLowerCase()
      if (text && !blob.includes(text.toLowerCase())) return false
      if (grade && customer.grade !== grade) return false
      if (stage && customer.stage !== stage) return false
      if (type && customer.type !== type) return false
      return true
    })
  }, [state.customers, text, grade, stage, type])
  return (
    <section>
      <div className="page-head">
        <div>
          <h2>客户管理</h2>
          <p>按来源、类型、等级筛选。点一行看档案和跟进。</p>
        </div>
      </div>
      <div className="filters">
        <input value={text} placeholder="搜公司、国家、联系人、需求" onChange={(event) => setText(event.target.value)} aria-label="筛选客户" />
        <select value={grade} onChange={(event) => setGrade(event.target.value)} aria-label="等级">
          <option value="">全部等级</option>
          {state.meta.grades.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={stage} onChange={(event) => setStage(event.target.value)} aria-label="阶段">
          <option value="">全部阶段</option>
          {state.meta.stages.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={type} onChange={(event) => setType(event.target.value)} aria-label="类型">
          <option value="">全部类型</option>
          {state.meta.types.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>客户</th>
              <th>国家</th>
              <th>联系人</th>
              <th>等级</th>
              <th>类型</th>
              <th>来源</th>
              <th>阶段</th>
              <th>产品需求</th>
              <th>最近跟进</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((customer) => (
              <tr key={customer.id} className="clickable" onClick={() => onOpen(customer.id)}>
                <td>{customer.name}</td>
                <td>{customer.country}</td>
                <td>{customer.contact}</td>
                <td><span className={`grade ${customer.grade}`}>{customer.grade}</span></td>
                <td>{customer.type}</td>
                <td>{customer.source}</td>
                <td>{customer.stage}</td>
                <td className="clip">{customer.productNeed}</td>
                <td>{customer.lastContactAt || '从未'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="empty">没有符合的客户。</p>}
      </div>
    </section>
  )
}

function CustomerDetail({ state, customer, onBack, onChange, onReport, setError }) {
  const [content, setContent] = useState('')
  const [nextAt, setNextAt] = useState(customer.nextFollowUp || '')
  const followups = state.followups
    .filter((item) => item.customerId === customer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const reports = state.reports.filter((item) => item.customerId === customer.id)
  const alerts = state.reminders.filter((item) => item.customerId === customer.id)

  useEffect(() => {
    setNextAt(customer.nextFollowUp || '')
  }, [customer.id, customer.nextFollowUp])

  async function saveFollow(event) {
    event.preventDefault()
    try {
      const data = addFollowup(customer.id, { content, nextAt: nextAt || null })
      onChange(data.state)
      setContent('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function patch(partial) {
    try {
      const data = patchCustomer(customer.id, partial)
      onChange(data.state)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <button className="linkish" type="button" onClick={onBack}>返回</button>
          <h2>{customer.name}</h2>
          <p>{customer.country} · {customer.contact}</p>
        </div>
        <span className={`grade ${customer.grade}`}>{customer.grade}</span>
      </div>
      {alerts.length > 0 && (
        <div className="draft-note" style={{ marginBottom: 12 }}>
          {alerts.map((item) => item.reason).join('；')}
        </div>
      )}
      <div className="detail-grid">
        <div className="card stack">
          <dl>
            <dt>邮箱</dt><dd>{customer.email || '—'}</dd>
            <dt>来源</dt><dd>{customer.source}</dd>
            <dt>类型</dt><dd>{customer.type}</dd>
            <dt>需求</dt><dd>{customer.productNeed}</dd>
            <dt>建档</dt><dd>{customer.createdAt}</dd>
            <dt>最近跟进</dt><dd>{customer.lastContactAt || '从未'}</dd>
            <dt>下次跟进</dt><dd>{customer.nextFollowUp || '未排期'}</dd>
          </dl>
          <label className="field">
            <span>阶段</span>
            <select value={customer.stage} onChange={(event) => patch({ stage: event.target.value })}>
              {state.meta.stages.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="field">
            <span>等级</span>
            <select value={customer.grade} onChange={(event) => patch({ grade: event.target.value })}>
              {state.meta.grades.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="field">
            <span>类型</span>
            <select value={customer.type} onChange={(event) => patch({ type: event.target.value })}>
              {state.meta.types.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <div className="stack">
          <form className="card" id="follow-form" onSubmit={saveFollow}>
            <h3>记一笔跟进</h3>
            <label className="field">
              <span>内容</span>
              <textarea rows={3} value={content} onChange={(event) => setContent(event.target.value)} required />
            </label>
            <label className="field">
              <span>下次跟进</span>
              <input type="date" value={nextAt} onChange={(event) => setNextAt(event.target.value)} />
            </label>
            <div className="actions">
              <button className="btn primary" type="submit">保存跟进</button>
            </div>
          </form>
          <div className="card">
            <h3>跟进记录</h3>
            {!followups.length && <p className="empty">还没有跟进。新客户会在建档次日出现在提醒里。</p>}
            <ul className="timeline">
              {followups.map((item) => (
                <li key={item.id}>
                  <time>{item.createdAt}</time>
                  <div>{item.content}</div>
                </li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3>技能记录</h3>
            {!reports.length && <p className="empty">查询时在顶栏选中这个客户，结果会挂在这里。</p>}
            <ul className="timeline">
              {reports.map((item) => (
                <li key={item.id}>
                  <time>{item.createdAt.slice(0, 10)}</time>
                  <div>
                    <button className="linkish" type="button" onClick={() => onReport(item)}>{item.query}</button>
                    <div className="hint">{item.categoryLabel} · {item.skillFolder}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function Board({ state, onOpen, onChange, setError }) {
  async function move(id, stage) {
    try {
      const data = patchCustomer(id, { stage })
      onChange(data.state)
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <section>
      <div className="page-head">
        <div>
          <h2>客户跟进</h2>
          <p>按阶段看。点卡片进档案，下拉改阶段。</p>
        </div>
      </div>
      <div className="board">
        {state.meta.stages.map((stage) => {
          const cards = state.customers.filter((item) => item.stage === stage)
          return (
            <div className="column" key={stage}>
              <header>
                <span>{stage}</span>
                <span>{cards.length}</span>
              </header>
              {cards.map((customer) => (
                <article className="deal" key={customer.id} onClick={() => onOpen(customer.id)}>
                  <span className={`grade ${customer.grade}`}>{customer.grade}</span>
                  <strong>{customer.name}</strong>
                  <p>{customer.country} · {customer.productNeed}</p>
                  <select
                    value={customer.stage}
                    aria-label={`${customer.name}的阶段`}
                    onClick={(event) => event.stopPropagation()}
                    onChange={(event) => move(customer.id, event.target.value)}
                  >
                    {state.meta.stages.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </article>
              ))}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Reminders({ state, onOpen, onChange, setError }) {
  const later = state.todos.filter((todo) => !todo.done && todo.due > state.today)
  return (
    <section>
      <div className="page-head">
        <div>
          <h2>商机提醒</h2>
          <p>新客户建档后 1 天要有第一笔跟进。A 级连续 7 天没有记录会再提醒。写了跟进就按新的日期重算。</p>
        </div>
      </div>
      <div className="card">
        <h3>今天</h3>
        <TodayTable
          items={state.todayItems}
          customers={state.customers}
          onOpen={onOpen}
          onTodo={(next) => onChange(next)}
          setError={setError}
        />
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3>稍后</h3>
        {!later.length && <p className="empty">没有更晚的待办。</p>}
        <ul className="timeline">
          {later.map((todo) => (
            <li key={todo.id}>
              <time>{todo.due}</time>
              <div>{todo.title}</div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Analysis({ state, onOpen, onReport }) {
  const silent = state.reminders.filter((item) => item.type === 'a-silent')
  return (
    <section>
      <div className="page-head">
        <div>
          <h2>数据分析</h2>
          <p>客户档案里的来源、等级和漏斗。市场调查在 AI 助手里单独做。</p>
        </div>
      </div>
      <div className="stats">
        {state.stats.gradeMix.map((row) => <Stat key={row.label} label={row.label} value={row.count} />)}
        <Stat label="技能记录" value={state.reports.length} />
      </div>
      <div className="split">
        <div className="card">
          <h3>来源构成</h3>
          <Bars rows={state.stats.sourceMix} />
        </div>
        <div className="card">
          <h3>销售漏斗</h3>
          <Bars rows={state.stats.funnel} />
        </div>
      </div>
      <div className="split">
        <div className="card">
          <h3>A级静默</h3>
          {!silent.length && <p className="empty">没有超过 7 天没联系的 A 级客户。</p>}
          <ul className="timeline">
            {silent.map((item) => (
              <li key={item.id}>
                <button className="linkish" type="button" onClick={() => onOpen(item.customerId, 'analysis')}>{item.title}</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>最近技能结果</h3>
          {!state.reports.length && <p className="empty">还没有查询。</p>}
          <ul className="timeline">
            {state.reports.slice(0, 8).map((item) => (
              <li key={item.id}>
                <button className="linkish" type="button" onClick={() => onReport(item)}>{item.query}</button>
                <div className="hint">{item.categoryLabel} · {item.skillFolder}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Quotes({ state, onReport }) {
  const quotes = state.reports.filter((item) => item.kind === 'quote')
  return (
    <section>
      <div className="page-head">
        <div>
          <h2>报价单</h2>
          <p>给客户出报价之后，草稿会留在这里。单价仍是待填，确认成本前不能外发。</p>
        </div>
      </div>
      {!quotes.length && <div className="card"><p className="empty">还没有报价。到 AI 助手搜「给这个客户出报价」。</p></div>}
      {quotes.map((item) => (
        <article className="card" key={item.id} style={{ marginBottom: 8 }}>
          <button className="linkish" type="button" onClick={() => onReport(item)}>{item.query}</button>
          <div className="hint">{item.createdAt.slice(0, 10)} · {item.skillFolder}</div>
        </article>
      ))}
    </section>
  )
}

function Assistant({ state, report, searching, onSearch, onClose }) {
  return (
    <section>
      <div className="page-head">
        <div>
          <h2>AI 助手</h2>
          <p>用一句话说明要做的事。工作台按类目选技能，把结果铺在这一页。没有接上模型时，给你的是可改的草稿。</p>
        </div>
      </div>
      <div className="cat-grid">
        {state.categories.map((item) => (
          <button className="cat-card" key={item.id} type="button" onClick={() => onSearch(item.example, item.id)}>
            <strong>{item.label}</strong>
            <span>{item.blurb}</span>
          </button>
        ))}
      </div>
      <ResultSheet report={report} searching={searching} onClose={onClose} />
    </section>
  )
}

function Settings({ onReset }) {
  return (
    <section>
      <div className="page-head">
        <div>
          <h2>设置</h2>
          <p>客户、跟进和技能草稿都存在这台浏览器里。换浏览器或清站点数据会看不到。</p>
        </div>
      </div>
      <div className="card">
        <p>示例是灯具、家居和消费电子的虚构客户，用来把工作台铺开。恢复示例会清掉你后来加的客户和草稿。</p>
        <button className="btn" type="button" onClick={onReset}>恢复示例数据</button>
      </div>
    </section>
  )
}

function CategoryPage({ category, reports, report, searching, onSearch, onReport }) {
  return (
    <section>
      <div className="page-head">
        <div>
          <h2>{category.label}</h2>
          <p>{category.blurb}</p>
        </div>
        <button className="btn primary" type="button" onClick={() => onSearch(category.example, category.id)}>
          按示例生成
        </button>
      </div>
      <div className="card">
        <dl>
          <dt>技能</dt><dd>{category.available ? category.title : '本机没有这个技能文件'}</dd>
          <dt>文件夹</dt><dd>{category.folder}</dd>
          <dt>示例</dt><dd>{category.example}</dd>
        </dl>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <h3>这类记录</h3>
        {!reports.length && <p className="empty">还没有这一类的草稿。</p>}
        <ul className="timeline">
          {reports.map((item) => (
            <li key={item.id}>
              <button className="linkish" type="button" onClick={() => onReport(item)}>{item.query}</button>
              <div className="hint">{item.createdAt.slice(0, 10)} · {item.via === 'category' ? '从类目进入' : '关键词匹配'}</div>
            </li>
          ))}
        </ul>
      </div>
      <ResultSheet report={report} searching={searching} />
    </section>
  )
}

function ResultSheet({ report, searching, onClose }) {
  if (!report && !searching) return null
  return (
    <div className="result-sheet" aria-label="技能结果">
      <div className="page-head">
        <span className="stamp">结构化草稿</span>
        {onClose && <button className="btn" type="button" onClick={onClose}>关闭</button>}
      </div>
      {searching && !report && <p>正在按技能章节整理草稿…</p>}
      {report && (
        <>
          <div className="draft-note">{report.note}</div>
          <h2>{report.categoryLabel}</h2>
          <div className="skill-line">
            <div>选用技能：{report.skillTitle}</div>
            <div>文件夹：{report.skillFolder}</div>
            <div>
              {report.via === 'category' ? '从左侧类目指定' : `关键词：${report.matchedKeywords.join('、') || '类目'}`}
            </div>
            <div>{report.customerId ? '已挂到关联客户，并写入本地记录' : '未关联客户，已作为本地记录保存'}</div>
          </div>
          {report.highlights.map((block) => (
            <section key={block.title}>
              <h3>{block.title}</h3>
              {block.paragraphs?.map((line, index) => <p key={`${block.title}-${index}`}>{line}</p>)}
              {block.pre && <pre className="draft">{block.pre}</pre>}
            </section>
          ))}
          {report.sections.map((section, index) => (
            <section key={`${section.heading}-${index}`} className={section.level === 3 ? 'sec sub' : 'sec'}>
              <h3>{section.heading}</h3>
              <ul>
                {section.bullets.map((line, bulletIndex) => <li key={bulletIndex}>{line}</li>)}
              </ul>
            </section>
          ))}
          {!report.sections.length && <p className="empty">这个技能文件里没有可用的章节标题。</p>}
        </>
      )}
    </div>
  )
}

function AddCustomer({ meta, onClose, onCreated, setError }) {
  const [localError, setLocalError] = useState('')
  const [form, setForm] = useState({
    name: '',
    country: '',
    contact: '',
    email: '',
    source: meta.sources[0],
    type: meta.types[0],
    grade: 'B',
    productNeed: '',
    stage: '新线索',
  })

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    try {
      const data = createCustomer(form)
      setError('')
      setLocalError('')
      onCreated(data)
    } catch (err) {
      setLocalError(err.message)
      setError(err.message)
    }
  }

  return (
    <div className="modal-back" onMouseDown={onClose}>
      <form className="modal" onMouseDown={(event) => event.stopPropagation()} onSubmit={submit}>
        <h2>新增客户</h2>
        {localError && <div className="error">{localError}</div>}
        <div className="form-grid">
          <label className="field">
            <span>客户名称</span>
            <input value={form.name} onChange={(event) => setField('name', event.target.value)} required />
          </label>
          <label className="field">
            <span>国家</span>
            <input value={form.country} onChange={(event) => setField('country', event.target.value)} required />
          </label>
          <label className="field">
            <span>联系人</span>
            <input value={form.contact} onChange={(event) => setField('contact', event.target.value)} required />
          </label>
          <label className="field">
            <span>邮箱</span>
            <input value={form.email} onChange={(event) => setField('email', event.target.value)} />
          </label>
          <label className="field">
            <span>来源</span>
            <select value={form.source} onChange={(event) => setField('source', event.target.value)}>
              {meta.sources.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="field">
            <span>类型</span>
            <select value={form.type} onChange={(event) => setField('type', event.target.value)}>
              {meta.types.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="field">
            <span>等级</span>
            <select value={form.grade} onChange={(event) => setField('grade', event.target.value)}>
              {meta.grades.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="field wide">
            <span>产品需求</span>
            <input value={form.productNeed} onChange={(event) => setField('productNeed', event.target.value)} required />
          </label>
        </div>
        <div className="actions">
          <button className="btn" type="button" onClick={onClose}>取消</button>
          <button className="btn primary" type="submit">保存</button>
        </div>
      </form>
    </div>
  )
}

async function finishTodo(id, onTodo, setError) {
  try {
    const data = patchTodo(id, { done: true })
    onTodo(data.state)
    setError('')
  } catch (err) {
    setError(err.message)
  }
}
