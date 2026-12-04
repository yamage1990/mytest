(function () {
  "use strict";

  const NAV = [
    { id: "clocks", label: "世界时间", icon: "clock" },
    {
      id: "desk", label: "工作台", icon: "home", children: [
        { id: "overview", label: "业务总览" },
        { id: "todos", label: "我的待办" },
        { id: "notices", label: "公司公告" },
        { id: "follow", label: "跟进提醒" }
      ]
    },
    {
      id: "crm", label: "客户管理", icon: "user", children: [
        { id: "customers", label: "客户列表" },
        { id: "pool", label: "客户公海" }
      ]
    },
    {
      id: "inq", label: "询盘管理", icon: "folder", children: [
        { id: "inquiries", label: "询盘列表" },
        { id: "inquiries-open", label: "待处理询盘" }
      ]
    },
    {
      id: "prod", label: "产品资料", icon: "box", children: [
        { id: "products", label: "产品列表" },
        { id: "categories", label: "产品分类" }
      ]
    },
    {
      id: "quo", label: "报价管理", icon: "quote", children: [
        { id: "quotes", label: "报价单" },
        { id: "quotes-review", label: "待审核报价" }
      ]
    },
    {
      id: "ord", label: "订单管理", icon: "list", children: [
        { id: "orders", label: "销售订单" },
        { id: "order-flow", label: "订单进度协同" }
      ]
    },
    {
      id: "buy", label: "采购管理", icon: "cart", children: [
        { id: "purchases", label: "采购单" },
        { id: "suppliers", label: "供应商" }
      ]
    },
    {
      id: "wh", label: "仓储库存", icon: "warehouse", children: [
        { id: "stock", label: "库存查询" },
        { id: "stock-moves", label: "出入库单" }
      ]
    },
    {
      id: "ship", label: "发货物流", icon: "truck", children: [
        { id: "shipments", label: "出货单" },
        { id: "tracking", label: "物流轨迹" }
      ]
    },
    {
      id: "cus", label: "报关管理", icon: "flag", children: [
        { id: "customs", label: "报关单" }
      ]
    },
    { id: "finance", label: "财务管理", icon: "coin" },
    {
      id: "rpt", label: "数据报表", icon: "chart", children: [
        { id: "sales", label: "销售分析" },
        { id: "inquiry-trend", label: "询盘变化" }
      ]
    },
    { id: "docs", label: "单证中心", icon: "doc" },
    { id: "settings", label: "系统设置", icon: "gear" }
  ];

  const TITLE = {
    clocks: "世界时间",
    overview: "业务总览",
    todos: "我的待办",
    notices: "公告与协同消息",
    follow: "跟进提醒",
    customers: "客户管理",
    pool: "客户公海",
    inquiries: "询盘管理",
    "inquiries-open": "待处理询盘",
    products: "产品资料",
    categories: "产品分类",
    quotes: "报价管理",
    "quotes-review": "待审核报价",
    "quote-doc": "报价单详情",
    orders: "销售订单",
    "order-doc": "订单详情",
    "order-flow": "订单进度协同",
    purchases: "采购单",
    "purchase-doc": "采购单详情",
    suppliers: "供应商",
    stock: "库存查询",
    "stock-moves": "出入库单",
    shipments: "出货单",
    "shipment-doc": "出货单详情",
    tracking: "物流轨迹",
    customs: "报关单",
    "custom-doc": "报关单详情",
    finance: "财务管理",
    sales: "销售分析",
    "inquiry-trend": "询盘变化",
    docs: "单证中心",
    settings: "系统设置"
  };

  const customers = [
    { no: "KH-2026-0001", name: "Aurora Home Goods LLC", grade: "A 重点客户 / Key Account", country: "美国 / United States", owner: "张小燕", dept: "外贸一部", status: "已成交", last: "2026-10-15 10:20", next: "2026-10-30 09:00", inq: 1, quo: 1, ord: 1, sales: 11475, ar: 7076.5, tag: "北美礼品", since: "2025-11-03" },
    { no: "KH-2026-0002", name: "Baltic Trading GmbH", grade: "A 重点客户 / Key Account", country: "德国 / Germany", owner: "王强", dept: "外贸一部", status: "已成交", last: "2026-10-16 14:20", next: "2026-10-30 14:00", inq: 1, quo: 1, ord: 1, sales: 58100, ar: 0, tag: "欧洲礼品", since: "2025-04-18" },
    { no: "KH-2026-0003", name: "Cedar & Co. Pty Ltd", grade: "B 成长客户 / Growing", country: "澳大利亚 / Australia", owner: "张小燕", dept: "外贸一部", status: "已成交", last: "2026-10-11 10:05", next: "2026-11-02 09:30", inq: 1, quo: 0, ord: 1, sales: 6240, ar: 6240, tag: "户外澳洲", since: "2026-01-09" },
    { no: "KH-2026-0004", name: "Delta Imports S.A. de C.V.", grade: "B 成长客户 / Growing", country: "墨西哥 / Mexico", owner: "陈晓", dept: "外贸二部", status: "跟进中", last: "2026-10-14 16:10", next: "2026-10-28 11:00", inq: 1, quo: 1, ord: 0, sales: 0, ar: 0, tag: "拉美渠道", since: "2026-02-14" },
    { no: "KH-2026-0005", name: "Eastwind Wholesale Ltd", grade: "C 普通客户 / Regular", country: "英国 / United Kingdom", owner: "王强", dept: "外贸一部", status: "跟进中", last: "2026-10-18 10:10", next: "2026-10-25 15:00", inq: 1, quo: 0, ord: 0, sales: 0, ar: 0, tag: "促销礼品", since: "2026-05-05" },
    { no: "KH-2026-0006", name: "Fjord Lifestyle AS", grade: "C 普通客户 / Regular", country: "挪威 / Norway", owner: "陈晓", dept: "外贸二部", status: "新询盘", last: "2026-09-28 09:00", next: "2026-10-27 09:00", inq: 1, quo: 0, ord: 0, sales: 0, ar: 0, tag: "北欧户外", since: "2026-06-11" },
    { no: "KH-2026-0007", name: "Golden Sun Trading FZCO", grade: "B 成长客户 / Growing", country: "阿联酋 / UAE", owner: "陈晓", dept: "外贸二部", status: "已成交", last: "2026-10-12 18:20", next: "2026-11-06 10:00", inq: 1, quo: 1, ord: 1, sales: 13710, ar: 9591, tag: "中东礼品", since: "2025-06-20" },
    { no: "KH-2026-0008", name: "Hokkaido Living Inc", grade: "D 潜在客户 / Potential", country: "日本 / Japan", owner: "张小燕", dept: "外贸一部", status: "公海", last: "—", next: "—", inq: 0, quo: 0, ord: 0, sales: 0, ar: 0, tag: "公海客户", since: "2026-08-02" },
    { no: "KH-2026-0009", name: "Nordic Kitchen AB", grade: "A 重点客户 / Key Account", country: "瑞典 / Sweden", owner: "王强", dept: "外贸一部", status: "已成交", last: "2026-10-17 10:00", next: "2026-10-20 10:00", inq: 0, quo: 0, ord: 1, sales: 26200, ar: 0, tag: "欧洲展会", since: "2025-06-16" }
  ];

  const inquiries = [
    { no: "XP-2026-0018", company: "Eastwind Wholesale Ltd", contact: "Helen Ward", mail: "helen@eastwind.uk", country: "英国", source: "官网表单", product: "折叠购物袋", qty: "5,000 件", expect: "2026-11", follow: "2026-10-25", status: "待处理", quote: "—" },
    { no: "XP-2026-0017", company: "Fjord Lifestyle AS", contact: "Maja Berg", mail: "maja@fjord.no", country: "挪威", source: "展会名片", product: "不锈钢保温杯 500ml", qty: "2,400 件", expect: "2026-12", follow: "2026-10-27", status: "待处理", quote: "—" },
    { no: "XP-2026-0014", company: "Delta Imports S.A. de C.V.", contact: "Luis Ortega", mail: "luis@deltaimports.mx", country: "墨西哥", source: "阿里询盘", product: "竹制厨房三件套", qty: "1,200 套", expect: "2026-11", follow: "2026-10-28", status: "已报价", quote: "BJ-2026-0003" },
    { no: "XP-2026-0011", company: "Golden Sun Trading FZCO", contact: "Omar Haddad", mail: "omar@goldensun.ae", country: "阿联酋", source: "老客户复购", product: "礼品套装", qty: "3,150 套", expect: "2026-10", follow: "2026-10-12", status: "已成交", quote: "BJ-2026-0004" },
    { no: "XP-2026-0008", company: "Baltic Trading GmbH", contact: "Anke Vogel", mail: "anke@baltic.de", country: "德国", source: "广交会", product: "家居礼盒", qty: "4,200 套", expect: "2026-10", follow: "2026-10-16", status: "已成交", quote: "BJ-2026-0002" },
    { no: "XP-2026-0004", company: "Aurora Home Goods LLC", contact: "Chris Hale", mail: "chris@aurorahg.com", country: "美国", source: "独立站", product: "折叠购物袋", qty: "8,800 件", expect: "2026-09", follow: "2026-09-11", status: "已成交", quote: "BJ-2026-0001" }
  ];

  const products = [
    { sku: "SH-BS-5001", cn: "折叠购物袋", en: "FOLDABLE SHOPPING BAG", cat: "包装辅料", unit: "件 / Pieces", spec: "45×40", price: 0.72, cost: 0.51, hs: "4202920000", tax: "13%", stock: 12000, status: "在售", created: "2026-03-12" },
    { sku: "SH-DW-1001", cn: "不锈钢保温杯 500ml", en: "STAINLESS BOTTLE 500ML", cat: "杯壶", unit: "件 / Pieces", spec: "500ml", price: 3.40, cost: 2.35, hs: "9617001900", tax: "13%", stock: 1600, status: "在售", created: "2026-01-20" },
    { sku: "SH-DW-1002", cn: "不锈钢保温杯 750ml", en: "STAINLESS BOTTLE 750ML", cat: "杯壶", unit: "件 / Pieces", spec: "750ml", price: 4.10, cost: 2.86, hs: "9617001900", tax: "13%", stock: 860, status: "在售", created: "2026-02-02" },
    { sku: "SH-CD-4001", cn: "加绒露营垫 200×200", en: "CAMPING MAT 200×200", cat: "户外出行", unit: "件 / Pieces", spec: "200×200", price: 6.80, cost: 4.90, hs: "6304939000", tax: "13%", stock: 420, status: "在售", created: "2026-04-18" },
    { sku: "SH-KW-2005", cn: "竹制厨房三件套", en: "BAMBOO KITCHEN SET", cat: "厨房用品", unit: "套 / Set", spec: "3pcs", price: 4.60, cost: 3.15, hs: "4419190000", tax: "13%", stock: 2100, status: "在售", created: "2025-12-09" },
    { sku: "SH-KW-2002", cn: "铸铁奶锅（旅行）", en: "TRAVEL MILK POT", cat: "厨房用品", unit: "件 / Pieces", spec: "12cm", price: 5.20, cost: 3.70, hs: "7323930000", tax: "13%", stock: 640, status: "在售", created: "2026-05-21" },
    { sku: "SH-GF-3008", cn: "真空保鲜盒四件套", en: "VACUUM BOX SET", cat: "厨房用品", unit: "套 / Set", spec: "4pcs", price: 7.90, cost: 5.40, hs: "3924100000", tax: "13%", stock: 300, status: "停产观察", created: "2025-11-02" },
    { sku: "SH-GF-3012", cn: "不锈钢餐具三件套", en: "STAINLESS CUTLERY SET", cat: "厨房用品", unit: "套 / Set", spec: "3pcs", price: 2.15, cost: 1.42, hs: "8215990000", tax: "13%", stock: 5400, status: "在售", created: "2026-06-01" },
    { sku: "SH-PK-1104", cn: "牛皮纸礼盒", en: "KRAFT GIFT BOX", cat: "包装辅料", unit: "件 / Pieces", spec: "25×18×8", price: 0.86, cost: 0.52, hs: "4819100000", tax: "13%", stock: 180, status: "库存预警", created: "2026-07-14" },
    { sku: "SH-OD-2201", cn: "户外折叠椅", en: "FOLDING CAMP CHAIR", cat: "户外出行", unit: "件 / Pieces", spec: "承重 120kg", price: 11.40, cost: 8.10, hs: "9401790000", tax: "13%", stock: 90, status: "库存预警", created: "2026-08-19" },
    { sku: "SH-OD-2206", cn: "防风露营灯", en: "CAMPING LANTERN", cat: "户外出行", unit: "件 / Pieces", spec: "USB", price: 4.80, cost: 3.05, hs: "8513109000", tax: "13%", stock: 70, status: "库存预警", created: "2026-08-19" },
    { sku: "SH-TX-0903", cn: "棉麻桌旗", en: "LINEN TABLE RUNNER", cat: "家纺", unit: "件 / Pieces", spec: "30×180", price: 2.40, cost: 1.55, hs: "6304939000", tax: "13%", stock: 2600, status: "在售", created: "2026-09-03" }
  ];

  const quotes = [
    { no: "BJ-2026-0004", customer: "KH-2026-0007 Golden Sun Trading FZCO", date: "2026-10-12", until: "2026-11-11", cur: "USD 美元", rate: "1.000000", term: "指定港口上交货 / Free On Board", freight: 0, total: 13710, cny: 13710, margin: 3430, ratePct: "25.02%", cartons: 82, status: "已通过", deal: "已成交", owner: "陈晓" },
    { no: "BJ-2026-0003", customer: "KH-2026-0004 Delta Imports S.A. de C.V.", date: "2026-10-15", until: "2026-11-14", cur: "USD 美元", rate: "1.000000", term: "成本保险加运费 / Cost Insurance Freight", freight: 1200, total: 22800, cny: 22800, margin: 7500, ratePct: "32.89%", cartons: 150, status: "未提交", deal: "已发送", owner: "陈晓" },
    { no: "BJ-2026-0002", customer: "KH-2026-0002 Baltic Trading GmbH", date: "2026-10-17", until: "2026-11-16", cur: "USD 美元", rate: "1.200000", term: "成本保险加运费 / Cost Insurance Freight", freight: 860, total: 57710, cny: 57710, margin: 14030, ratePct: "24.31%", cartons: 315, status: "已通过", deal: "客户确认", owner: "王强" },
    { no: "BJ-2026-0001", customer: "KH-2026-0001 Aurora Home Goods LLC", date: "2026-09-11", until: "2026-10-11", cur: "USD 美元", rate: "1.000000", term: "装运港船上交货 / Free On Board", freight: 0, total: 11475, cny: 11475, margin: 2585, ratePct: "20.78%", cartons: 88, status: "已通过", deal: "已成交", owner: "张小燕" }
  ];

  const orders = [
    { no: "PI-2612", customer: "Cedar & Co. Pty Ltd", amount: 6240, delivery: "2026-12-15", signed: "2026-10-20", status: "待审核", ship: "未出运", owner: "张小燕" },
    { no: "PI-2611", customer: "Golden Sun Trading FZCO", amount: 13710, delivery: "2026-11-20", signed: "2026-10-12", status: "生产中", ship: "已订舱", owner: "陈晓" },
    { no: "PI-2610", customer: "Baltic Trading GmbH", amount: 58100, delivery: "2026-11-08", signed: "2026-10-16", status: "已确认", ship: "待出运", owner: "王强" },
    { no: "PI-2609", customer: "Nordic Kitchen AB", amount: 26200, delivery: "2026-10-30", signed: "2026-09-02", status: "生产中", ship: "待出运", owner: "王强" },
    { no: "PI-2606", customer: "Aurora Home Goods LLC", amount: 11475, delivery: "2026-09-28", signed: "2026-08-19", status: "已发货", ship: "已离港", owner: "张小燕" }
  ];

  const purchases = [
    { no: "CG-2026-0005", supplier: "安吉竹韵家居电器厂", order: "PI-2609", amount: 20420, date: "2026-08-18", status: "已通过", inbound: "全部入库" },
    { no: "CG-2026-0004", supplier: "永康市北欧杯业", order: "PI-2611", amount: 9680, date: "2026-09-03", status: "已通过", inbound: "部分入库" }
  ];

  const suppliers = [
    { no: "GYS-014", name: "安吉竹韵家居电器厂", city: "浙江安吉", contact: "周敏", phone: "0571-6400-218", cat: "竹木家居", score: "A" },
    { no: "GYS-021", name: "永康市北欧杯业", city: "浙江永康", contact: "陈工", phone: "0579-8721-660", cat: "杯壶", score: "A" },
    { no: "GYS-033", name: "义乌礼盒包装社", city: "浙江义乌", contact: "林倩", phone: "0579-8550-194", cat: "包装辅料", score: "B" },
    { no: "GYS-040", name: "宁波海川货代", city: "浙江宁波", contact: "赵航", phone: "0574-2790-882", cat: "国际物流", score: "A" },
    { no: "GYS-018", name: "青岛织造工坊", city: "山东青岛", contact: "孙莉", phone: "0532-6601-447", cat: "家纺", score: "B" },
    { no: "GYS-027", name: "汕头户外用品厂", city: "广东汕头", contact: "黄凯", phone: "0754-8892-310", cat: "户外出行", score: "B" }
  ];

  const stock = [
    { sku: "SH-DW-1001", name: "不锈钢保温杯 500ml", warehouse: "北仑中心仓", bin: "A-12-04", state: "正常", onhand: 1600, reserved: 1600, avail: 0, inn: 1600, out: 0, cost: 2.35, amount: 3760, safety: 2000, batch: "B2609", updated: "2026-12-01 06:20" },
    { sku: "SH-BS-5001", name: "折叠购物袋", warehouse: "北仑中心仓", bin: "B-02-11", state: "正常", onhand: 12000, reserved: 800, avail: 11200, inn: 20000, out: 8000, cost: 0.51, amount: 6120, safety: 4000, batch: "B2610", updated: "2026-12-01 06:20" },
    { sku: "SH-PK-1104", name: "牛皮纸礼盒", warehouse: "义乌备货仓", bin: "C-01-02", state: "库存预警", onhand: 180, reserved: 40, avail: 140, inn: 2000, out: 1820, cost: 0.52, amount: 93.6, safety: 800, batch: "B2608", updated: "2026-11-28 18:02" },
    { sku: "SH-OD-2201", name: "户外折叠椅", warehouse: "宁波保税仓", bin: "D-06-08", state: "库存预警", onhand: 90, reserved: 20, avail: 70, inn: 300, out: 210, cost: 8.10, amount: 729, safety: 150, batch: "B2607", updated: "2026-11-20 11:40" },
    { sku: "SH-OD-2206", name: "防风露营灯", warehouse: "宁波保税仓", bin: "D-06-09", state: "库存预警", onhand: 70, reserved: 10, avail: 60, inn: 240, out: 170, cost: 3.05, amount: 213.5, safety: 120, batch: "B2607", updated: "2026-11-20 11:40" },
    { sku: "SH-KW-2005", name: "竹制厨房三件套", warehouse: "北仑中心仓", bin: "A-08-01", state: "正常", onhand: 2100, reserved: 600, avail: 1500, inn: 4000, out: 1900, cost: 3.15, amount: 6615, safety: 800, batch: "B2610", updated: "2026-12-01 06:20" }
  ];

  const moves = [
    { no: "RK-2026-0912", sku: "SH-DW-1001", name: "不锈钢保温杯 500ml", type: "采购入库", qty: 1600, warehouse: "北仑中心仓", who: "周敏", date: "2026-09-12" },
    { no: "CK-2026-1018", sku: "SH-BS-5001", name: "折叠购物袋", type: "销售出库", qty: 800, warehouse: "北仑中心仓", who: "张小燕", date: "2026-10-18" },
    { no: "RK-2026-0819", sku: "SH-KW-2005", name: "竹制厨房三件套", type: "采购入库", qty: 2200, warehouse: "北仑中心仓", who: "周敏", date: "2026-08-19" },
    { no: "CK-2026-0928", sku: "SH-GF-3012", name: "不锈钢餐具三件套", type: "销售出库", qty: 900, warehouse: "义乌备货仓", who: "陈晓", date: "2026-09-28" }
  ];

  const shipments = [
    { no: "SH-2026-0002", customer: "Golden Sun Trading FZCO", order: "PI-2611", mode: "海运 / Sea", status: "已订舱", etd: "2026-11-18", eta: "2026-12-06" },
    { no: "SH-2026-0001", customer: "Aurora Home Goods LLC", order: "PI-2606", mode: "海运 / Sea", status: "在途", etd: "2026-09-30", eta: "2026-11-12" }
  ];

  const customs = [
    { no: "BG-2026-0002", customer: "Golden Sun Trading FZCO", order: "PI-2611", ship: "SH-2026-0002", status: "草稿", port: "宁波" },
    { no: "BG-2026-0001", customer: "Aurora Home Goods LLC", order: "PI-2606", ship: "SH-2026-0001", status: "已申报", port: "宁波" }
  ];

  const notices = [
    { kind: "待办", title: "催收逾期账款：PI-2606 尾款 USD 8,032.50", body: "第 2 期尚未支付，逾期 15 天。客户以“单据待内部复核”为由拖延，请业务负责人出面确认回款计划。", due: "限 11-30 16:00", who: "周静" },
    { kind: "协同", title: "完成 Q1 包材供应商三方比价", body: "义乌、东莞、宁波三家报价已到。跟进此批礼盒外发常规，目标降本 6%。", due: "限 12-06 17:00", who: "赵航" },
    { kind: "协同", title: "与财务确认 USD 43,200 收汇核销", body: "水单 SK-2026-0051 已到账。需业务提供报关单号与核销编号，才能完成结汇，避免挂到逾期。", due: "限 12-01 09:30", who: "梁晴" },
    { kind: "跟踪", title: "跟踪油杯 Golden Sun 样品 DHL 签收情况", body: "单号 7789 8441 093。验货需 48 小时内电话回访，确认色差与包装是否可接受。", due: "限 12-02 10:00", who: "孙小南" },
    { kind: "待办", title: "核对 PI-2612 装箱单毛重与体积", body: "实称毛重 21.5 CBM，与 CI 申报的 19.8 CBM 不一致。确认是否改单，避免目的港滞箱。", due: "限 12-01 18:20", who: "孙蕾" },
    { kind: "待办", title: "回复汉堡 Baltic Trading 客户 PI-2610 的价格确认", body: "客户要求本周内锁定 40HQ 运费，请核对 FOB 上海与目的港费用，并把附加费写进补充条款。", due: "限 12-01 15:00", who: "李明" },
    { kind: "公告", title: "信用证 L/C 装运期改至 1 月 20 日", body: "开证行已接受改证。请单证与货代同步最晚装船日，并回传客户确认件。", due: "限 12-04 11:00", who: "刘薇" },
    { kind: "公告", title: "完成 12 月销售目标拆解并录入系统", body: "按客户分层拆到业务员。12 月 5 日前完成录入，晚拆的进度按逾期。", due: "限 12-08 18:00", who: "天王盖地虎" },
    { kind: "协同", title: "验证报关要素：新增 CIF 运费条款", body: "报价模板仍把旧版 CIF 保险加成写死。请业务经理审核后对使用最新版本。", due: "外派 · 10-16 17:00", who: "单证组" },
    { kind: "待办", title: "信用征 L/C 装运期改至 1 月 20 日的内部传阅", body: "通知跟单、单证、货代同步执行改证，并同步客户新的 ETD/ETA。", due: "限 12-04 11:00", who: "刘薇" },
    { kind: "公告", title: "本周例会改到周四 16:30", body: "总部会议室 A。请带上未回款客户清单和在途柜号。", due: "12-03 09:00", who: "行政" }
  ];

  const receivables = [
    { customer: "Golden Sun Trading FZCO", invoice: "CI-2611", amount: 9591, bucket: "未到期", due: "2026-12-20" },
    { customer: "Cedar & Co. Pty Ltd", invoice: "PI-2612", amount: 6240, bucket: "未到期", due: "2026-12-15" },
    { customer: "Aurora Home Goods LLC", invoice: "CI-2606-2", amount: 7076.5, bucket: "未到期", due: "2026-12-28" }
  ];
  const fees = [
    { no: "FY-2026-118", item: "广交会摊位尾款", who: "王强", amount: 1860, status: "待审批" }
  ];
  const papers = [
    { doc: "形式发票 PI", ref: "PI-2612", customer: "Cedar & Co. Pty Ltd", status: "待审核" },
    { doc: "商业发票 CI", ref: "CI-2611", customer: "Golden Sun Trading FZCO", status: "已通过" },
    { doc: "装箱单 PL", ref: "PL-2026-0002", customer: "Golden Sun Trading FZCO", status: "已订舱" },
    { doc: "销售合同", ref: "SC-2610", customer: "Baltic Trading GmbH", status: "已确认" },
    { doc: "报关草单", ref: "BG-2026-0002", customer: "Golden Sun Trading FZCO", status: "草稿" },
    { doc: "采购合同", ref: "CG-2026-0005", customer: "安吉竹韵家居电器厂", status: "已通过" }
  ];
  const categories = [
    { name: "包装辅料", note: "袋、盒、纸品" },
    { name: "杯壶", note: "不锈钢容器" },
    { name: "户外出行", note: "露营与户外" },
    { name: "厨房用品", note: "餐厨与竹木" },
    { name: "家纺", note: "桌旗与布艺" }
  ];
  const saleCustomers = [
    { no: "KH-2026-0002", name: "Baltic Trading GmbH", country: "DE", orders: 1, sales: "58,100.00", profit: "13,740.00" },
    { no: "KH-2026-0009", name: "Nordic Kitchen AB", country: "SE", orders: 1, sales: "26,200.00", profit: "5,256.00" },
    { no: "KH-2026-0007", name: "Golden Sun Trading FZCO", country: "AE", orders: 1, sales: "13,710.00", profit: "4,860.30" },
    { no: "KH-2026-0001", name: "Aurora Home Goods LLC", country: "US", orders: 1, sales: "11,475.00", profit: "2,179.00" },
    { no: "KH-2026-0003", name: "Cedar & Co. Pty Ltd", country: "AU", orders: 1, sales: "6,240.00", profit: "1,500.00" }
  ];
  const saleGoods = [
    { sku: "SH-CD-4001", name: "加绒露营垫 200×200", unit: "PCS", qty: "1,200.00", amount: "8,160.00", profit: "2,280.00" },
    { sku: "SH-DW-1002", name: "不锈钢保温杯 750ml", unit: "PCS", qty: "1,500.00", amount: "6,150.00", profit: "1,860.00" },
    { sku: "SH-KW-2005", name: "竹制厨房三件套", unit: "SET", qty: "1,500.00", amount: "6,900.00", profit: "2,175.00" },
    { sku: "SH-KW-2002", name: "铸铁奶锅（旅行）", unit: "PCS", qty: "5,000.00", amount: "26,000.00", profit: "7,500.00" }
  ];

  const months = [
    { m: "2026-08", orders: 1, sales: 11475, cost: 8500, freight: 796, rebate: 0, profit: 2179, received: 2179 },
    { m: "2026-09", orders: 1, sales: 26200, cost: 19600, freight: 1744, rebate: 400, profit: 5256, received: 4000 },
    { m: "2026-10", orders: 2, sales: 71810, cost: 54881.7, freight: 2488, rebate: 4100, profit: 18540.3, received: 7244.5 },
    { m: "2026-11", orders: 1, sales: 6240, cost: 4928.3, freight: 500, rebate: 688.3, profit: 1500, received: 1500 }
  ];

  const CITY_SEED = [
    { city: "北京", region: "中国", zone: "Asia/Shanghai", gmt: "GMT+8", off: 8 },
    { city: "东京", region: "日本", zone: "Asia/Tokyo", gmt: "GMT+9", off: 9 },
    { city: "迪拜", region: "阿联酋", zone: "Asia/Dubai", gmt: "GMT+4", off: 4 },
    { city: "法兰克福", region: "德国", zone: "Europe/Berlin", gmt: "GMT+1", off: 1 },
    { city: "伦敦", region: "英国", zone: "Europe/London", gmt: "GMT+0", off: 0 },
    { city: "纽约", region: "美国", zone: "America/New_York", gmt: "GMT-5", off: -5 },
    { city: "洛杉矶", region: "美国", zone: "America/Los_Angeles", gmt: "GMT-8", off: -8 },
    { city: "悉尼", region: "澳大利亚", zone: "Australia/Sydney", gmt: "GMT+11", off: 11 }
  ];
  const CITY_EXTRA = [
    { city: "新加坡", region: "新加坡", zone: "Asia/Singapore", gmt: "GMT+8", off: 8 },
    { city: "巴黎", region: "法国", zone: "Europe/Paris", gmt: "GMT+1", off: 1 },
    { city: "圣保罗", region: "巴西", zone: "America/Sao_Paulo", gmt: "GMT-3", off: -3 }
  ];

  const state = {
    page: "overview",
    open: { desk: true },
    tabs: [{ id: "overview", title: "业务总览" }],
    q: "",
    filters: {},
    cities: CITY_SEED.map(function (c) { return Object.assign({}, c); }),
    remarks: {},
    settings: { company: "SOHO 外贸ERP", currency: "USD 美元", year: "2026", port: "宁波" },
    doc: null
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) {
    return Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function tag(v) {
    const good = ["已成交", "已通过", "在售", "正常", "已申报", "已发货", "工作时段"];
    const warn = ["跟进中", "待审核", "待处理", "库存预警", "部分入库", "已订舱", "在途", "客户确认", "已发送", "未提交"];
    const bad = ["逾期", "草稿"];
    const cls = good.indexOf(v) >= 0 ? "good" : warn.indexOf(v) >= 0 ? "warn" : bad.indexOf(v) >= 0 ? "bad" : "muted";
    return '<span class="tag ' + cls + '">' + esc(v) + "</span>";
  }
  function toast(msg) {
    let el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.style.cssText = "position:fixed;right:18px;bottom:18px;background:#f8e4f6;color:#5c4468;border:1px solid #efd0ea;padding:10px 14px;border-radius:8px;font-size:13px;z-index:60;box-shadow:0 8px 24px rgba(150,90,160,.16)";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.style.display = "none"; }, 1600);
  }
  function icon(name) {
    const p = {
      clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2"/>',
      home: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>',
      user: '<circle cx="12" cy="9" r="3"/><path d="M5 19c1.4-2.6 3.8-4 7-4s5.6 1.4 7 4"/>',
      folder: '<path d="M3 7h6l2 2h10v10H3z"/>',
      box: '<path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/>',
      quote: '<path d="M7 7h4v6H7zM13 7h4v6h-4z"/><path d="M8 17h8"/>',
      list: '<path d="M8 7h12M8 12h12M8 17h12"/><path d="M4 7h.01M4 12h.01M4 17h.01"/>',
      cart: '<circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M3 5h2l2.2 9h10.2l1.8-6H7"/>',
      warehouse: '<path d="M3 10 12 4l9 6v9H3z"/><path d="M9 19v-5h6v5"/>',
      truck: '<path d="M3 7h11v8H3zM14 10h4l3 3v2h-7z"/><circle cx="7" cy="17.5" r="1.4"/><circle cx="17" cy="17.5" r="1.4"/>',
      flag: '<path d="M6 4v16"/><path d="M6 5h11l-2 3 2 3H6"/>',
      coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
      chart: '<path d="M4 19h16"/><path d="M7 16v-5M12 16V8M17 16v-8"/>',
      doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>'
    };
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">' + (p[name] || "") + "</svg>";
  }

  function leaves() {
    const out = [];
    NAV.forEach(function (n) {
      if (n.children) n.children.forEach(function (c) { out.push(c); });
      else out.push(n);
    });
    return out;
  }
  function findParent(id) {
    for (let i = 0; i < NAV.length; i++) {
      const n = NAV[i];
      if (n.id === id) return n;
      if (n.children && n.children.some(function (c) { return c.id === id; })) return n;
    }
    return null;
  }

  function renderNav() {
    const q = state.q.trim();
    const html = NAV.map(function (n) {
      const kids = n.children || [];
      const selfHit = !q || n.label.indexOf(q) >= 0;
      const kidHits = kids.filter(function (c) { return !q || c.label.indexOf(q) >= 0 || selfHit; });
      if (q && !selfHit && !kids.some(function (c) { return c.label.indexOf(q) >= 0; })) return "";
      if (!n.children) {
        const on = state.page === n.id ? " active" : "";
        return '<button class="leaf' + on + '" data-page="' + n.id + '">' + icon(n.icon) + esc(n.label) + "</button>";
      }
      const opened = state.open[n.id] || !!q;
      return '<div class="group' + (opened ? " open" : "") + '">' +
        '<button class="item' + (opened ? " open" : "") + '" data-group="' + n.id + '">' + icon(n.icon) + "<span>" + esc(n.label) + '</span><i class="chev">' + (opened ? "▼" : "▶") + "</i></button>" +
        '<div class="leaves">' + kidHits.map(function (c) {
          return '<button class="leaf' + (state.page === c.id ? " active" : "") + '" data-page="' + c.id + '">' + esc(c.label) + "</button>";
        }).join("") + "</div></div>";
    }).join("");
    document.getElementById("menu").innerHTML = html;
    document.getElementById("leaf-count").textContent = String(leaves().length);
  }

  function renderTabs() {
    document.getElementById("tabs").innerHTML = state.tabs.map(function (t) {
      return '<button class="tab' + (t.id === state.page ? " on" : "") + '" data-tab="' + t.id + '">' +
        esc(t.title) + '<span class="x" data-close="' + t.id + '">×</span></button>';
    }).join("");
  }

  function openPage(id) {
    state.page = id;
    const parent = findParent(id);
    if (parent && parent.children) state.open[parent.id] = true;
    if (!state.tabs.some(function (t) { return t.id === id; })) {
      state.tabs.push({ id: id, title: TITLE[id] || id });
    }
    renderNav();
    renderTabs();
    renderStage();
  }

  function closeTab(id) {
    const idx = state.tabs.findIndex(function (t) { return t.id === id; });
    if (idx < 0) return;
    state.tabs.splice(idx, 1);
    if (!state.tabs.length) state.tabs.push({ id: "overview", title: "业务总览" });
    if (state.page === id) {
      const next = state.tabs[Math.max(0, idx - 1)];
      state.page = next.id;
    }
    renderNav();
    renderTabs();
    renderStage();
  }

  function pageHead(title, desc, buttons) {
    return '<div class="page-head"><div><h2>' + esc(title) + "</h2>" + (desc ? "<p>" + desc + "</p>" : "") +
      '</div><div class="actions">' + (buttons || "") + "</div></div>";
  }
  function btn(label, cls, act) {
    return '<button type="button" class="btn ' + (cls || "") + '" data-act="' + act + '">' + esc(label) + "</button>";
  }

  function table(columns, rows, opt) {
    const bucket = opt && opt.pick;
    const head = "<tr>" + (bucket ? '<th style="width:34px"><input type="checkbox" data-pick-all aria-label="全选"></th>' : "") + columns.map(function (c) {
      return '<th class="' + (c.num ? "num" : "") + '">' + esc(c.label) + "</th>";
    }).join("") + "</tr>";
    const body = rows.length ? rows.map(function (r) {
      const click = r._page ? ' class="link" data-jump="' + r._page + '"' : "";
      const box = bucket ? '<td><input type="checkbox" data-pick="' + esc(r._id || "") + '" data-bucket="' + esc(bucket) + '" aria-label="选择"></td>' : "";
      return "<tr" + click + ">" + box + columns.map(function (c) {
        let val = r[c.key];
        if (c.tag) val = tag(val);
        else if (c.money) val = money(val);
        else val = esc(val);
        return '<td class="' + (c.num ? "num" : "") + '">' + val + "</td>";
      }).join("") + "</tr>";
    }).join("") : '<tr><td colspan="' + (columns.length + (bucket ? 1 : 0)) + '">没有匹配的记录</td></tr>';
    return '<div class="table-wrap"><table><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>";
  }

  function applyFilter(pageId, rows, keys, statusKey) {
    const f = state.filters[pageId] || {};
    const sk = statusKey || "status";
    return rows.filter(function (r) {
      if (f.q) {
        const blob = keys.map(function (k) { return r[k]; }).join(" ").toLowerCase();
        if (blob.indexOf(String(f.q).toLowerCase()) < 0) return false;
      }
      if (f.status && f.status !== "全部" && String(r[sk] == null ? "" : r[sk]) !== f.status) return false;
      return true;
    });
  }

  function filterBar(pageId, statuses) {
    const f = state.filters[pageId] || {};
    const opts = ["全部"].concat(statuses).map(function (s) {
      return '<option' + (f.status === s ? " selected" : "") + ">" + esc(s) + "</option>";
    }).join("");
    return '<div class="filters" data-filter="' + pageId + '">' +
      '<input data-q placeholder="关键词：编号 / 名称 / 客户" value="' + esc(f.q || "") + '">' +
      "<select data-status>" + opts + "</select>" +
      btn("查询", "primary", "query") + btn("重置", "", "reset") + "</div>";
  }
  function listTools(exportName) {
    return btn("添加", "primary", "add-row") + btn("删除", "danger", "delete-rows") +
      (exportName ? btn("导出 CSV", "", "export-" + exportName) : "");
  }

  function zonedParts(date, zone) {
    const dtf = new Intl.DateTimeFormat("zh-CN", {
      timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    });
    const map = {};
    dtf.formatToParts(date).forEach(function (p) { if (p.type !== "literal") map[p.type] = p.value; });
    return map;
  }
  function analog(date, zone) {
    const p = zonedParts(date, zone);
    const h = Number(p.hour) % 12;
    const m = Number(p.minute);
    const s = Number(p.second);
    const hs = (h + m / 60) * 30;
    const ms = m * 6;
    const ss = s * 6;
    let ticks = "";
    for (let i = 0; i < 12; i++) ticks += '<line x1="50" y1="8" x2="50" y2="13" stroke="#d7b0dc" stroke-width="1.4" transform="rotate(' + (i * 30) + ' 50 50)"/>';
    return '<svg viewBox="0 0 100 100" width="96" height="96" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="46" fill="#fdf7fc" stroke="#efd0ea"/>' + ticks +
      '<line x1="50" y1="50" x2="50" y2="28" stroke="#a06cbc" stroke-width="3.2" stroke-linecap="round" transform="rotate(' + hs + ' 50 50)"/>' +
      '<line x1="50" y1="50" x2="50" y2="18" stroke="#c48ad6" stroke-width="2" stroke-linecap="round" transform="rotate(' + ms + ' 50 50)"/>' +
      '<line x1="50" y1="56" x2="50" y2="16" stroke="#e09ab8" stroke-width="1.1" stroke-linecap="round" transform="rotate(' + ss + ' 50 50)"/>' +
      '<circle cx="50" cy="50" r="2.4" fill="#e09ab8"/></svg>';
  }
  function cityCard(c, now) {
    const p = zonedParts(now, c.zone);
    const hour = Number(p.hour);
    const work = hour >= 9 && hour < 18;
    const diff = c.off - 8;
    const diffText = diff === 0 ? "与本地同步" : (diff > 0 ? "比本地快 " + diff + " 小时" : "比本地慢 " + Math.abs(diff) + " 小时");
    const time = p.hour + ":" + p.minute + ":" + p.second;
    return '<article class="city"><label class="city-pick"><input type="checkbox" data-pick="' + esc(c._id || "") + '" data-bucket="cities" aria-label="选择 ' + esc(c.city) + '"></label><div class="place">' + esc(c.city) + " · " + esc(c.region) + '</div><div class="zone">' + esc(c.gmt) + "</div>" +
      analog(now, c.zone) + '<div class="digits">' + time + "</div>" +
      '<div class="meta">' + p.month + "月" + p.day + "日 " + p.weekday + "<br>" + diffText + "</div>" +
      '<span class="pill' + (work ? "" : " off") + '">' + (work ? "工作时段" : "非工作时段") + "</span></article>";
  }

  function renderClocks() {
    const now = new Date();
    const bj = zonedParts(now, "Asia/Shanghai");
    return pageHead("世界时间", "先看国家、再谈主要城市。一秒看清客户那边几点，是否在上班，凌晨是否别打扰。",
      btn("添加城市", "primary", "add-city") + btn("删除", "danger", "delete-rows") + btn("恢复默认", "", "reset-city")) +
      '<div class="clock-banner"><div><div>北京时间</div><div class="sub">GMT+8 · 调度器所在时区</div></div>' +
      '<div style="text-align:right"><div class="big">' + bj.hour + ":" + bj.minute + ":" + bj.second + "</div><div class=\"sub\">" +
      bj.month + "月" + bj.day + "日 " + bj.weekday + "</div></div></div>" +
      '<div class="clocks">' + state.cities.map(function (c) { return cityCard(c, now); }).join("") + "</div>";
  }

  function hero() {
    const p = zonedParts(new Date(), "Asia/Shanghai");
    return '<div class="hero"><div><h1>数字化经营大屏</h1><p>天王盖地虎 · 总部跟单</p></div>' +
      '<div class="clock-block"><div class="date">' + p.year + "年" + p.month + "月" + p.day + "日 " + p.weekday + "</div>" +
      '<div class="time" id="hero-time">' + p.hour + ":" + p.minute + ":" + p.second + '</div><div class="live">数据实时刷新</div></div>' +
      '<div class="quick">' +
      btn("+ 客户", "primary", "add-customer") + btn("+ 询盘", "", "add-inquiry") +
      btn("+ 报价", "", "add-quote") + btn("+ 订单", "", "add-order") + "</div></div>";
  }

  function kpi(color, ic, num, label, page) {
    return '<button class="kpi" style="--c:' + color + '" data-jump="' + page + '"><span class="bubble">' + icon(ic) + "</span><span><b>" + num + "</b><span>" + esc(label) + "</span></span></button>";
  }

  function barRow(name, value, max, color, extra) {
    const w = Math.max(2, Math.round(value / max * 100));
    return '<div class="row"><span class="name">' + esc(name) + '</span><div class="bar"><i style="width:' + w + "%;background:" + color + '"></i></div><span class="num">' + extra + "</span></div>";
  }

  function donut(parts, midTop, midSub, asPercent) {
    const total = parts.reduce(function (s, p) { return s + p.value; }, 0) || 1;
    const r = 40;
    const c = 2 * Math.PI * r;
    let off = 0;
    const arcs = parts.map(function (p) {
      const len = c * p.value / total;
      const el = '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="12" stroke-dasharray="' + len + " " + (c - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 60 60)"/>';
      off += len;
      return el;
    }).join("");
    const list = parts.map(function (p) {
      const pct = Math.round(p.value / total * 100);
      const right = asPercent ? (pct + "%") : (p.value + " · " + pct + "%");
      return "<div><span><i class=\"sw\" style=\"background:" + p.color + "\"></i>" + esc(p.label) + "</span><span>" + right + "</span></div>";
    }).join("");
    return '<div class="donut-wrap"><div class="donut"><svg width="120" height="120" viewBox="0 0 120 120">' + arcs + '</svg><div class="mid"><b>' + midTop + "</b>" + esc(midSub) + "</div></div><div class=\"legend-list\">" + list + "</div></div>";
  }

  function renderOverview() {
    const salesMax = 84308.8;
    const market = [["德国", 58100], ["瑞典", 26200], ["阿联酋", 13710], ["美国", 11475]];
    const hot = [["真空保鲜盒四件套", 71200], ["不锈钢餐具三件套", 12410], ["竹制厨房三件套", 8400], ["不锈钢保温杯", 7050]];
    const trendSales = [0, 0, 0, 0, 0, 0, 0, 11475, 26200, 71810, 6240, 0];
    const trendProfit = [0, 0, 0, 0, 0, 0, 0, 2179, 5256, 18540, 1500, 0];
    const maxT = 78000;
    function poly(arr) {
      return arr.map(function (v, i) {
        const x = 28 + i * (560 / 11);
        const y = 168 - (v / maxT) * 140;
        return x.toFixed(1) + "," + y.toFixed(1);
      }).join(" ");
    }
    const area = "28,168 " + poly(trendSales) + " 588,168";
    const todos = notices.filter(function (n) { return n.kind === "待办" || n.kind === "协同"; }).slice(0, 6);
    const follow = [
      ["10-25", "Eastwind Wholesale Ltd", "王强"],
      ["10-27", "Fjord Lifestyle AS", "陈晓"],
      ["10-30", "Nordic Kitchen AB", "王强"],
      ["10-30", "Aurora Home Goods LLC", "张小燕"],
      ["11-02", "Cedar & Co. Pty Ltd", "张小燕"]
    ];
    return hero() +
      '<div class="kpis">' +
      kpi("#d7a0e2", "folder", "2", "待处理询盘", "inquiries-open") +
      kpi("#c9b0e8", "cart", "0", "待审核采购单", "purchases") +
      kpi("#e7b4d4", "truck", "2", "在途运输", "tracking") +
      kpi("#d4b8ea", "flag", "1", "待报关/结关", "customs") +
      kpi("#e0a8c8", "box", "3", "库存预警", "stock") +
      kpi("#e8c4dc", "coin", "1", "待审批费用", "finance") +
      "</div>" +
      '<div class="stats">' +
      stat("#d7a0e2", "本月新签订单", "0.00", "USD", "0 张 · 本年 115,725.00") +
      stat("#e0a8c8", "本季累计毛利", "27,475.30", "USD", "毛利率 23.74%（目标 12%）") +
      stat("#e7b4d4", "待收汇余额", "22,907.50", "USD", "本月已收汇 0.00") +
      stat("#c9b0e8", "有效客户", "8", "户", "本月询盘 6 条 · 报价 0 条") +
      stat("#d4b8ea", "待办完成率（近30天）", "16.7", "%", "已完成 2 · 待处理 10") +
      "</div>" +
      '<div class="grid-2"><div class="card"><h3>近 12 个月成交趋势（USD） <button data-jump="sales">销售分析</button></h3>' +
      '<div class="legend"><span><i class="sw" style="background:#d7a0e2"></i>成交金额</span><span><i class="sw" style="background:#e7b4d4"></i>毛利 · 峰值 71,810.00</span></div>' +
      '<svg viewBox="0 0 620 200" width="100%" height="210">' +
      '<polyline fill="rgba(215,160,226,.28)" stroke="#d7a0e2" stroke-width="2" points="' + area + '"/>' +
      '<polyline fill="none" stroke="#e7b4d4" stroke-width="2" stroke-dasharray="4 3" points="' + poly(trendProfit) + '"/>' +
      trendSales.map(function (_, i) {
        const x = 28 + i * (560 / 11);
        return '<text x="' + x + '" y="188" font-size="10" fill="#b08cb8" text-anchor="middle">' + (i + 1) + "月</text>";
      }).join("") +
      "</svg></div>" +
      '<div class="card"><h3>本年销售漏斗</h3><div class="funnel">' +
      funnel("客户询盘", 100, "#d7a0e2", "8 条") +
      funnel("报价单", 50, "#e4b8dc", "4 单 · 50%") +
      funnel("成交订单", 50, "#cbb0e8", "4 单 · 50%") +
      funnel("出货发运", 12.5, "#f0c8e4", "1 票 · 25%") +
      funnel("回款到账", 37.5, "#d8b4d0", "3 笔 · 14,923.50 USD") +
      "</div></div></div>" +
      '<div class="grid-3">' +
      '<div class="card"><h3>本年订单状态分布</h3>' + donut([
        { label: "待确认", value: 1, color: "#ead4ee" },
        { label: "已确认", value: 1, color: "#d7a0e2" },
        { label: "生产中", value: 2, color: "#e7b4d4" },
        { label: "已发货", value: 1, color: "#cbb0e8" }
      ], "5", "本年订单") + "</div>" +
      '<div class="card"><h3>业务员业绩排行（本年） <button data-jump="sales">全部</button></h3><div class="rank">' +
      rank(1, "王强", 84308.8, salesMax) + rank(2, "陈晓", 13710, salesMax) + rank(3, "张小燕", 11475, salesMax) +
      "</div></div>" +
      '<div class="card"><h3>销售目标达成（参考目标）</h3>' +
      donut([{ label: "已完成", value: 87, color: "#d7a0e2" }, { label: "未完成", value: 13, color: "#f6eaf4" }], "87%", "年度累计完成度", true) +
      '<div class="legend-list" style="margin-top:8px"><div><span>本月目标</span><span>11,000.00</span></div><div><span>本月已签</span><span>0.00</span></div><div><span>本月差额</span><span>11,000.00</span></div><div><span>年度累计</span><span>115,725.00 · 87%</span></div></div></div></div>' +
      '<div class="grid-3">' +
      '<div class="card"><h3>主要出口市场（本年 TOP）</h3><div class="hbar">' + market.map(function (m) { return barRow(m[0], m[1], 58100, "#c9a6de", money(m[1])); }).join("") + "</div></div>" +
      '<div class="card"><h3>热销产品 TOP（按报价金额）</h3><div class="hbar">' + hot.map(function (m) { return barRow(m[0], m[1], 71200, "#e0a8d4", money(m[1])); }).join("") + "</div></div>" +
      '<div class="card"><h3>应收账款结构 <button data-jump="finance">收汇</button></h3><div class="hbar">' +
      barRow("未到期", 22907.5, 22907.5, "#d7b0e0", money(22907.5)) +
      barRow("1-30 天", 0.01, 22907.5, "#ead0e8", "0.00") +
      barRow("31-60 天", 0.01, 22907.5, "#ead0e8", "0.00") +
      barRow("61-90 天", 0.01, 22907.5, "#e7c4dc", "0.00") +
      barRow("90 天以上", 0.01, 22907.5, "#e7c4dc", "0.00") +
      '</div><div class="foot-note">累计未收 22,907.50</div></div></div>' +
      '<div class="grid-3">' +
      '<div class="card"><h3>全链路数字化覆盖度</h3><div class="cover">' +
      cover("客户档案", "9 户") + cover("产品档案", "12 个") + cover("询盘记录", "8 条") +
      cover("报价单", "4 张") + cover("订单", "5 张") + cover("采购单", "2 张") +
      cover("出货单", "2 张") + cover("收汇单", "4 笔") + cover("供应商", "6 家") + cover("操作文档", "65 份") +
      "</div></div>" +
      '<div class="card"><h3>待办与协同（' + todos.length + '） <button data-jump="todos">全部</button></h3><div class="feed">' +
      todos.map(function (n) {
        return "<article>" + tag(n.kind) + "<div><b>" + esc(n.title) + "</b></div><span class=\"when\">" + esc(n.due) + "</span></article>";
      }).join("") + "</div></div>" +
      '<div class="card"><h3>今日待跟进客户 <button data-jump="follow">全部</button></h3><div class="feed">' +
      follow.map(function (f) {
        return "<article>" + tag(f[0]) + "<div>" + esc(f[1]) + "</div><span class=\"when\">" + esc(f[2]) + "</span></article>";
      }).join("") + "</div></div></div>";
  }
  function stat(color, name, num, unit, sub) {
    return '<div class="stat" style="--c:' + color + '"><div class="name">' + esc(name) + '</div><div class="num">' + num + ' <span style="font-size:12px;color:#a07eab">' + unit + "</span></div><div class=\"sub\">" + esc(sub) + "</div></div>";
  }
  function funnel(name, pct, color, extra) {
    return '<div class="row"><span>' + name + '</span><div class="bar"><i style="width:' + pct + "%;background:" + color + '"></i></div><span>' + extra + "</span></div>";
  }
  function rank(no, name, val, max) {
    return '<div class="row"><span class="no">' + no + "</span><span>" + esc(name) + '</span><div class="bar"><i style="width:' + (val / max * 100) + '%;background:#d7a0e2"></i></div><span class="num">' + money(val) + "</span></div>";
  }
  function cover(k, v) { return "<div><span>" + k + "</span><b>" + v + "</b></div>"; }

  function renderTodos() {
    const rows = applyFilter("todos", notices.map(function (n) {
      return Object.assign({}, n, { status: n.kind === "公告" ? "公告" : "未完成" });
    }), ["title", "body", "who", "kind"]);
    return pageHead("我的待办", "共 " + rows.length + " 条记录", btn("公告与协同消息", "", "goto-notices") + listTools("todos")) +
      filterBar("todos", ["未完成", "公告"]) +
      table([
        { key: "kind", label: "类型", tag: true },
        { key: "title", label: "事项" },
        { key: "body", label: "说明" },
        { key: "due", label: "时限" },
        { key: "who", label: "负责人" },
        { key: "status", label: "状态", tag: true }
      ], rows, { pick: "notices" });
  }

  function renderNotices() {
    const rows = applyFilter("notices", notices.map(function (n) {
      return Object.assign({}, n, { status: n.kind });
    }), ["title", "body", "who", "kind"]);
    return pageHead("公告与协同消息", "共 " + rows.length + " 条记录", btn("我的待办", "", "goto-todos") + listTools("notices")) +
      filterBar("notices", ["待办", "协同", "公告", "跟踪"]) +
      table([
        { key: "kind", label: "类型", tag: true },
        { key: "title", label: "标题" },
        { key: "body", label: "内容" },
        { key: "due", label: "时限" },
        { key: "who", label: "负责人" }
      ], rows, { pick: "notices" });
  }

  function customerCols() {
    return [
      { key: "no", label: "客户编号" },
      { key: "name", label: "客户名称（英文）" },
      { key: "grade", label: "等级" },
      { key: "country", label: "国家/地区" },
      { key: "owner", label: "业务员" },
      { key: "dept", label: "所属部门" },
      { key: "status", label: "客户状态", tag: true },
      { key: "last", label: "最近跟进" },
      { key: "next", label: "下次跟进" },
      { key: "inq", label: "询盘", num: true },
      { key: "quo", label: "报价", num: true },
      { key: "ord", label: "订单", num: true },
      { key: "sales", label: "累计成交(USD)", num: true, money: true },
      { key: "ar", label: "应收账款(USD)", num: true, money: true },
      { key: "tag", label: "标签" },
      { key: "since", label: "建档时间" }
    ];
  }
  function renderCustomers(onlyPool, pageId, title) {
    let rows = customers.slice();
    if (onlyPool) rows = rows.filter(function (r) { return r.status === "公海"; });
    if (pageId === "follow") {
      rows = rows.filter(function (r) { return r.next && r.next !== "—" && r.next < "2026-11-08"; });
    }
    rows = applyFilter(pageId, rows, ["no", "name", "country", "owner", "tag", "status"]);
    const buttons = listTools(pageId);
    const desc = pageId === "follow" ? "8 天内到期、已逾期与未来 7 天需要联系的客户" : "共 " + rows.length + " 条记录";
    return pageHead(title, desc, buttons) +
      filterBar(pageId, ["已成交", "跟进中", "新询盘", "公海"]) +
      table(customerCols(), rows, { pick: "customers" }) +
      '<div class="foot-note">' + rows.length + " 条记录</div>";
  }

  function renderInquiries(onlyOpen) {
    const pageId = onlyOpen ? "inquiries-open" : "inquiries";
    let rows = inquiries.slice();
    if (onlyOpen) rows = rows.filter(function (r) { return r.status === "待处理"; });
    rows = applyFilter(pageId, rows, ["no", "company", "contact", "product", "country"]);
    return pageHead(onlyOpen ? "待处理询盘" : "询盘管理", "共 " + rows.length + " 条记录",
      listTools(pageId)) +
      filterBar(pageId, ["待处理", "已报价", "已成交"]) +
      table([
        { key: "no", label: "询盘编号" },
        { key: "company", label: "公司名称" },
        { key: "contact", label: "联系人" },
        { key: "mail", label: "邮箱" },
        { key: "country", label: "国家" },
        { key: "source", label: "来源" },
        { key: "product", label: "产品名称" },
        { key: "qty", label: "意向数量" },
        { key: "expect", label: "期望" },
        { key: "follow", label: "跟进日期" },
        { key: "status", label: "状态", tag: true },
        { key: "quote", label: "报价" }
      ], rows, { pick: "inquiries" });
  }

  function renderProducts() {
    const rows = applyFilter("products", products, ["sku", "cn", "en", "cat"]);
    return pageHead("产品资料", "共 " + rows.length + " 条记录", listTools("products")) +
      filterBar("products", ["在售", "库存预警", "停产观察"]) +
      table([
        { key: "sku", label: "型号/货号" },
        { key: "cn", label: "中文品名" },
        { key: "en", label: "英文品名" },
        { key: "cat", label: "分类" },
        { key: "unit", label: "单位" },
        { key: "spec", label: "规格" },
        { key: "price", label: "参考单价USD", num: true, money: true },
        { key: "cost", label: "成本单价USD", num: true, money: true },
        { key: "hs", label: "HS 编码" },
        { key: "tax", label: "税率" },
        { key: "stock", label: "当前库存", num: true },
        { key: "status", label: "状态", tag: true },
        { key: "created", label: "创建时间" }
      ], rows, { pick: "products" });
  }

  function renderCategories() {
    const rows = applyFilter("categories", categories, ["name", "note"]).map(function (c) {
      return Object.assign({}, c, { count: products.filter(function (p) { return p.cat === c.name; }).length });
    });
    return pageHead("产品分类", "共 " + rows.length + " 个分类", listTools("categories")) +
      filterBar("categories", []) +
      table([
        { key: "name", label: "分类" },
        { key: "note", label: "说明" },
        { key: "count", label: "在档 SKU", num: true }
      ], rows, { pick: "categories" });
  }

  function renderQuotes(reviewOnly) {
    const pageId = reviewOnly ? "quotes-review" : "quotes";
    let rows = quotes.map(function (q) {
      return Object.assign({}, q, { _page: q.no === "BJ-2026-0004" ? "quote-doc" : "" });
    });
    if (reviewOnly) rows = rows.filter(function (r) { return r.status === "未提交"; });
    rows = applyFilter(pageId, rows, ["no", "customer", "owner", "status", "deal"]);
    return pageHead(reviewOnly ? "待审核报价" : "报价管理", "共 " + rows.length + " 条记录", listTools(pageId)) +
      (reviewOnly ? "" : '<div class="note">点击 BJ-2026-0004 打开报价单详情。</div>') +
      filterBar(pageId, ["已通过", "未提交"]) +
      table([
        { key: "no", label: "报价单号" },
        { key: "customer", label: "客户" },
        { key: "date", label: "报价日期" },
        { key: "until", label: "有效期至" },
        { key: "cur", label: "币种" },
        { key: "rate", label: "汇率" },
        { key: "term", label: "贸易术语" },
        { key: "freight", label: "运费", num: true, money: true },
        { key: "total", label: "总额(原币)", num: true, money: true },
        { key: "margin", label: "预计毛利", num: true, money: true },
        { key: "ratePct", label: "毛利率" },
        { key: "cartons", label: "总箱数", num: true },
        { key: "status", label: "状态", tag: true },
        { key: "deal", label: "成交", tag: true },
        { key: "owner", label: "业务员" }
      ], rows, { pick: "quotes" });
  }

  function renderOrders(asFlow) {
    const pageId = state.page === "order-flow" || asFlow ? "order-flow" : "orders";
    if (!asFlow) {
      /* keep filter key aligned with the open page */
    }
    const usePage = asFlow ? "order-flow" : "orders";
    const rows = applyFilter(usePage, orders.map(function (o) {
      return Object.assign({}, o, { _page: !asFlow && o.no === "PI-2612" ? "order-doc" : "" });
    }), ["no", "customer", "owner", "status"]);
    return pageHead(asFlow ? "订单进度协同" : "销售订单", "共 " + rows.length + " 条记录", listTools(usePage)) +
      (asFlow ? "" : '<div class="note">点击 PI-2612 打开订单详情。</div>') +
      filterBar(usePage, ["待审核", "已确认", "生产中", "已发货"]) +
      table([
        { key: "no", label: "合同号 / PI" },
        { key: "customer", label: "客户" },
        { key: "amount", label: "订单总额 USD", num: true, money: true },
        { key: "signed", label: "签约日期" },
        { key: "delivery", label: "交货日期" },
        { key: "status", label: "状态", tag: true },
        { key: "ship", label: "出运" },
        { key: "owner", label: "业务员" }
      ], rows, { pick: "orders" });
  }

  function renderFlow() {
    return renderOrders(true);
  }

  function docShell(title, tags, actions, metas, lines, lineCols) {
    const remembered = state.remarks[state.page] ? '<div class="note">' + esc(state.remarks[state.page]) + "</div>" : "";
    return '<div class="doc"><div class="doc-top"><div><h2>' + esc(title) + " " + tags + '</h2></div><div class="actions">' + actions + "</div></div>" +
      remembered +
      '<div class="meta">' + metas.map(function (m) { return "<div>" + esc(m[0]) + "<b>" + esc(m[1]) + "</b></div>"; }).join("") + "</div></div>" +
      table(lineCols, lines);
  }

  function renderQuoteDoc() {
    return docShell("报价单 BJ-2026-0004", tag("已成交") + tag("已通过"),
      btn("编辑", "", "edit") + btn("查看订单", "primary", "goto-order") + btn("打印报价单 Quotation", "", "print") + btn("返回列表", "", "back-quotes"),
      [["客户", "Golden Sun Trading FZCO"], ["金额（原币）", "USD 13,710.00"], ["报价日期", "2026-10-12"], ["报价单号", "BJ-2026-0004"], ["贸易术语", "FOB 宁波"], ["业务员", "陈晓（外贸二部）"], ["有效期至", "2026-11-11"], ["毛利率", "25.02%"]],
      [
        { sku: "SH-GF-3012", name: "不锈钢餐具三件套", qty: "2,400 套", price: "2.15", amount: "5,160.00" },
        { sku: "SH-DW-1001", name: "不锈钢保温杯 500ml", qty: "1,500 件", price: "3.40", amount: "5,100.00" },
        { sku: "SH-PK-1104", name: "牛皮纸礼盒", qty: "4,000 件", price: "0.86", amount: "3,450.00" }
      ],
      [{ key: "sku", label: "型号" }, { key: "name", label: "品名" }, { key: "qty", label: "数量" }, { key: "price", label: "单价 USD", num: true }, { key: "amount", label: "金额 USD", num: true }]);
  }

  function renderOrderDoc() {
    return docShell("订单 PI-2612", tag("待审核"),
      btn("编辑", "", "edit") + btn("提交评审", "", "flow") + btn("确认订单", "primary", "flow") + btn("审核通过", "", "flow") + btn("驳回", "danger", "flow") +
      btn("打印形式发票 PI", "", "print") + btn("打印商业发票 CI", "", "print") + btn("打印装箱单 PL", "", "print") + btn("打印销售合同", "", "print") + btn("返回列表", "", "back-orders"),
      [["客户", "Cedar & Co. Pty Ltd"], ["订单总额", "USD 6,240.00"], ["交货日期", "2026-12-15"], ["签约日期", "2026-10-20"], ["合同号 / PI", "PI-2612"], ["贸易术语", "FOB 宁波"], ["业务员", "张小燕（外贸一部）"], ["目的港", "悉尼"]],
      [{ sku: "SH-BS-5001", name: "折叠购物袋", qty: "8,000 件", price: "0.78", amount: "6,240.00", cbm: "19.8" }],
      [{ key: "sku", label: "型号" }, { key: "name", label: "品名" }, { key: "qty", label: "数量" }, { key: "price", label: "单价 USD", num: true }, { key: "amount", label: "金额 USD", num: true }, { key: "cbm", label: "体积 CBM", num: true }]);
  }

  function renderPurchaseDoc() {
    return docShell("采购单 CG-2026-0005", tag("全部入库") + tag("已通过"),
      btn("编辑", "", "edit") + btn("登记付款", "", "flow") + btn("结案", "", "flow") + btn("打印采购合同", "", "print") + btn("返回列表", "", "back-purchases"),
      [["供应商", "安吉竹韵家居电器厂"], ["关联销售订单", "PI-2609"], ["价格合计", "USD 20,420.00"], ["下单日期", "2026-08-18"], ["采购单号", "CG-2026-0005"], ["入库", "全部入库"], ["付款", "已付 70%"], ["跟单", "王强"]],
      [
        { sku: "SH-KW-2005", name: "竹制厨房三件套", qty: "3,200 套", price: "3.15", amount: "10,080.00" },
        { sku: "SH-KW-2002", name: "铸铁奶锅（旅行）", qty: "2,800 件", price: "3.70", amount: "10,340.00" }
      ],
      [{ key: "sku", label: "型号" }, { key: "name", label: "品名" }, { key: "qty", label: "数量" }, { key: "price", label: "单价 USD", num: true }, { key: "amount", label: "金额 USD", num: true }]);
  }

  function renderPurchases() {
    const rows = applyFilter("purchases", purchases.map(function (p) {
      return Object.assign({}, p, { _page: p.no === "CG-2026-0005" ? "purchase-doc" : "" });
    }), ["no", "supplier", "order"]);
    return pageHead("采购单", "共 " + rows.length + " 条记录", listTools("purchases")) +
      '<div class="note">点击 CG-2026-0005 打开采购单详情。</div>' +
      filterBar("purchases", ["已通过"]) +
      table([
        { key: "no", label: "采购单号" },
        { key: "supplier", label: "供应商" },
        { key: "order", label: "关联销售订单" },
        { key: "amount", label: "价格合计 USD", num: true, money: true },
        { key: "date", label: "下单日期" },
        { key: "inbound", label: "入库", tag: true },
        { key: "status", label: "状态", tag: true }
      ], rows, { pick: "purchases" });
  }

  function renderSuppliers() {
    const rows = applyFilter("suppliers", suppliers, ["no", "name", "city", "cat", "contact"]);
    return pageHead("供应商", "共 " + rows.length + " 家", listTools("suppliers")) +
      filterBar("suppliers", []) +
      table([
        { key: "no", label: "编号" }, { key: "name", label: "名称" }, { key: "city", label: "城市" },
        { key: "contact", label: "联系人" }, { key: "phone", label: "电话" }, { key: "cat", label: "品类" }, { key: "score", label: "等级" }
      ], rows, { pick: "suppliers" });
  }

  function renderStock() {
    const rows = applyFilter("stock", stock, ["sku", "name", "warehouse", "state"], "state");
    return pageHead("库存查询", "共 " + rows.length + " 条记录", listTools("stock")) +
      filterBar("stock", ["正常", "库存预警"]) +
      table([
        { key: "sku", label: "型号" }, { key: "name", label: "品名" }, { key: "warehouse", label: "仓库" },
        { key: "bin", label: "仓位" }, { key: "state", label: "库存状态", tag: true },
        { key: "onhand", label: "现有库存", num: true }, { key: "reserved", label: "已占用", num: true },
        { key: "avail", label: "可用", num: true }, { key: "inn", label: "累计入库", num: true },
        { key: "out", label: "累计出库", num: true }, { key: "cost", label: "加权成本", num: true, money: true },
        { key: "amount", label: "库存金额", num: true, money: true }, { key: "safety", label: "安全库存", num: true },
        { key: "batch", label: "批次" }, { key: "updated", label: "更新时间" }
      ], rows, { pick: "stock" });
  }

  function renderMoves() {
    const rows = applyFilter("stock-moves", moves, ["no", "sku", "name", "type", "who"], "type");
    return pageHead("出入库单", "共 " + rows.length + " 条记录", listTools("stock-moves")) +
      filterBar("stock-moves", ["采购入库", "销售出库"]) +
      table([
        { key: "no", label: "单号" }, { key: "sku", label: "型号" }, { key: "name", label: "品名" },
        { key: "type", label: "类型", tag: true }, { key: "qty", label: "数量", num: true },
        { key: "warehouse", label: "仓库" }, { key: "who", label: "经办" }, { key: "date", label: "日期" }
      ], rows, { pick: "moves" });
  }

  function renderShipments(asTrack) {
    const pageId = asTrack ? "tracking" : "shipments";
    const rows = applyFilter(pageId, shipments.map(function (s) {
      return Object.assign({}, s, { _page: !asTrack && s.no === "SH-2026-0002" ? "shipment-doc" : "" });
    }), ["no", "customer", "order", "status"]);
    return pageHead(asTrack ? "物流轨迹" : "出货单", "共 " + rows.length + " 条记录", listTools(pageId)) +
      (asTrack ? "" : '<div class="note">点击 SH-2026-0002 打开出货单详情。</div>') +
      filterBar(pageId, ["已订舱", "在途"]) +
      table([
        { key: "no", label: "出货单号" }, { key: "customer", label: "客户" }, { key: "order", label: "销售订单" },
        { key: "mode", label: "运输方式" }, { key: "status", label: "状态", tag: true },
        { key: "etd", label: "ETD" }, { key: "eta", label: "ETA" }
      ], rows, { pick: "shipments" });
  }

  function renderShipmentDoc() {
    return docShell("出货单 SH-2026-0002", tag("已订舱"),
      btn("编辑", "", "edit") + btn("生成报关单", "primary", "goto-custom") + btn("已装柜", "", "flow") +
      btn("打印装箱单 Packing List", "", "print") + btn("打印出货明细", "", "print") + btn("制作单证", "", "goto-docs") + btn("返回列表", "", "back-shipments"),
      [["客户", "Golden Sun Trading FZCO"], ["销售订单", "PI-2611"], ["运输方式", "海运 / Sea"], ["出货单号", "SH-2026-0002"], ["ETD", "2026-11-18"], ["ETA", "2026-12-06"], ["起运港", "宁波"], ["目的港", "杰贝阿里"]],
      [
        { sku: "SH-GF-3012", name: "不锈钢餐具三件套", qty: "2,400 套", ctn: "60", gw: "1,180" },
        { sku: "SH-DW-1001", name: "不锈钢保温杯 500ml", qty: "1,500 件", ctn: "22", gw: "860" }
      ],
      [{ key: "sku", label: "型号" }, { key: "name", label: "品名" }, { key: "qty", label: "数量" }, { key: "ctn", label: "箱数", num: true }, { key: "gw", label: "毛重 KG", num: true }]);
  }

  function renderTracking() {
    return renderShipments(true);
  }

  function renderCustoms() {
    const rows = applyFilter("customs", customs.map(function (c) {
      return Object.assign({}, c, { _page: c.no === "BG-2026-0002" ? "custom-doc" : "" });
    }), ["no", "customer", "order", "ship", "status"]);
    return pageHead("报关单", "共 " + rows.length + " 条记录", listTools("customs")) +
      '<div class="note">点击 BG-2026-0002 打开报关单详情。</div>' +
      filterBar("customs", ["草稿", "已申报"]) +
      table([
        { key: "no", label: "报关单号" }, { key: "customer", label: "境外客户" }, { key: "order", label: "销售订单" },
        { key: "ship", label: "关联出货单" }, { key: "port", label: "口岸" }, { key: "status", label: "状态", tag: true }
      ], rows, { pick: "customs" });
  }

  function renderCustomDoc() {
    return docShell("报关单 BG-2026-0002", tag("草稿"),
      btn("编辑", "", "edit") + btn("已申报", "", "flow") + btn("制作报关单证", "primary", "goto-docs") + btn("打印报关资料", "", "print") + btn("返回列表", "", "back-customs"),
      [["境外客户", "Golden Sun Trading FZCO"], ["销售订单", "PI-2611"], ["关联出货单", "SH-2026-0002"], ["报关编号", "BG-2026-0002"], ["出境口岸", "宁波"], ["贸易方式", "一般贸易"], ["成交方式", "FOB"], ["海关报关单号", "—"]],
      [
        { hs: "8215990000", name: "不锈钢餐具", qty: "2,400 套", amount: "5,160.00" },
        { hs: "9617001900", name: "不锈钢真空容器", qty: "1,500 件", amount: "5,100.00" }
      ],
      [{ key: "hs", label: "HS 编码" }, { key: "name", label: "申报品名" }, { key: "qty", label: "数量" }, { key: "amount", label: "金额 USD", num: true }]);
  }

  function renderFinance() {
    const ar = applyFilter("finance", receivables, ["customer", "invoice", "bucket"]);
    const feeRows = applyFilter("finance", fees, ["no", "item", "who", "status"]);
    const total = receivables.reduce(function (s, r) { return s + Number(r.amount || 0); }, 0);
    return pageHead("财务管理", "待收汇 " + money(total) + " · 费用 " + fees.length + " 笔",
      btn("添加", "primary", "add-ar") + btn("添加费用", "", "add-fee") + btn("删除", "danger", "delete-rows") + btn("导出 CSV", "", "export-finance")) +
      filterBar("finance", []) +
      '<div class="card"><h3>应收账款</h3>' + table([
        { key: "customer", label: "客户" }, { key: "invoice", label: "发票/合同" },
        { key: "amount", label: "未收 USD", num: true, money: true }, { key: "bucket", label: "账龄", tag: true }, { key: "due", label: "到期日" }
      ], ar, { pick: "receivables" }) + '<div class="foot-note">合计未收 ' + money(total) + "</div></div>" +
      '<div class="card" style="margin-top:12px"><h3>费用报销</h3>' + table([
        { key: "no", label: "单号" }, { key: "item", label: "事由" }, { key: "who", label: "申请人" },
        { key: "amount", label: "金额 CNY", num: true, money: true }, { key: "status", label: "状态", tag: true }
      ], feeRows, { pick: "fees" }) + "</div>";
  }

  function renderSales() {
    const sum = months.reduce(function (a, r) {
      a.orders += r.orders; a.sales += r.sales; a.cost += r.cost; a.freight += r.freight;
      a.rebate += r.rebate; a.profit += r.profit; a.received += r.received;
      return a;
    }, { orders: 0, sales: 0, cost: 0, freight: 0, rebate: 0, profit: 0, received: 0 });
    const monthRows = months.map(function (r) {
      return {
        m: r.m, orders: r.orders.toFixed(2), sales: money(r.sales), cost: money(r.cost),
        freight: money(r.freight), rebate: money(r.rebate), profit: money(r.profit),
        rate: (r.profit / r.sales * 100).toFixed(2), received: money(r.received),
        share: (r.sales / sum.sales * 100).toFixed(1) + "%"
      };
    });
    monthRows.push({
      m: "合计", orders: sum.orders.toFixed(2), sales: money(sum.sales), cost: money(sum.cost),
      freight: money(sum.freight), rebate: money(sum.rebate), profit: money(sum.profit),
      rate: "23.74", received: money(sum.received), share: "100%"
    });
    const tops = applyFilter("sales", saleCustomers, ["no", "name", "country"]);
    const goods = applyFilter("sales", saleGoods, ["sku", "name"]);
    return pageHead("销售分析", "统计区间：2026-01-01 ~ 2026-12-01", listTools("sales") + btn("打印 / 导出 PDF", "", "print")) +
      filterBar("sales", []) +
      '<div class="card"><h3>月度成交与毛利</h3>' + table([
        { key: "m", label: "月份" }, { key: "orders", label: "订单数", num: true },
        { key: "sales", label: "成交金额USD", num: true }, { key: "cost", label: "采购成本", num: true },
        { key: "freight", label: "运杂费用", num: true }, { key: "rebate", label: "退税", num: true },
        { key: "profit", label: "毛利", num: true }, { key: "rate", label: "毛利率%", num: true },
        { key: "received", label: "已收汇", num: true }, { key: "share", label: "占比" }
      ], monthRows) + "</div>" +
      '<div class="card" style="margin-top:12px"><h3>成交客户 TOP10</h3>' + table([
        { key: "no", label: "客户编号" }, { key: "name", label: "客户" }, { key: "country", label: "国家" },
        { key: "orders", label: "订单", num: true }, { key: "sales", label: "金额USD", num: true }, { key: "profit", label: "毛利USD", num: true }
      ], tops, { pick: "saleCustomers" }) + "</div>" +
      '<div class="card" style="margin-top:12px"><h3>成交产品 TOP10</h3>' + table([
        { key: "sku", label: "型号" }, { key: "name", label: "品名" }, { key: "unit", label: "单位" },
        { key: "qty", label: "数量", num: true }, { key: "amount", label: "金额USD", num: true }, { key: "profit", label: "毛利USD", num: true }
      ], goods, { pick: "saleGoods" }) + "</div>";
  }

  function renderInquiryTrend() {
    const series = [1, 0, 1, 1, 0, 1, 0, 1, 2, 1, 0, 0];
    const rows = applyFilter("inquiry-trend", inquiries, ["no", "company", "product", "country", "status"]);
    return pageHead("询盘变化", "共 " + rows.length + " 条询盘，可按关键词筛选", listTools("inquiry-trend")) +
      '<div class="card" style="margin-bottom:12px"><div class="hbar">' + series.map(function (n, i) {
        return barRow((i + 1) + "月", n || 0.15, 2, "#d7a0e2", n + " 条");
      }).join("") + "</div></div>" +
      filterBar("inquiry-trend", ["待处理", "已报价", "已成交"]) +
      table([
        { key: "no", label: "询盘编号" }, { key: "company", label: "公司名称" },
        { key: "country", label: "国家" }, { key: "product", label: "产品名称" },
        { key: "status", label: "状态", tag: true }, { key: "follow", label: "跟进日期" }
      ], rows, { pick: "inquiries" });
  }

  function renderDocs() {
    const rows = applyFilter("docs", papers, ["doc", "ref", "customer", "status"]);
    return pageHead("单证中心", "共 " + rows.length + " 份", listTools("docs") + btn("打印当前清单", "", "print")) +
      filterBar("docs", ["待审核", "已通过", "草稿", "已订舱", "已确认"]) +
      table([
        { key: "doc", label: "单证" }, { key: "ref", label: "编号" }, { key: "customer", label: "对象" }, { key: "status", label: "状态", tag: true }
      ], rows, { pick: "papers" });
  }

  function renderSettings() {
    const s = state.settings || {};
    const cur = s.currency || "USD 美元";
    return pageHead("系统设置", "保存在这台浏览器里，不需要登录", btn("保存", "primary", "save")) +
      '<div class="card"><form class="form" id="settings-form" onsubmit="return false">' +
      '<label>公司名称</label><input name="company" value="' + esc(s.company || "SOHO 外贸ERP") + '">' +
      '<label>本位币</label><select name="currency"><option' + (cur.indexOf("USD") === 0 ? " selected" : "") + '>USD 美元</option><option' + (cur.indexOf("CNY") === 0 ? " selected" : "") + '>CNY 人民币</option></select>' +
      '<label>会计年度</label><input name="year" value="' + esc(s.year || "2026") + '">' +
      '<label>默认起运港</label><input name="port" value="' + esc(s.port || "宁波") + '">' +
      "<label>时区</label><input value=\"Asia/Shanghai · GMT+8\" readonly>" +
      "<label>运行环境</label><input value=\"v1.0 · 本地运行\" readonly>" +
      "</form></div>";
  }

  const VIEW = {
    clocks: renderClocks,
    overview: renderOverview,
    todos: renderTodos,
    notices: renderNotices,
    follow: function () { return renderCustomers(false, "follow", "跟进提醒"); },
    customers: function () { return renderCustomers(false, "customers", "客户管理"); },
    pool: function () { return renderCustomers(true, "pool", "客户公海"); },
    inquiries: function () { return renderInquiries(false); },
    "inquiries-open": function () { return renderInquiries(true); },
    products: renderProducts,
    categories: renderCategories,
    quotes: function () { return renderQuotes(false); },
    "quotes-review": function () { return renderQuotes(true); },
    "quote-doc": renderQuoteDoc,
    orders: renderOrders,
    "order-doc": renderOrderDoc,
    "order-flow": renderFlow,
    purchases: renderPurchases,
    "purchase-doc": renderPurchaseDoc,
    suppliers: renderSuppliers,
    stock: renderStock,
    "stock-moves": renderMoves,
    shipments: renderShipments,
    "shipment-doc": renderShipmentDoc,
    tracking: renderTracking,
    customs: renderCustoms,
    "custom-doc": renderCustomDoc,
    finance: renderFinance,
    sales: renderSales,
    "inquiry-trend": renderInquiryTrend,
    docs: renderDocs,
    settings: renderSettings
  };

  function renderStage() {
    const fn = VIEW[state.page] || renderOverview;
    document.getElementById("stage").innerHTML = fn();
  }

  function readFilter(pageId) {
    const bar = document.querySelector('.filters[data-filter="' + pageId + '"]');
    if (!bar) return;
    state.filters[pageId] = {
      q: bar.querySelector("[data-q]").value.trim(),
      status: bar.querySelector("[data-status]") ? bar.querySelector("[data-status]").value : "全部"
    };
  }

  function csvOf(name, columns, rows) {
    const head = columns.map(function (c) { return c.label; }).join(",");
    const body = rows.map(function (r) {
      return columns.map(function (c) { return '"' + String(r[c.key] == null ? "" : r[c.key]).replace(/"/g, '""') + '"'; }).join(",");
    }).join("\n");
    const blob = new Blob(["\ufeff" + head + "\n" + body], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name + ".csv";
    a.click();
    toast("已导出 " + name + ".csv");
  }

  const DB_KEY = "soho-erp-local";
  const BUCKETS = {
    customers: customers, inquiries: inquiries, products: products, quotes: quotes, orders: orders,
    purchases: purchases, suppliers: suppliers, stock: stock, moves: moves, shipments: shipments,
    customs: customs, notices: notices, fees: fees, papers: papers, receivables: receivables,
    categories: categories, saleCustomers: saleCustomers, saleGoods: saleGoods
  };
  const FORM_FOR = {
    customers: "customer", pool: "customer", follow: "customer",
    inquiries: "inquiry", "inquiries-open": "inquiry", "inquiry-trend": "inquiry",
    products: "product", categories: "category",
    quotes: "quote", "quotes-review": "quote",
    orders: "order", "order-flow": "order",
    purchases: "purchase", suppliers: "supplier",
    stock: "stock", "stock-moves": "move",
    shipments: "shipment", tracking: "shipment",
    customs: "custom", notices: "notice", todos: "notice",
    finance: "fee", docs: "paper", sales: "saleCustomer", clocks: "city"
  };

  function uid() {
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }
  function today() {
    const p = zonedParts(new Date(), "Asia/Shanghai");
    return p.year + "-" + p.month + "-" + p.day;
  }
  function stamp(arr) {
    arr.forEach(function (r) { if (r && !r._id) r._id = uid(); });
  }
  function stampAll() {
    Object.keys(BUCKETS).forEach(function (k) { stamp(BUCKETS[k]); });
    stamp(state.cities);
  }
  function nextCode(arr, key, prefix, width) {
    let max = 0;
    arr.forEach(function (r) {
      const s = String(r[key] || "");
      if (s.indexOf(prefix) !== 0) return;
      const n = parseInt(s.slice(prefix.length), 10);
      if (!isNaN(n)) max = Math.max(max, n);
    });
    let num = String(max + 1);
    if (width) num = num.padStart(width, "0");
    return prefix + num;
  }
  function snapshot() {
    const data = { cities: state.cities, remarks: state.remarks, settings: state.settings };
    Object.keys(BUCKETS).forEach(function (k) { data[k] = BUCKETS[k]; });
    return data;
  }
  function applySnapshot(data) {
    if (!data || typeof data !== "object") return;
    Object.keys(BUCKETS).forEach(function (k) {
      if (Array.isArray(data[k])) BUCKETS[k].splice(0, BUCKETS[k].length, ...data[k]);
    });
    if (Array.isArray(data.cities)) {
      state.cities = data.cities.map(function (c) { return Object.assign({}, c); });
    }
    if (data.remarks && typeof data.remarks === "object") state.remarks = data.remarks;
    if (data.settings && typeof data.settings === "object") {
      state.settings = Object.assign({ company: "SOHO 外贸ERP", currency: "USD 美元", year: "2026", port: "宁波" }, data.settings);
    }
    stampAll();
  }
  function saveLocalOnly() {
    try { localStorage.setItem(DB_KEY, JSON.stringify(snapshot())); } catch (err) { /* private mode */ }
  }
  let stateVersion = 0;
  let pushBusy = 0;
  let pushChain = Promise.resolve();
  let apiBase = false;
  let localDirty = false;
  function apiUrl(path) {
    return apiBase + path;
  }
  function pushState() {
    const body = JSON.stringify(snapshot());
    try { localStorage.setItem(DB_KEY, body); } catch (err) { /* private mode */ }
    if (apiBase === null) return Promise.resolve();
    if (apiBase === false) {
      localDirty = true;
      return Promise.resolve();
    }
    localDirty = false;
    pushBusy += 1;
    const job = pushChain.then(function () {
      return fetch(apiUrl("/api/state"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body
      }).then(function (res) {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      }).then(function (data) {
        if (data && data.version) stateVersion = data.version;
      });
    });
    pushChain = job.catch(function () {
      apiBase = null;
    });
    job.then(function () { pushBusy -= 1; }, function () { pushBusy -= 1; });
    return job;
  }
  function saveDb() {
    pushState();
  }
  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return;
      applySnapshot(JSON.parse(raw));
    } catch (err) { /* keep seed data */ }
  }
  function bootServer() {
    const origin = location.protocol === "file:" ? "http://127.0.0.1:8765" : "";
    fetch(origin + "/api/health", { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("offline");
      apiBase = origin;
      if (localDirty) {
        pushState();
        return null;
      }
      return fetch(apiUrl("/api/state"), { cache: "no-store" });
    }).then(function (res) {
      if (!res) return null;
      if (!res.ok) throw new Error("offline");
      return res.json();
    }).then(function (data) {
      if (!data) return;
      const ready = Array.isArray(data.customers) && data.customers.length;
      if (!ready) {
        pushState();
        return;
      }
      if (pushBusy || localDirty) return;
      applySnapshot(data);
      stateVersion = data.version || 0;
      saveLocalOnly();
      renderNav();
      renderTabs();
      renderStage();
    }).catch(function () {
      apiBase = null;
    });
  }
  function pullServer() {
    if (typeof apiBase !== "string" || pushBusy || document.getElementById("record-mask")) return;
    const active = document.activeElement;
    if (active && active.matches && active.matches("input, textarea, select")) return;
    fetch(apiUrl("/api/state"), { cache: "no-store" }).then(function (res) {
      if (!res.ok) return null;
      return res.json();
    }).then(function (data) {
      if (!data || !data.version || data.version <= stateVersion || pushBusy) return;
      if (document.getElementById("record-mask")) return;
      applySnapshot(data);
      stateVersion = data.version;
      saveLocalOnly();
      renderStage();
    }).catch(function () { /* keep the list on screen */ });
  }
  function fieldHtml(f, preset) {
    const val = preset && preset[f.key] != null ? preset[f.key] : (f.value || "");
    if (f.type === "select") {
      return "<label>" + esc(f.label) + "</label><select name=\"" + f.key + "\">" + f.options.map(function (op) {
        return "<option" + (op === val ? " selected" : "") + ">" + esc(op) + "</option>";
      }).join("") + "</select>";
    }
    if (f.type === "textarea") {
      return "<label>" + esc(f.label) + "</label><textarea name=\"" + f.key + "\">" + esc(val) + "</textarea>";
    }
    return "<label>" + esc(f.label) + (f.required ? " *" : "") + "</label><input name=\"" + f.key + "\" type=\"" + (f.type || "text") + "\" value=\"" + esc(val) + "\">";
  }
  function closeForm() {
    const mask = document.getElementById("record-mask");
    if (mask) mask.remove();
  }
  function readForm(mask, fields) {
    const v = {};
    fields.forEach(function (f) {
      const el = mask.querySelector('[name="' + f.key + '"]');
      v[f.key] = el ? el.value.trim() : "";
    });
    return v;
  }
  const FORMS = {
    customer: {
      title: "新增客户",
      hint: "保存后出现在客户列表，并留在这台浏览器里。",
      bucket: "customers",
      fields: [
        { key: "name", label: "客户名称（英文）", required: true },
        { key: "country", label: "国家/地区", required: true },
        { key: "grade", label: "等级", type: "select", options: ["C 普通客户 / Regular", "A 重点客户 / Key Account", "B 成长客户 / Growing", "D 潜在客户 / Potential"] },
        { key: "owner", label: "业务员", type: "select", options: ["王强", "陈晓", "张小燕"] },
        { key: "dept", label: "所属部门", type: "select", options: ["外贸一部", "外贸二部"] },
        { key: "status", label: "客户状态", type: "select", options: ["跟进中", "新询盘", "已成交", "公海"] },
        { key: "tag", label: "标签" },
        { key: "next", label: "下次跟进", type: "date" }
      ],
      build: function (v) {
        return { _id: uid(), no: nextCode(customers, "no", "KH-2026-", 4), name: v.name, grade: v.grade, country: v.country, owner: v.owner, dept: v.dept, status: v.status || "跟进中", last: today(), next: v.next || "—", inq: 0, quo: 0, ord: 0, sales: 0, ar: 0, tag: v.tag || "新客户", since: today() };
      }
    },
    inquiry: {
      title: "新增询盘",
      bucket: "inquiries",
      fields: [
        { key: "company", label: "公司名称", required: true },
        { key: "contact", label: "联系人", required: true },
        { key: "mail", label: "邮箱" },
        { key: "country", label: "国家", required: true },
        { key: "source", label: "来源", type: "select", options: ["官网表单", "展会名片", "阿里询盘", "老客户复购", "独立站"] },
        { key: "product", label: "产品名称", required: true },
        { key: "qty", label: "意向数量" },
        { key: "expect", label: "期望交期" },
        { key: "follow", label: "跟进日期", type: "date" },
        { key: "status", label: "状态", type: "select", options: ["待处理", "已报价", "已成交"] }
      ],
      build: function (v) {
        return { _id: uid(), no: nextCode(inquiries, "no", "XP-2026-", 4), company: v.company, contact: v.contact, mail: v.mail, country: v.country, source: v.source, product: v.product, qty: v.qty || "—", expect: v.expect || "—", follow: v.follow || today(), status: v.status || "待处理", quote: "—" };
      }
    },
    product: {
      title: "新增产品",
      bucket: "products",
      fields: [
        { key: "cn", label: "中文品名", required: true },
        { key: "en", label: "英文品名" },
        { key: "cat", label: "分类", required: true },
        { key: "unit", label: "单位", value: "件 / Pieces" },
        { key: "spec", label: "规格" },
        { key: "price", label: "参考单价 USD", type: "number" },
        { key: "cost", label: "成本单价 USD", type: "number" },
        { key: "hs", label: "HS 编码" },
        { key: "status", label: "状态", type: "select", options: ["在售", "库存预警", "停产观察"] }
      ],
      build: function (v) {
        return { _id: uid(), sku: nextCode(products, "sku", "SH-NEW-", 3), cn: v.cn, en: v.en || v.cn, cat: v.cat, unit: v.unit || "件 / Pieces", spec: v.spec || "—", price: Number(v.price || 0), cost: Number(v.cost || 0), hs: v.hs || "—", tax: "13%", stock: 0, status: v.status || "在售", created: today() };
      }
    },
    category: {
      title: "新增分类",
      bucket: "categories",
      fields: [
        { key: "name", label: "分类名称", required: true },
        { key: "note", label: "说明" }
      ],
      build: function (v) { return { _id: uid(), name: v.name, note: v.note || "—" }; }
    },
    quote: {
      title: "新增报价单",
      bucket: "quotes",
      fields: [
        { key: "customer", label: "客户", required: true },
        { key: "date", label: "报价日期", type: "date" },
        { key: "until", label: "有效期至", type: "date" },
        { key: "total", label: "总额 USD", type: "number", required: true },
        { key: "owner", label: "业务员", type: "select", options: ["王强", "陈晓", "张小燕"] },
        { key: "status", label: "状态", type: "select", options: ["未提交", "已通过"] },
        { key: "deal", label: "成交", type: "select", options: ["已发送", "客户确认", "已成交"] }
      ],
      build: function (v) {
        const total = Number(v.total || 0);
        return { _id: uid(), no: nextCode(quotes, "no", "BJ-2026-", 4), customer: v.customer, date: v.date || today(), until: v.until || today(), cur: "USD 美元", rate: "1.000000", term: "指定港口上交货 / Free On Board", freight: 0, total: total, cny: total, margin: 0, ratePct: "—", cartons: 0, status: v.status || "未提交", deal: v.deal || "已发送", owner: v.owner };
      }
    },
    order: {
      title: "新增销售订单",
      bucket: "orders",
      fields: [
        { key: "customer", label: "客户", required: true },
        { key: "amount", label: "订单总额 USD", type: "number", required: true },
        { key: "signed", label: "签约日期", type: "date" },
        { key: "delivery", label: "交货日期", type: "date" },
        { key: "owner", label: "业务员", type: "select", options: ["王强", "陈晓", "张小燕"] },
        { key: "status", label: "状态", type: "select", options: ["待审核", "已确认", "生产中", "已发货"] }
      ],
      build: function (v) {
        return { _id: uid(), no: nextCode(orders, "no", "PI-", 0), customer: v.customer, amount: Number(v.amount || 0), delivery: v.delivery || today(), signed: v.signed || today(), status: v.status || "待审核", ship: "未出运", owner: v.owner };
      }
    },
    purchase: {
      title: "新增采购单",
      bucket: "purchases",
      fields: [
        { key: "supplier", label: "供应商", required: true },
        { key: "order", label: "关联销售订单" },
        { key: "amount", label: "价格合计 USD", type: "number", required: true },
        { key: "date", label: "下单日期", type: "date" },
        { key: "inbound", label: "入库", type: "select", options: ["未入库", "部分入库", "全部入库"] },
        { key: "status", label: "状态", type: "select", options: ["待审核", "已通过"] }
      ],
      build: function (v) {
        return { _id: uid(), no: nextCode(purchases, "no", "CG-2026-", 4), supplier: v.supplier, order: v.order || "—", amount: Number(v.amount || 0), date: v.date || today(), status: v.status || "待审核", inbound: v.inbound || "未入库" };
      }
    },
    supplier: {
      title: "新增供应商",
      bucket: "suppliers",
      fields: [
        { key: "name", label: "名称", required: true },
        { key: "city", label: "城市", required: true },
        { key: "contact", label: "联系人", required: true },
        { key: "phone", label: "电话" },
        { key: "cat", label: "品类", required: true },
        { key: "score", label: "等级", type: "select", options: ["A", "B", "C"] }
      ],
      build: function (v) {
        return { _id: uid(), no: nextCode(suppliers, "no", "GYS-", 3), name: v.name, city: v.city, contact: v.contact, phone: v.phone || "—", cat: v.cat, score: v.score || "B" };
      }
    },
    stock: {
      title: "新增库存",
      bucket: "stock",
      fields: [
        { key: "sku", label: "型号", required: true },
        { key: "name", label: "品名", required: true },
        { key: "warehouse", label: "仓库", required: true },
        { key: "bin", label: "仓位" },
        { key: "onhand", label: "现有库存", type: "number" },
        { key: "safety", label: "安全库存", type: "number" },
        { key: "state", label: "库存状态", type: "select", options: ["正常", "库存预警"] }
      ],
      build: function (v) {
        const onhand = Number(v.onhand || 0);
        return { _id: uid(), sku: v.sku, name: v.name, warehouse: v.warehouse, bin: v.bin || "—", state: v.state || "正常", onhand: onhand, reserved: 0, avail: onhand, inn: onhand, out: 0, cost: 0, amount: 0, safety: Number(v.safety || 0), batch: "手工", updated: today() };
      }
    },
    move: {
      title: "新增出入库",
      bucket: "moves",
      fields: [
        { key: "sku", label: "型号", required: true },
        { key: "name", label: "品名", required: true },
        { key: "type", label: "类型", type: "select", options: ["采购入库", "销售出库"] },
        { key: "qty", label: "数量", type: "number", required: true },
        { key: "warehouse", label: "仓库", required: true },
        { key: "who", label: "经办" },
        { key: "date", label: "日期", type: "date" }
      ],
      build: function (v) {
        return { _id: uid(), no: nextCode(moves, "no", "IO-2026-", 4), sku: v.sku, name: v.name, type: v.type || "采购入库", qty: Number(v.qty || 0), warehouse: v.warehouse, who: v.who || "—", date: v.date || today() };
      }
    },
    shipment: {
      title: "新增出货单",
      bucket: "shipments",
      fields: [
        { key: "customer", label: "客户", required: true },
        { key: "order", label: "销售订单" },
        { key: "mode", label: "运输方式", type: "select", options: ["海运 / Sea", "空运 / Air", "快递 / Express"] },
        { key: "status", label: "状态", type: "select", options: ["已订舱", "在途"] },
        { key: "etd", label: "ETD", type: "date" },
        { key: "eta", label: "ETA", type: "date" }
      ],
      build: function (v) {
        return { _id: uid(), no: nextCode(shipments, "no", "SH-2026-", 4), customer: v.customer, order: v.order || "—", mode: v.mode, status: v.status || "已订舱", etd: v.etd || today(), eta: v.eta || today() };
      }
    },
    custom: {
      title: "新增报关单",
      bucket: "customs",
      fields: [
        { key: "customer", label: "境外客户", required: true },
        { key: "order", label: "销售订单" },
        { key: "ship", label: "关联出货单" },
        { key: "port", label: "口岸", value: "宁波" },
        { key: "status", label: "状态", type: "select", options: ["草稿", "已申报"] }
      ],
      build: function (v) {
        return { _id: uid(), no: nextCode(customs, "no", "BG-2026-", 4), customer: v.customer, order: v.order || "—", ship: v.ship || "—", status: v.status || "草稿", port: v.port || "宁波" };
      }
    },
    notice: {
      title: "新增待办 / 公告",
      bucket: "notices",
      fields: [
        { key: "kind", label: "类型", type: "select", options: ["待办", "协同", "公告", "跟踪"] },
        { key: "title", label: "标题", required: true },
        { key: "body", label: "内容", type: "textarea", required: true },
        { key: "due", label: "时限" },
        { key: "who", label: "负责人" }
      ],
      build: function (v) {
        return { _id: uid(), kind: v.kind || "待办", title: v.title, body: v.body, due: v.due || today(), who: v.who || "—" };
      }
    },
    fee: {
      title: "新增费用",
      bucket: "fees",
      fields: [
        { key: "item", label: "事由", required: true },
        { key: "who", label: "申请人", required: true },
        { key: "amount", label: "金额 CNY", type: "number", required: true },
        { key: "status", label: "状态", type: "select", options: ["待审批", "已通过"] }
      ],
      build: function (v) {
        return { _id: uid(), no: nextCode(fees, "no", "FY-2026-", 3), item: v.item, who: v.who, amount: Number(v.amount || 0), status: v.status || "待审批" };
      }
    },
    receivable: {
      title: "新增应收",
      bucket: "receivables",
      fields: [
        { key: "customer", label: "客户", required: true },
        { key: "invoice", label: "发票/合同", required: true },
        { key: "amount", label: "未收 USD", type: "number", required: true },
        { key: "bucket", label: "账龄", type: "select", options: ["未到期", "1-30 天", "31-60 天", "90 天以上"] },
        { key: "due", label: "到期日", type: "date" }
      ],
      build: function (v) {
        return { _id: uid(), customer: v.customer, invoice: v.invoice, amount: Number(v.amount || 0), bucket: v.bucket || "未到期", due: v.due || today() };
      }
    },
    paper: {
      title: "新增单证",
      bucket: "papers",
      fields: [
        { key: "doc", label: "单证名称", required: true },
        { key: "ref", label: "编号", required: true },
        { key: "customer", label: "对象", required: true },
        { key: "status", label: "状态", type: "select", options: ["待审核", "已通过", "草稿", "已确认"] }
      ],
      build: function (v) { return { _id: uid(), doc: v.doc, ref: v.ref, customer: v.customer, status: v.status || "待审核" }; }
    },
    saleCustomer: {
      title: "新增成交客户",
      bucket: "saleCustomers",
      fields: [
        { key: "no", label: "客户编号", required: true },
        { key: "name", label: "客户", required: true },
        { key: "country", label: "国家", required: true },
        { key: "orders", label: "订单数", type: "number" },
        { key: "sales", label: "金额 USD", required: true },
        { key: "profit", label: "毛利 USD" }
      ],
      build: function (v) { return { _id: uid(), no: v.no, name: v.name, country: v.country, orders: Number(v.orders || 1), sales: v.sales, profit: v.profit || "0.00" }; }
    },
    city: {
      title: "添加城市",
      hint: "时差按相对北京填写，例如东京填 1，纽约填 -13。",
      fields: [
        { key: "city", label: "城市", required: true },
        { key: "region", label: "国家/地区", required: true },
        { key: "off", label: "比北京快几小时（西边填负数）", required: true }
      ]
    },
    remark: {
      title: "记下这次操作",
      fields: [{ key: "text", label: "备注", type: "textarea", required: true }]
    }
  };

  function openForm(kind) {
    const spec = FORMS[kind];
    if (!spec) { toast("这一页没有新增表单"); return; }
    closeForm();
    const preset = {};
    if (kind === "customer" && state.page === "pool") preset.status = "公海";
    if (kind === "customer" && state.page === "follow") preset.next = "2026-11-01";
    if (kind === "inquiry" && (state.page === "inquiries-open")) preset.status = "待处理";
    if (kind === "quote" && state.page === "quotes-review") preset.status = "未提交";
    if (kind === "remark") preset.text = state.remarks[state.page] || "";
    const mask = document.createElement("div");
    mask.className = "mask";
    mask.id = "record-mask";
    mask.innerHTML = '<form class="dialog" id="record-form">' +
      "<h3>" + esc(spec.title) + "</h3>" +
      (spec.hint ? '<p class="hint">' + esc(spec.hint) + "</p>" : "") +
      spec.fields.map(function (f) { return fieldHtml(f, preset); }).join("") +
      '<div class="actions"><button class="btn" type="button" data-act="close-form">取消</button><button class="btn primary" type="submit">保存</button></div></form>';
    document.body.appendChild(mask);
    mask.addEventListener("click", function (e) { if (e.target === mask) closeForm(); });
    mask.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      const v = readForm(mask, spec.fields);
      for (let i = 0; i < spec.fields.length; i++) {
        if (spec.fields[i].required && !v[spec.fields[i].key]) {
          toast("请填写" + spec.fields[i].label);
          return;
        }
      }
      if (kind === "remark") {
        state.remarks[state.page] = v.text;
        saveDb();
        closeForm();
        renderStage();
        toast("已保存");
        return;
      }
      if (kind === "city") {
        const off = parseInt(v.off, 10);
        if (isNaN(off)) { toast("时差请填数字"); return; }
        const zone = off === 0 ? "Etc/GMT" : (off > 0 ? "Etc/GMT-" + off : "Etc/GMT+" + Math.abs(off));
        state.cities.push({ _id: uid(), city: v.city, region: v.region, zone: zone, gmt: "GMT" + (off >= 0 ? "+" : "") + off, off: off });
        saveDb();
        closeForm();
        renderStage();
        toast("已添加 " + v.city);
        return;
      }
      const row = spec.build(v);
      BUCKETS[spec.bucket].unshift(row);
      saveDb();
      closeForm();
      renderStage();
      toast("已保存到列表");
    });
    const first = mask.querySelector("input, textarea, select");
    if (first) first.focus();
  }
  function deleteSelected() {
    const boxes = Array.prototype.slice.call(document.querySelectorAll("#stage [data-pick]:checked"));
    if (!boxes.length) { toast("请先勾选要删除的行"); return; }
    const grouped = {};
    boxes.forEach(function (b) {
      const bucket = b.getAttribute("data-bucket");
      const id = b.getAttribute("data-pick");
      if (!grouped[bucket]) grouped[bucket] = [];
      grouped[bucket].push(id);
    });
    let n = 0;
    Object.keys(grouped).forEach(function (bucket) {
      const ids = grouped[bucket];
      if (bucket === "cities") {
        const before = state.cities.length;
        state.cities = state.cities.filter(function (c) { return ids.indexOf(c._id) < 0; });
        n += before - state.cities.length;
        return;
      }
      const arr = BUCKETS[bucket];
      if (!arr) return;
      const keep = arr.filter(function (r) { return ids.indexOf(r._id) < 0; });
      n += arr.length - keep.length;
      arr.splice(0, arr.length, ...keep);
    });
    saveDb();
    renderStage();
    toast(n ? "已删除 " + n + " 条" : "没有删掉记录");
  }
  function goAdd(page, kind) {
    openPage(page);
    openForm(kind);
  }

  function onAct(act, label) {
    const go = {
      "goto-customers": "customers",
      "goto-inquiries": "inquiries",
      "goto-quotes": "quotes",
      "goto-orders": "orders",
      "goto-notices": "notices",
      "goto-todos": "todos",
      "goto-order": "order-doc",
      "goto-custom": "custom-doc",
      "goto-docs": "docs",
      "back-quotes": "quotes",
      "back-orders": "orders",
      "back-purchases": "purchases",
      "back-shipments": "shipments",
      "back-customs": "customs"
    };
    if (go[act]) { openPage(go[act]); return; }
    if (act === "add-customer") { goAdd("customers", "customer"); return; }
    if (act === "add-inquiry") { goAdd("inquiries", "inquiry"); return; }
    if (act === "add-quote") { goAdd("quotes", "quote"); return; }
    if (act === "add-order") { goAdd("orders", "order"); return; }
    if (act === "add-ar") { openForm("receivable"); return; }
    if (act === "add-fee") { openForm("fee"); return; }
    if (act === "add-row" || act === "add-note") {
      openForm(FORM_FOR[state.page]);
      return;
    }
    if (act === "delete-rows") { deleteSelected(); return; }
    if (act === "close-form") { closeForm(); return; }
    if (act === "query" || act === "query-sales") {
      readFilter(state.page);
      renderStage();
      toast("已按条件筛选");
      return;
    }
    if (act === "reset") {
      state.filters[state.page] = {};
      renderStage();
      return;
    }
    if (act === "add-city") { openForm("city"); return; }
    if (act === "reset-city") {
      state.cities = CITY_SEED.map(function (c) { return Object.assign({}, c); });
      stamp(state.cities);
      saveDb();
      renderStage();
      toast("已恢复默认城市");
      return;
    }
    if (act === "print") { window.print(); return; }
    if (act.indexOf("export-") === 0) {
      const tableEl = document.querySelector("#stage table");
      if (!tableEl) { toast("当前页没有可导出的表"); return; }
      const headers = Array.from(tableEl.querySelectorAll("th")).map(function (th) { return th.textContent; }).filter(function (h) { return h && h !== "全选"; });
      const data = Array.from(tableEl.querySelectorAll("tbody tr")).map(function (tr) {
        const cells = Array.from(tr.querySelectorAll("td")).filter(function (td) { return !td.querySelector("[data-pick]"); });
        const row = {};
        headers.forEach(function (h, i) { row["c" + i] = cells[i] ? cells[i].textContent : ""; });
        return row;
      });
      csvOf(TITLE[state.page] || "export", headers.map(function (h, i) { return { key: "c" + i, label: h }; }), data);
      return;
    }
    if (act === "edit") { openForm("remark"); return; }
    if (act === "flow") {
      state.remarks[state.page] = (label || "操作") + " · 已记在本机 " + today();
      saveDb();
      renderStage();
      toast(label + " 已保存");
      return;
    }
    if (act === "save") {
      const form = document.getElementById("settings-form");
      if (form) {
        state.settings = {
          company: form.company.value.trim() || state.settings.company,
          currency: form.currency.value,
          year: form.year.value.trim() || "2026",
          port: form.port.value.trim() || "宁波"
        };
        saveDb();
      }
      toast("设置已留在这台浏览器");
      return;
    }
    if (act === "noop") { toast("已记下"); }
  }

  document.body.addEventListener("click", function (e) {
    const pickAll = e.target.closest("[data-pick-all]");
    if (pickAll) {
      const on = pickAll.checked;
      document.querySelectorAll("#stage tbody [data-pick]").forEach(function (c) { c.checked = on; });
      return;
    }
    if (e.target.closest("[data-pick]")) return;
    const group = e.target.closest("[data-group]");
    if (group) {
      const id = group.getAttribute("data-group");
      state.open[id] = !state.open[id];
      renderNav();
      return;
    }
    const page = e.target.closest("[data-page]");
    if (page) { openPage(page.getAttribute("data-page")); return; }
    const close = e.target.closest("[data-close]");
    if (close) { e.stopPropagation(); closeTab(close.getAttribute("data-close")); return; }
    const tab = e.target.closest("[data-tab]");
    if (tab) { openPage(tab.getAttribute("data-tab")); return; }
    const jump = e.target.closest("[data-jump]");
    if (jump && jump.getAttribute("data-jump")) { openPage(jump.getAttribute("data-jump")); return; }
  });
  document.addEventListener("click", function (e) {
    const node = e.target;
    if (!node || !node.closest) return;
    const act = node.closest("[data-act]");
    if (!act) return;
    e.preventDefault();
    e.stopPropagation();
    onAct(act.getAttribute("data-act"), (act.textContent || "").trim());
  }, true);
  document.body.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target && e.target.matches && e.target.matches("#stage [data-q]")) {
      e.preventDefault();
      onAct("query");
    }
  });

  document.getElementById("finder").addEventListener("input", function (e) {
    state.q = e.target.value;
    renderNav();
  });

  setInterval(function () {
    if (state.page === "overview") {
      const el = document.getElementById("hero-time");
      if (el) {
        const p = zonedParts(new Date(), "Asia/Shanghai");
        el.textContent = p.hour + ":" + p.minute + ":" + p.second;
      }
    } else if (state.page === "clocks") {
      renderStage();
    }
  }, 1000);

  document.getElementById("leaf-count").textContent = String(leaves().length);
  loadDb();
  stampAll();
  openPage("overview");
  bootServer();
  setInterval(pullServer, 1200);
})();
