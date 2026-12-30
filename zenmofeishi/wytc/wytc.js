// 芜优停车 签到与积分任务 — 由 ZenmoFeiShi/Qx 的 wytc.js 转换（原作者 TG@ZenMoFiShi）
// 上游: https://github.com/ZenmoFeiShi/Qx/blob/main/wytc.js
// ── QX → Egern 适配层（由 zenmofeishi/_tools/convert.py 自动生成，勿手改）──
// 原脚本逻辑在下方原样保留；这里把 Quantumult X 全局 API 映射到 Egern ctx。
export default async function (ctx) {
  const __PROBE = ["Content-Type", "User-Agent", "X-Token", "x-token"];
  const __COMMON = ["Authorization","Cookie","User-Agent","Content-Type","Referer","Origin",
    "Accept","Accept-Language","Accept-Encoding","Host","Token","token","x-token","X-Token",
    "access-token","Access-Token","openid","OpenId","userId","uid","deviceId","version",
    "appVersion","platform","channel","sign","timestamp","nonce","session","Session",
    "Set-Cookie","Location","Content-Length","Cache-Control","Connection","x-user","X-User",
    "extra-data","Extra-Data","sid","ticket","login_ticket","kdt_id","app_id","appid"];
  const __headers = (h) => {
    const out = {};
    if (!h) return out;
    const put = (k, v) => { if (v != null) { out[k] = v; out[k.toLowerCase()] = v; } };
    try { for (const k of Reflect.ownKeys(h)) if (typeof k === "string") put(k, h[k]); } catch (e) {}
    for (const name of [...__COMMON, ...__PROBE]) {
      try { put(name, h.get ? h.get(name) : h[name]); } catch (e) {}
    }
    return out;
  };
  let __resolveDone;
  const __donePromise = new Promise((r) => { __resolveDone = r; });
  let __doneCalled = false;
  globalThis.$done = (v) => { if (!__doneCalled) { __doneCalled = true; __resolveDone(v); } };
  globalThis.$notify = (t, s, b) => { try { ctx.notify({ title: t || "", subtitle: s || "", body: b || "" }); } catch (e) {} };
  globalThis.$notification = { post: globalThis.$notify };
  globalThis.$prefs = {
    valueForKey: (k) => { try { return ctx.storage.get(k); } catch (e) { return null; } },
    setValueForKey: (v, k) => { try { ctx.storage.set(k, String(v)); return true; } catch (e) { return false; } },
    removeValueForKey: (k) => { try { ctx.storage.delete(k); return true; } catch (e) { return false; } },
  };
  globalThis.$persistentStore = {
    read: (k) => globalThis.$prefs.valueForKey(k),
    write: (v, k) => globalThis.$prefs.setValueForKey(v, k),
  };
  globalThis.$environment = { variables: ctx.env || {} };
  globalThis.$task = {
    fetch: async (opts) => {
      const o = typeof opts === "string" ? { url: opts } : (opts || {});
      const method = String(o.method || "GET").toLowerCase();
      const fn = ctx.http[method] || ctx.http.get;
      const resp = await fn.call(ctx.http, o.url, {
        headers: o.headers || {},
        body: o.body,
        timeout: o.timeout || 30000,
      });
      const buf = await resp.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let text = "";
      try { text = new TextDecoder("utf-8").decode(bytes); } catch (e) {}
      return {
        statusCode: resp.status, status: resp.status,
        headers: __headers(resp.headers), body: text, bodyBytes: bytes,
      };
    },
  };
  if (!ctx.request) delete globalThis.$request;
  if (!ctx.response) delete globalThis.$response;
  if (ctx.request) {
    let __reqBody = "", __reqBytes = new Uint8Array(0);
    try {
      const buf = await ctx.request.arrayBuffer();
      __reqBytes = new Uint8Array(buf);
      __reqBody = new TextDecoder("utf-8").decode(__reqBytes);
    } catch (e) {}
    globalThis.$request = {
      url: ctx.request.url, method: ctx.request.method,
      headers: __headers(ctx.request.headers), body: __reqBody, bodyBytes: __reqBytes,
    };
  }
  if (ctx.response) {
    let __respBody = "", __respBytes = new Uint8Array(0);
    try {
      const buf = await ctx.response.arrayBuffer();
      __respBytes = new Uint8Array(buf);
      __respBody = new TextDecoder("utf-8").decode(__respBytes);
    } catch (e) {}
    globalThis.$response = {
      status: ctx.response.status, statusCode: ctx.response.status,
      headers: __headers(ctx.response.headers), body: __respBody, bodyBytes: __respBytes,
    };
  }
  let __threw = false;
  try {
    await (async () => {
//2026/12/17  00:11
/*
@Name：芜优停车签到与积分任务（自动获取 CK）
@Author：TG@ZenMoFiShi
[rewrite_local]
^https:\/\/parking\.whcsbc\.com\/app\/api\/objs\/ url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wytc.js
^https:\/\/parking\.whcsbc\.com\/app\/api\/objs\/.*(?:[Ll]ogin|thirdLogin).* url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wytc.js

[task_local]
5 9 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wytc.js, tag=芜优停车签到与积分任务, require-devices=18784FD7C73A, enabled=true

[MITM]
hostname = parking.whcsbc.com

*/
const WYTC_NAME = "芜优停车";
const WYTC_STATE_KEY = "wytc_qx_state_v1";
const WYTC_BASE = "https://parking.whcsbc.com";
const WYTC_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.81(0x1800512c) NetType/WIFI Language/zh_CN";
const WYTC_REFERER = "https://servicewechat.com/wxf5fd3fbd756d622e/179/page-frame.html";
const WYTC_NAV_TASKS = { park_search_navigation: 1, charge_search_navigation: 1 };

function wytcHeader(headers, name) {
    const keys = Object.keys(headers || {});
    for (let i = 0; i < keys.length; i++) {
        if (keys[i].toLowerCase() === String(name).toLowerCase()) return String(headers[keys[i]] || "");
    }
    return "";
}

function wytcLoad() {
    try { return JSON.parse($prefs.valueForKey(WYTC_STATE_KEY) || "{}") || {}; } catch (e) { return {}; }
}

function wytcSave(state) {
    $prefs.setValueForKey(JSON.stringify(state), WYTC_STATE_KEY);
}

function wytcNotify(title, body) {
    $notify(WYTC_NAME, title, body || "");
}

function wytcLog(text) {
    console.log("[芜优停车] " + text);
}

function wytcError(err) {
    return (err && (err.message || err.error)) || String(err || "未知错误");
}

function wytcSleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function wytcApplyToken(token, userCode, source) {
    token = String(token || "").trim();
    if (!/^[0-9A-Za-z_-]{16,80}$/.test(token)) return false;
    const st = wytcLoad();
    const first = !st.token;
    let changed = false;
    if (st.token !== token) {
        st.token = token;
        changed = true;
    }
    if (userCode && st.userCode !== String(userCode)) {
        st.userCode = String(userCode);
        changed = true;
    }
    if (!changed) return false;
    st.updatedAt = Date.now();
    wytcSave(st);
    wytcLog("CK 已" + (first ? "获取" : "更新") + "（" + source + "）");
    if (first) wytcNotify("CK 获取成功", "登录凭证已自动保存，每日自动签到并进行积分任务");
    return true;
}

function wytcCaptureRequest(req) {
    const headers = (req && req.headers) || {};
    let token = wytcHeader(headers, "x-token").trim();
    let userCode = "";
    if (!token) {
        const cookie = wytcHeader(headers, "cookie");
        const m = cookie.match(/(?:^|;\s*)nervsid=([^;]+)/);
        if (m) token = decodeURIComponent(m[1]).trim();
    }
    if (req && req.url) {
        const um = String(req.url).match(/[?&]userCode=([^&]+)/);
        if (um) {
            try {
                const u = JSON.parse(decodeURIComponent(um[1]));
                if (u && u.userToken && !token) token = String(u.userToken).trim();
                if (u && u.userCode) userCode = String(u.userCode);
            } catch (e) {}
        }
    }
    wytcApplyToken(token, userCode, "请求");
}

function wytcCaptureResponse(resp) {
    const body = resp && resp.body;
    if (!body || typeof body !== "string") return;
    let json = null;
    try { json = JSON.parse(body); } catch (e) { return; }
    const data = json && json.data;
    if (data && data.userToken) {
        wytcApplyToken(data.userToken, data.userCode ? String(data.userCode) : "", "登录响应");
    }
}

function wytcFetch(method, path, payload, token) {
    const headers = {
        "Accept": "*/*",
        "Content-Type": "application/json",
        "X-Token": token,
        "cookie": "nervsid=" + token,
        "Referer": WYTC_REFERER,
        "User-Agent": WYTC_UA,
        "organize": "[object Null]",
        "thToken": ""
    };
    const opts = { url: WYTC_BASE + path, method: method, headers: headers };
    if (payload !== null && payload !== undefined) opts.body = JSON.stringify(payload);
    return new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            reject(new Error("请求超时"));
        }, 20000);
        $task.fetch(opts).then(res => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(res);
        }, err => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            reject(new Error(wytcError(err)));
        });
    });
}

