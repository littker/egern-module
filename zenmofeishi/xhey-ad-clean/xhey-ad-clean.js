// XCamera广告净化合集 — 由 ZenmoFeiShi/Qx 的 xhey-ad-clean.js 转换（原作者 ZenmoFeiShi）
// 上游: https://github.com/ZenmoFeiShi/Qx/blob/main/xhey-ad-clean.js
// ── QX → Egern 适配层（由 zenmofeishi/_tools/convert.py 自动生成，勿手改）──
// 原脚本逻辑在下方原样保留；这里把 Quantumult X 全局 API 映射到 Egern ctx。
export default async function (ctx) {
  const __PROBE = [];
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
var xhUrl = ($request && $request.url) || "";
var xhFinished = false;

function xhDone(body) {
  if (xhFinished) return;
  xhFinished = true;
  $done(typeof body === "string" ? { body: body } : {});
}

function xhParse(text) {
  try {
    var o = JSON.parse(text);
    return o && typeof o === "object" && !Array.isArray(o) ? o : null;
  } catch (e) {
    return null;
  }
}

var XH_FORCE = {
  CloseAllAd: { type: "BOOLEAN", value: "true" }
};

function xhHasForced(item) {
  if (!item || !Array.isArray(item.variables)) return false;
  for (var i = 0; i < item.variables.length; i++) {
    var v = item.variables[i];
    if (v && Object.prototype.hasOwnProperty.call(XH_FORCE, v.name)) return true;
  }
  return false;
}

function xhSubject(results) {
  for (var i = 0; i < results.length; i++) {
    var r = results[i];
    if (r && r.subject_id) return { id: String(r.subject_id), name: r.subject_name || "USER" };
  }
  var req = xhParse(($request && $request.body) || "");
  if (req) {
    var id = req.login_id || req.distinct_id || req.anonymous_id;
    if (id) return { id: String(id), name: "USER" };
  }
  return null;
}

function xhSensorsAB(text) {
  var o = xhParse(text);
  if (!o || o.status !== "SUCCESS") return null;
  var results = Array.isArray(o.results) ? o.results : [];
  var subject = xhSubject(results);
  var kept = [];
  for (var i = 0; i < results.length; i++) {
    if (!xhHasForced(results[i])) kept.push(results[i]);
  }
  var seq = 0;
  for (var name in XH_FORCE) {
    if (!Object.prototype.hasOwnProperty.call(XH_FORCE, name)) continue;
    seq++;
    var expId = String(990000 + seq);
    var item = {
      abtest_experiment_id: expId,
      abtest_experiment_group_id: "1",
      is_control_group: false,
      is_white_list: true,
      experiment_type: "CODE",
      variables: [{ name: name, type: XH_FORCE[name].type, value: XH_FORCE[name].value }],
      abtest_experiment_result_id: expId + "0101",
      abtest_experiment_version: "1",
      cacheable: true
    };
    if (subject) {
      item.subject_id = subject.id;
      item.subject_name = subject.name;
    }
    kept.push(item);
  }
  o.results = kept;
  if (Array.isArray(o.out_list)) {
    o.out_list = o.out_list.filter(function (x) { return !xhHasForced(x); });
  }
  if (Array.isArray(o.fuzzy_experiments)) {
    o.fuzzy_experiments = o.fuzzy_experiments.filter(function (n) {
      return !Object.prototype.hasOwnProperty.call(XH_FORCE, n);
    });
  }
  return JSON.stringify(o);
}

function xhJtConfig(text) {
  var o = xhParse(text);
  if (!o) return null;
  o.enableAppStoreOpt = 0;
  o.adWindowEnable = 0;
  o.splashShowType = 0;
  o.interstitialShowType = 0;
  o.rewardShowType = 0;
  return JSON.stringify(o);
}

try {
  var xhBody = ($response && $response.body) || "";
  var xhOut = null;
  if (xhBody) {
    if (/\/api\/v2\/abtest\/online\/results/.test(xhUrl)) {
      xhOut = xhSensorsAB(xhBody);
    } else if (/\/iOSConfig\.txt/.test(xhUrl)) {
      xhOut = xhJtConfig(xhBody);
    }
  }
  xhDone(xhOut);
} catch (e) {
  xhDone(null);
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
