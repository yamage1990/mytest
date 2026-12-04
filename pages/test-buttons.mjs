#!/usr/bin/env node
// Repeatable headless check for every workbench button.
//   node pages/test-buttons.mjs
// Starts /agent/repos/mytest/serve.py when 127.0.0.1:8765 is down.

import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const PAGE = "http://127.0.0.1:8765/index.html";
const API = "http://127.0.0.1:8765/api/state";
const CHROME = "/usr/bin/google-chrome-stable";
const PORT = 9341;

const results = [];

function pass(name) {
  results.push({ ok: true, name });
  console.log("PASS " + name);
}
function fail(name, err) {
  const msg = err && err.message ? err.message : String(err);
  results.push({ ok: false, name, msg });
  console.log("FAIL " + name + " — " + msg.split("\n")[0]);
}

let cdp;

async function evaluate(expression) {
  const result = await cdp.send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true
  });
  if (result.exceptionDetails) {
    const detail = result.exceptionDetails;
    const text = detail.exception && detail.exception.description ? detail.exception.description : detail.text;
    throw new Error(text || "page exception");
  }
  return result.result ? result.result.value : undefined;
}

async function run(fn, arg) {
  const expression = "(() => { const __arg = " + JSON.stringify(arg === undefined ? null : arg) + "; return (" + fn.toString() + ")(__arg); })()";
  return evaluate(expression);
}

async function closeMask() {
  await run(() => {
    const mask = document.getElementById("record-mask");
    if (mask) mask.remove();
    return true;
  }).catch(() => {});
}

async function ensureServer() {
  try {
    const res = await fetch("http://127.0.0.1:8765/api/health");
    if (res.ok) return;
  } catch (err) { /* start it */ }
  const child = spawn("python3", ["/agent/repos/mytest/serve.py"], { detached: true, stdio: "ignore" });
  child.unref();
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch("http://127.0.0.1:8765/api/health");
      if (res.ok) return;
    } catch (err) { /* retry */ }
    await delay(200);
  }
  throw new Error("serve.py 没有在 127.0.0.1:8765 起来");
}

function launchChrome() {
  return spawn(CHROME, [
    "--headless=new",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu",
    "--remote-debugging-port=" + PORT,
    "--remote-allow-origins=*",
    "--user-data-dir=/tmp/soho-btn-" + Date.now(),
    "about:blank"
  ], { stdio: "ignore" });
}

async function connectChrome() {
  let version;
  for (let i = 0; i < 40; i++) {
    try {
      version = await fetch("http://127.0.0.1:" + PORT + "/json/version").then((res) => res.json());
      break;
    } catch (err) {
      await delay(150);
    }
  }
  if (!version) throw new Error("无头 Chrome 没有打开调试端口");
  const list = await fetch("http://127.0.0.1:" + PORT + "/json/list").then((res) => res.json());
  const tab = list.find((item) => item.type === "page");
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("调试连接超时")), 5000);
    ws.addEventListener("open", () => { clearTimeout(timer); resolve(); });
    ws.addEventListener("error", () => { clearTimeout(timer); reject(new Error("调试连接失败")); });
  });
  const pending = new Map();
  let seq = 1;
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (!msg.id || !pending.has(msg.id)) return;
    const waiter = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) waiter.reject(new Error(msg.error.message));
    else waiter.resolve(msg.result || {});
  });
  cdp = {
    send(method, params) {
      const id = seq++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params: params || {} }));
      });
    }
  };
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
    source: "window.print = function () { window.__printed = (window.__printed || 0) + 1; };"
  });
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
  });
  await cdp.send("Page.navigate", { url: PAGE });
  await waitFor("document.querySelector('#stage') && document.querySelector('#menu [data-page]')");
  await waitFor("performance.getEntriesByType('resource').some(r => r.name.indexOf('/api/state') >= 0)");
  await delay(250);
}

async function waitFor(expression, ms) {
  const limit = ms || 8000;
  const start = Date.now();
  while (Date.now() - start < limit) {
    if (await evaluate("!!(" + expression + ")")) return;
    await delay(50);
  }
  throw new Error("等待超时: " + expression);
}