function wytcIsOk(json) {
    return !!(json && (json.success === true || String(json.code) === "200"));
}

async function wytcApi(method, path, payload, token) {
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const res = await wytcFetch(method, path, payload, token);
            const text = res && res.body ? String(res.body) : "";
            let json = null;
            try { json = JSON.parse(text); } catch (e) {}
            const status = Number(res && res.statusCode) || 0;
            const authCode = json ? String(json.code || "") : "";
            if (status === 401 || status === 403 || (json && (/NeedLogin|LoginInvalid|AccountDisable/.test(authCode) || json.errType === "AuthorizationError"))) {
                const err = new Error((json && json.msg) || "需要登录");
                err.needLogin = true;
                throw err;
            }
            if (json) return { status: status, json: json };
            if (status === 200 && !text) return { status: status, json: {} };
            throw new Error("返回内容异常（HTTP " + status + "）");
        } catch (e) {
            if (e && e.needLogin) throw e;
            lastErr = e;
            if (attempt < 2) await wytcSleep(1200 + attempt * 800);
        }
    }
    throw lastErr;
}

async function wytcTask() {
    const state = wytcLoad();
    const token = String(state.token || "");
    if (!token) {
        wytcNotify("尚未获取 CK", "请打开芜优停车小程序并进入一次，QX 会自动捕获登录凭证");
        return;
    }

    const me = await wytcApi("GET", "/app/api/objs/CurrentUser", null, token);
    if (!wytcIsOk(me.json)) throw new Error(me.json.msg || "登录状态校验失败");
    const accountName = String((me.json.data || {}).accountName || "");
    if (accountName && accountName !== state.accountName) {
        state.accountName = accountName;
        wytcSave(state);
    }

    const lines = [];
    let progress = 0;
    let pointsBefore = null;
    let pointsAfter = null;

    try {
        const pd = await wytcApi("GET", "/app/api/objs/user_point/detail", null, token);
        if (wytcIsOk(pd.json)) pointsBefore = Number((pd.json.data || {}).point);
    } catch (e) {
        if (e && e.needLogin) throw e;
    }

    const listRes = await wytcApi("GET", "/app/api/objs/user_task/user_task_list", null, token);
    if (!wytcIsOk(listRes.json)) throw new Error(listRes.json.msg || "任务列表获取失败");
    let tasks = Array.isArray(listRes.json.data) ? listRes.json.data : [];

    const signTask = tasks.find(t => t && t.taskKey === "sign_in");
    if (!signTask || Number(signTask.taskStatus) !== 3) {
        try {
            const r = await wytcApi("GET", "/app/api/objs/user_task/sign_in", null, token);
            if (wytcIsOk(r.json)) {
                const p = Number((r.json.data || {}).point) || 0;
                lines.push("签到：成功" + (p > 0 ? " +" + p + " 积分" : ""));
                progress++;
            } else if (/已签到/.test(String(r.json.msg || ""))) {
                lines.push("签到：今日已签到");
            } else {
                lines.push("签到：失败（" + (r.json.msg || r.json.code || "未知") + "）");
            }
        } catch (e) {
            if (e && e.needLogin) throw e;
            lines.push("签到：失败（" + wytcError(e) + "）");
        }
    } else {
        lines.push("签到：今日已签到");
    }

    const tried = {};
    const manual = [];
    for (let pass = 0; pass < 4; pass++) {
        const tr = await wytcApi("GET", "/app/api/objs/user_task/user_task_list", null, token);
        if (!wytcIsOk(tr.json)) break;
        tasks = Array.isArray(tr.json.data) ? tr.json.data : [];
        let did = false;
        for (let i = 0; i < tasks.length; i++) {
            const t = tasks[i];
            if (!t || !t.taskKey || t.taskKey === "sign_in") continue;
            if (t.taskStatus === undefined || t.taskStatus === null) continue;
            const st = Number(t.taskStatus);
            const name = t.taskName || t.taskKey;
            const mark = t.taskKey + ":" + st;
            if (tried[mark]) continue;

            if (st === 0) {
                tried[mark] = 1;
                try {
                    const r = await wytcApi("POST", "/app/api/objs/user_task/receive_task", { taskKey: t.taskKey }, token);
                    if (wytcIsOk(r.json)) {
                        wytcLog("领取任务：" + name);
                        did = true;
                    } else {
                        lines.push(name + "：领取任务失败（" + (r.json.msg || r.json.code || "未知") + "）");
                    }
                } catch (e) {
                    if (e && e.needLogin) throw e;
                    lines.push(name + "：领取任务失败（" + wytcError(e) + "）");
                }
            } else if (st === 2) {
                tried[mark] = 1;
                try {
                    const r = await wytcApi("POST", "/app/api/objs/user_task/receive_task_reward", { taskKey: t.taskKey }, token);
                    if (wytcIsOk(r.json)) {
                        const p = Number((r.json.data || {}).point) || 0;
                        lines.push(name + "：领取成功" + (p > 0 ? " +" + p + " 积分" : ""));
                        progress++;
                        did = true;
                    } else {
                        lines.push(name + "：领取失败（" + (r.json.msg || r.json.code || "未知") + "）");
                    }
                } catch (e) {
                    if (e && e.needLogin) throw e;
                    lines.push(name + "：领取失败（" + wytcError(e) + "）");
                }
            } else if (st === 1) {
                if (WYTC_NAV_TASKS[t.taskKey]) {
                    tried[mark] = 1;
                    try {
                        const signVal = Number(t.createAt) || Math.floor(Date.now() / 1000);
                        const n = await wytcApi("POST", "/app/api/objs/user_task/everyday_task_notify", { taskKey: t.taskKey, sign: signVal }, token);
                        if (!wytcIsOk(n.json)) {
                            lines.push(name + "：任务上报失败（" + (n.json.msg || n.json.code || "未知") + "）");
                            continue;
                        }
                        await wytcSleep(2500);
                        const r = await wytcApi("POST", "/app/api/objs/user_task/receive_task_reward", { taskKey: t.taskKey }, token);
                        if (wytcIsOk(r.json)) {
                            const p = Number((r.json.data || {}).point) || 0;
                            lines.push(name + "：完成" + (p > 0 ? " +" + p + " 积分" : ""));
                            progress++;
                        } else {
                            lines.push(name + "：奖励领取失败（" + (r.json.msg || r.json.code || "未知") + "）");
                        }
                    } catch (e) {
                        if (e && e.needLogin) throw e;
                        lines.push(name + "：失败（" + wytcError(e) + "）");
                    }
                } else if (manual.indexOf(name) < 0) {
                    manual.push(name);
                }
            }
        }
        if (!did) break;
    }

    try {
        const pd2 = await wytcApi("GET", "/app/api/objs/user_point/detail", null, token);
        if (wytcIsOk(pd2.json)) pointsAfter = Number((pd2.json.data || {}).point);
    } catch (e) {
        if (e && e.needLogin) throw e;
    }

    let diff = 0;
    if (pointsBefore !== null && pointsAfter !== null) {
        diff = pointsAfter - pointsBefore;
        lines.push("积分：" + pointsBefore + " → " + pointsAfter + (diff ? "（" + (diff > 0 ? "+" : "") + diff + "）" : ""));
    } else if (pointsAfter !== null) {
        lines.push("当前积分：" + pointsAfter);
    }
    if (manual.length) lines.push("需手动：" + manual.join("、"));

    let title;
    if (diff > 0) title = "今日任务 +" + diff + " 积分";
    else if (progress > 0) title = "任务执行完成";
    else title = "今日任务已完成";

    const body = lines.join("\n");
    wytcLog(body.replace(/\n/g, " | "));
    wytcNotify(title, body);
}

