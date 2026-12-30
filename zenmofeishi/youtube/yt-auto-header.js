// YouTube 自动增强 — 由 ZenmoFeiShi/Qx 的 yt-auto-header.js 转换（原作者 TG@ZenMoFiShi）
// 上游: https://github.com/ZenmoFeiShi/Qx/blob/main/yt-auto-header.js
// ── QX → Egern 适配层（由 zenmofeishi/_tools/convert.py 自动生成，勿手改）──
// 原脚本逻辑在下方原样保留；这里把 Quantumult X 全局 API 映射到 Egern ctx。
export default async function (ctx) {
  const __PROBE = ["user-agent", "x-youtube-hot-hash-data"];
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
var headers = $request.headers || {};
var hasClientKey = false;
try {
  var config = JSON.parse($prefs.valueForKey("YouTubeConfig") || "{}");
  var platform = Object.keys(headers).some(function (name) {
    return name.toLowerCase() === "user-agent" && /music/i.test(headers[name]);
  }) ? "youtubeMusic" : "youtube";
  hasClientKey = !!(config[platform] && config[platform].clientKey);
} catch (e) {}
if (!hasClientKey) {
  Object.keys(headers).forEach(function (name) {
    if (name.toLowerCase() === "x-youtube-hot-hash-data") delete headers[name];
  });
  $done({ headers: headers });
} else {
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