async function waitApi(token, present) {
  const start = Date.now();
  while (Date.now() - start < 5000) {
    const text = await fetch(API).then((res) => res.text());
    if (text.includes(token) === present) return;
    await delay(100);
  }
  throw new Error(present ? "接口里没有 " + token : "接口里还留着 " + token);
}

async function openPage(id) {
  const heading = await run((pageId) => {
    const el = document.querySelector('#menu [data-page="' + pageId + '"]');
    if (!el) throw new Error("没有菜单 " + pageId);
    el.click();
    const head = document.querySelector("#stage h1, #stage h2");
    return head ? head.textContent : "";
  }, id);
  if (!heading) throw new Error("打开后右侧是空的");
  return heading;
}

async function reload() {
  await cdp.send("Page.navigate", { url: PAGE });
  await waitFor("document.querySelector('#stage')");
  await waitFor("performance.getEntriesByType('resource').some(r => r.name.indexOf('/api/state') >= 0)");
  await delay(250);
}

function fillForm(token) {
  const form = document.getElementById("record-form");
  if (!form) throw new Error("没有表单");
  form.querySelectorAll("input, textarea").forEach((el) => {
    if (el.name === "off") {
      el.value = "1";
      return;
    }
    if (String(el.value || "").trim()) return;
    el.value = el.type === "number" ? "3" : token;
  });
  const save = form.querySelector('button[type="submit"]');
  if (!save) throw new Error("没有保存按钮");
  save.click();
  const mask = document.getElementById("record-mask");
  if (mask) {
    const toast = document.getElementById("toast");
    const why = toast && toast.style.display !== "none" ? toast.textContent : "表单还在";
    throw new Error(why);
  }
}