if (typeof $response !== "undefined" && $response) {
    try { wytcCaptureResponse($response); } catch (e) { wytcLog("CK 保存失败：" + wytcError(e)); }
    $done({ body: $response.body });
} else if (typeof $request !== "undefined" && $request) {
    try { wytcCaptureRequest($request); } catch (e) { wytcLog("CK 保存失败：" + wytcError(e)); }
    $done({});
} else if (typeof $task !== "undefined" && $task) {
    wytcTask().catch(err => {
        const msg = wytcError(err);
        wytcLog("任务失败：" + msg);
        if (err && err.needLogin) {
            wytcNotify("CK 已失效", "请打开芜优停车小程序重新进入一次，QX 会自动更新 CK");
        } else {
            wytcNotify("任务失败", msg.slice(0, 120));
        }
    }).then(() => $done(), () => $done());
} else if (typeof $done === "function") {
    $done({});
}

    })();
  } catch (e) {
    __threw = true;
    console.log("[egern-adapter] 原脚本异常: " + ((e && e.stack) || e));
  }
  const __waitMs = ctx.response || ctx.request ? 25000 : 280000;
  const __result = __threw ? undefined : await Promise.race([
    __donePromise,
    new Promise((r) => setTimeout(() => r(undefined), __waitMs)),
  ]);
  if (!__result || typeof __result !== "object") return;
  const __out = {};
  if (__result.bodyBytes !== undefined) __out.body = __result.bodyBytes;
  else if (__result.body !== undefined) __out.body = __result.body;
  if (__result.headers !== undefined) __out.headers = __result.headers;
  if (__result.status !== undefined) __out.status = __result.status;
  if (__result.statusCode !== undefined) __out.status = __result.statusCode;
  if (__result.url !== undefined) __out.url = __result.url;
  return Object.keys(__out).length ? __out : undefined;
}