async function testList(page, token) {
  let alive = true;
  async function step(name, fn) {
    if (!alive) return;
    try {
      const mark = await fn();
      if (mark === "omit") return;
      pass(name);
    } catch (err) {
      alive = false;
      fail(name, err);
      await closeMask();
    }
  }
  const label = page.label;
  await step(label + " 打开", async () => {
    await openPage(page.id);
  });
  await step(label + " 未勾选时删除有提示", async () => {
    const toast = await run(() => {
      document.querySelectorAll("#stage [data-pick]").forEach((box) => { box.checked = false; });
      const btn = document.querySelector("#stage [data-act='delete-rows']");
      if (!btn) throw new Error("没有删除按钮");
      btn.click();
      return (document.getElementById("toast") || {}).textContent || "";
    });
    if (toast.indexOf("请先勾选") < 0) throw new Error(toast || "没有提示");
  });
  await step(label + " 添加弹出表单", async () => {
    const title = await run(() => {
      const buttons = Array.from(document.querySelectorAll("#stage button"));
      const btn = buttons.find((b) => {
        const act = b.getAttribute("data-act") || "";
        const text = b.textContent.trim();
        return act === "add-row" || act === "add-ar" || act === "add-city" || text === "添加" || text.indexOf("添加") === 0;
      });
      if (!btn) throw new Error("没有添加按钮");
      btn.click();
      const titleEl = document.querySelector("#record-mask h3");
      if (!titleEl) throw new Error("没有弹出表单");
      return titleEl.textContent;
    });
    if (!title) throw new Error("弹窗没有标题");
  });
  await step(label + " 保存后多一行", async () => {
    const before = await run((arg) => {
      return arg.cards
        ? document.querySelectorAll("#stage .city").length
        : document.querySelectorAll("#stage tbody [data-pick]").length;
    }, { cards: page.cards });
    await run(fillForm, token);
    const after = await run((arg) => {
      const stage = document.querySelector("#stage");
      const count = arg.cards
        ? document.querySelectorAll("#stage .city").length
        : document.querySelectorAll("#stage tbody [data-pick]").length;
      return { count, has: stage.innerText.indexOf(arg.token) >= 0 };
    }, { cards: page.cards, token });
    if (!after.has) throw new Error("列表里看不到 " + token);
    if (after.count !== before + 1) throw new Error("行数 " + before + " -> " + after.count);
    await waitApi(token, true);
  });
  const hasQuery = alive && await run(() => !!document.querySelector("#stage [data-act='query']"));
  if (alive && !hasQuery) pass(label + " 无查询");
  await step(label + " 查询筛选", async () => {
    if (!hasQuery) return "omit";
    const outcome = await run((arg) => {
      const query = document.querySelector("#stage [data-act='query']");
      if (!query) return { skip: true };
      const rows = Array.from(document.querySelectorAll("#stage tbody tr")).filter((row) => row.querySelector("[data-pick]"));
      const mine = rows.find((row) => row.innerText.indexOf(arg.token) >= 0);
      const other = rows.find((row) => row !== mine);
      const otherId = other ? other.querySelector("[data-pick]").getAttribute("data-pick") : "";
      const mineId = mine ? mine.querySelector("[data-pick]").getAttribute("data-pick") : "";
      document.querySelector("#stage [data-q]").value = arg.token;
      query.click();
      const keptMine = !!(mineId && document.querySelector('#stage [data-pick="' + mineId + '"]'));
      const hidOther = !(otherId && document.querySelector('#stage [data-pick="' + otherId + '"]'));
      document.querySelector("#stage [data-q]").value = "___no_such___";
      document.querySelector("#stage [data-act='query']").click();
      const empty = document.querySelector("#stage").innerText.indexOf("没有匹配的记录") >= 0;
      const hidMine = !(mineId && document.querySelector('#stage [data-pick="' + mineId + '"]'));
      document.querySelector("#stage [data-act='reset']").click();
      const restored = !!(mineId && document.querySelector('#stage [data-pick="' + mineId + '"]'));
      return { skip: false, keptMine, hidOther, empty, hidMine, restored };
    }, { token });
    if (!outcome.keptMine || !outcome.hidOther) throw new Error("按关键词没有筛出新行");
    if (!outcome.empty || !outcome.hidMine) throw new Error("无匹配时没有清空列表");
    if (!outcome.restored) throw new Error("重置没有把新行找回来");
  });
  const hasAll = alive && await run(() => !!document.querySelector("#stage [data-pick-all]"));
  if (alive && !hasAll) pass(label + " 无全选");
  await step(label + " 全选", async () => {
    if (!hasAll) return "omit";
    const mode = await run(() => {
      const all = document.querySelector("#stage [data-pick-all]");
      if (!all) return "skip";
      all.click();
      const boxes = Array.from(document.querySelectorAll("#stage tbody [data-pick]"));
      const on = boxes.length > 0 && boxes.every((box) => box.checked);
      all.click();
      const off = boxes.every((box) => !box.checked);
      if (!on || !off) throw new Error("全选没有勾上或取消");
      return "done";
    });
    if (mode === "skip") throw new Error("全选按钮不见了");
  });
  const hasExport = alive && await run(() => !!Array.from(document.querySelectorAll("#stage [data-act]")).find((b) => (b.getAttribute("data-act") || "").indexOf("export-") === 0));
  if (alive && !hasExport) pass(label + " 无导出");
  await step(label + " 导出", async () => {
    if (!hasExport) return "omit";
    const toast = await run(() => {
      const btn = Array.from(document.querySelectorAll("#stage [data-act]")).find((b) => (b.getAttribute("data-act") || "").indexOf("export-") === 0);
      if (!btn) return "";
      btn.click();
      return (document.getElementById("toast") || {}).textContent || "";
    });
    if (toast.indexOf("已导出") < 0 && toast.indexOf("没有可导出") < 0) throw new Error(toast || "导出没有提示");
  });
  await step(label + " 勾选后删除", async () => {
    const gone = await run((arg) => {
      document.querySelectorAll("#stage [data-pick]").forEach((box) => { box.checked = false; });
      const host = arg.cards
        ? Array.from(document.querySelectorAll("#stage .city")).find((card) => card.innerText.indexOf(arg.token) >= 0)
        : Array.from(document.querySelectorAll("#stage tbody tr")).find((row) => row.innerText.indexOf(arg.token) >= 0);
      if (!host) throw new Error("找不到刚添加的行");
      const box = host.querySelector("[data-pick]");
      if (!box) throw new Error("这一行不能勾选");
      box.click();
      const btn = document.querySelector("#stage [data-act='delete-rows']");
      btn.click();
      const stage = document.querySelector("#stage");
      return stage.innerText.indexOf(arg.token) < 0;
    }, { token, cards: page.cards });
    if (!gone) throw new Error("删除后列表里还有 " + token);
    await waitApi(token, false);
  });
  await step(label + " 其他按钮", async () => {
    const buttons = await run(() => Array.from(document.querySelectorAll("#stage [data-act]")).map((b) => ({
      act: b.getAttribute("data-act"),
      text: b.textContent.trim()
    })));
    for (const button of buttons) {
      const act = button.act || "";
      if (["add-row", "add-ar", "add-city", "add-fee", "delete-rows", "query", "reset"].indexOf(act) >= 0) continue;
      if (act.indexOf("export-") === 0) continue;
      await run((item) => {
        const btn = Array.from(document.querySelectorAll("#stage [data-act]")).find((b) => b.getAttribute("data-act") === item.act && b.textContent.trim() === item.text);
        if (!btn) return "missing";
        const before = window.__printed || 0;
        btn.click();
        if (item.act === "print") {
          if ((window.__printed || 0) <= before) throw new Error("打印没有调用");
          return "print";
        }
        if (item.act === "reset-city") {
          if (document.querySelector("#stage").innerText.indexOf("北京") < 0) throw new Error("恢复默认后没有北京");
          return "reset-city";
        }
        if (item.act.indexOf("goto-") === 0) {
          const head = document.querySelector("#stage h1, #stage h2");
          if (!head || !head.textContent) throw new Error("跳转后没有标题");
          return "goto";
        }
        return "ok";
      }, button);
      if (act.indexOf("goto-") === 0) await openPage(page.id);
    }
  });
  const fee = alive && await run(() => !!document.querySelector("#stage [data-act='add-fee']"));
  if (fee) await testExtraAdd(page, token + "-fee", "add-fee", "添加费用");
}

async function testExtraAdd(page, token, act, text) {
  let alive = true;
  async function step(name, fn) {
    if (!alive) return;
    try {
      await fn();
      pass(name);
    } catch (err) {
      alive = false;
      fail(name, err);
      await closeMask();
    }
  }
  await step(page.label + " " + text + " 弹出表单", async () => {
    await openPage(page.id);
    const title = await run((name) => {
      const btn = document.querySelector("#stage [data-act='" + name + "']");
      if (!btn) throw new Error("没有按钮");
      btn.click();
      const titleEl = document.querySelector("#record-mask h3");
      if (!titleEl) throw new Error("没有弹出表单");
      return titleEl.textContent;
    }, act);
    if (!title) throw new Error("弹窗没有标题");
  });
  await step(page.label + " " + text + " 保存后多一行", async () => {
    const before = await run(() => document.querySelectorAll("#stage tbody [data-pick]").length);
    await run(fillForm, token);
    const has = await run((value) => document.querySelector("#stage").innerText.indexOf(value) >= 0, token);
    const after = await run(() => document.querySelectorAll("#stage tbody [data-pick]").length);
    if (!has || after !== before + 1) throw new Error("没有多出一行");
    await waitApi(token, true);
  });
  await step(page.label + " " + text + " 删除", async () => {
    const gone = await run((value) => {
      const row = Array.from(document.querySelectorAll("#stage tbody tr")).find((tr) => tr.innerText.indexOf(value) >= 0);
      if (!row) throw new Error("找不到新行");
      row.querySelector("[data-pick]").click();
      document.querySelector("#stage [data-act='delete-rows']").click();
      return document.querySelector("#stage").innerText.indexOf(value) < 0;
    }, token);
    if (!gone) throw new Error("删除后还在");
    await waitApi(token, false);
  });
}

async function testOverview() {
  await openPage("overview");
  const token = "ZZ-overview";
  try {
    const title = await run(() => {
      document.querySelector("#stage [data-act='add-customer']").click();
      const titleEl = document.querySelector("#record-mask h3");
      if (!titleEl) throw new Error("没有弹出表单");
      return titleEl.textContent;
    });
    if (title !== "新增客户") throw new Error(title);
    pass("业务总览 +客户 弹出表单");
  } catch (err) {
    fail("业务总览 +客户 弹出表单", err);
    await closeMask();
    return;
  }
  try {
    const before = await run(() => document.querySelectorAll("#stage tbody [data-pick]").length);
    await run(fillForm, token);
    const after = await run((value) => ({
      has: document.querySelector("#stage").innerText.indexOf(value) >= 0,
      count: document.querySelectorAll("#stage tbody [data-pick]").length
    }), token);
    if (!after.has || after.count !== before + 1) throw new Error("保存后客户列表没有多一行");
    await waitApi(token, true);
    pass("业务总览 +客户 保存后多一行");
  } catch (err) {
    fail("业务总览 +客户 保存后多一行", err);
    await closeMask();
    return;
  }
  try {
    const gone = await run((value) => {
      const row = Array.from(document.querySelectorAll("#stage tbody tr")).find((tr) => tr.innerText.indexOf(value) >= 0);
      row.querySelector("[data-pick]").click();
      document.querySelector("#stage [data-act='delete-rows']").click();
      return document.querySelector("#stage").innerText.indexOf(value) < 0;
    }, token);
    if (!gone) throw new Error("删除后还在");
    await waitApi(token, false);
    pass("业务总览 +客户 删除后消失");
  } catch (err) {
    fail("业务总览 +客户 删除后消失", err);
  }
  for (const act of ["add-inquiry", "add-quote", "add-order"]) {
    try {
      await openPage("overview");
      const title = await run((name) => {
        document.querySelector("#stage [data-act='" + name + "']").click();
        const titleEl = document.querySelector("#record-mask h3");
        if (!titleEl) throw new Error("没有弹出表单");
        const text = titleEl.textContent;
        document.querySelector("#record-mask [data-act='close-form']").click();
        if (document.getElementById("record-mask")) throw new Error("取消没有关上");
        return text;
      }, act);
      if (!title) throw new Error("没有标题");
      pass("业务总览 " + act + " 弹出后可取消");
    } catch (err) {
      fail("业务总览 " + act + " 弹出后可取消", err);
      await closeMask();
    }
  }
  try {
    await openPage("overview");
    const jumps = await run(() => Array.from(new Set(Array.from(document.querySelectorAll("#stage [data-jump]")).map((el) => el.getAttribute("data-jump")).filter(Boolean))));
    for (const jump of jumps) {
      await run((id) => {
        const el = document.querySelector('#stage [data-jump="' + id + '"]');
        if (!el) throw new Error("没有跳转 " + id);
        el.click();
        const head = document.querySelector("#stage h1, #stage h2");
        if (!head || !head.textContent) throw new Error(id + " 打开后没有标题");
        return head.textContent;
      }, jump);
      await openPage("overview");
    }
    pass("业务总览 指标和图表跳转 " + jumps.length + " 个");
  } catch (err) {
    fail("业务总览 指标和图表跳转", err);
  }
}

async function testSettings() {
  const token = "ZZ-settings";
  try {
    await openPage("settings");
    const original = await run(() => document.querySelector("#settings-form [name=company]").value);
    await run((value) => {
      const input = document.querySelector("#settings-form [name=company]");
      input.value = value;
      document.querySelector("#stage [data-act='save']").click();
      const toast = (document.getElementById("toast") || {}).textContent || "";
      if (toast.indexOf("已留在这台浏览器") < 0) throw new Error(toast || "保存没有提示");
      if (input.value !== value) throw new Error("保存后输入被清掉");
      return true;
    }, token);
    await waitApi(token, true);
    await reload();
    await openPage("settings");
    const kept = await run(() => document.querySelector("#settings-form [name=company]").value);
    if (kept !== token) throw new Error("刷新后公司名称是 " + kept);
    await run((value) => {
      document.querySelector("#settings-form [name=company]").value = value;
      document.querySelector("#stage [data-act='save']").click();
      return true;
    }, original || "SOHO 外贸ERP");
    pass("系统设置 保存并在刷新后仍在");
  } catch (err) {
    fail("系统设置 保存并在刷新后仍在", err);
  }
}

async function testDocs() {
  const docs = [
    ["orders", "order-doc"],
    ["quotes", "quote-doc"],
    ["purchases", "purchase-doc"],
    ["shipments", "shipment-doc"],
    ["customs", "custom-doc"]
  ];
  for (const pair of docs) {
    const listId = pair[0];
    const jump = pair[1];
    try {
      await openPage(listId);
      const buttons = await run((id) => {
        const row = document.querySelector('#stage tr[data-jump="' + id + '"]');
        if (!row) throw new Error("列表里没有 " + id);
        row.click();
        const head = document.querySelector("#stage h2");
        if (!head) throw new Error("单据没有打开");
        return Array.from(document.querySelectorAll("#stage [data-act]")).map((b) => ({
          act: b.getAttribute("data-act"),
          text: b.textContent.trim()
        }));
      }, jump);
      for (const button of buttons) {
        await run((item) => {
          const still = Array.from(document.querySelectorAll("#stage [data-act]")).find((b) => b.getAttribute("data-act") === item.act && b.textContent.trim() === item.text);
          if (!still) return "later";
          if (item.act === "edit") {
            still.click();
            if (!document.querySelector("#record-mask h3")) throw new Error("编辑没有弹出表单");
            document.querySelector("#record-mask [data-act='close-form']").click();
            return "edit";
          }
          if (item.act === "flow") {
            still.click();
            const toast = (document.getElementById("toast") || {}).textContent || "";
            const note = document.querySelector("#stage .note");
            if (toast.indexOf("已保存") < 0 && !(note && note.textContent.indexOf(item.text) >= 0)) throw new Error(item.text + " 没有记下");
            return "flow";
          }
          if (item.act === "print") {
            const before = window.__printed || 0;
            still.click();
            if ((window.__printed || 0) <= before) throw new Error(item.text + " 没有调用打印");
            return "print";
          }
          still.click();
          const mask = document.getElementById("record-mask");
          if (mask) mask.remove();
          const head = document.querySelector("#stage h1, #stage h2");
          if (!head || !head.textContent) throw new Error(item.text + " 点完右侧是空的");
          return "nav";
        }, button);
      }
      pass(jump + " 上的按钮都能点");
    } catch (err) {
      fail(jump + " 上的按钮都能点", err);
      await closeMask();
    }
  }
}

async function testMenuSearch() {
  try {
    await run(() => {
      const input = document.getElementById("finder");
      input.value = "供应商";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      const labels = Array.from(document.querySelectorAll("#menu [data-page]")).map((el) => el.textContent.trim());
      if (labels.indexOf("供应商") < 0) throw new Error("搜索没有留下供应商");
      if (labels.indexOf("世界时间") >= 0) throw new Error("搜索没有藏起世界时间");
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    });
    pass("菜单搜索能筛选项");
  } catch (err) {
    fail("菜单搜索能筛选项", err);
  }
}

async function main() {
  await ensureServer();
  const chrome = launchChrome();
  try {
    await connectChrome();
    const pages = await run(() => Array.from(document.querySelectorAll("#menu [data-page]")).map((el) => ({
      id: el.getAttribute("data-page"),
      label: el.textContent.trim()
    })));
    if (!pages.length) throw new Error("左侧没有模块");
    await testOverview();
    for (const page of pages) {
      if (page.id === "overview") continue;
      if (page.id === "settings") {
        await testSettings();
        continue;
      }
      const cards = page.id === "clocks";
      await testList(Object.assign({ cards }, page), "ZZ-" + page.id);
    }
    await testDocs();
    await testMenuSearch();
  } finally {
    chrome.kill();
  }
  const failed = results.filter((item) => !item.ok);
  console.log("----");
  console.log("通过 " + (results.length - failed.length));
  console.log("失败 " + failed.length);
  if (failed.length) {
    console.log("失败项:");
    failed.forEach((item) => console.log("- " + item.name + " — " + item.msg.split("\n")[0]));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
