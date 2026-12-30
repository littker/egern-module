// 咪咕视频解锁会员 — 由 ZenmoFeiShi/Qx 的 migu_vip.js 转换（原作者 怎么肥事）
// 上游: https://github.com/ZenmoFeiShi/Qx/blob/main/migu_vip.js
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
//2026/6/1
const AUTH = {
  userToken: "nlpsDFE0F729D453874D754D",
  userId:    "1245377469",
  passId:    "395831016729557547",
  userNum:   "NTDrsyM1kTO5YTNwcTNxYDO",
  encrypted: "1",
  carrierCode: "CM",
  areaId: "551",
  cityId: "0551",
  expiredOn: "1785428352000",
  sign:      "BD34A413A150FE91AED7241A9A03E3A4",
  clientId:  "809f891b829f43ad8105bfd7e82335fb",
  l_s:       "49192dbaa7c6b70f42a07906fbc6200b",
  l_t:       "1780244351",
  csid_suffix: "478679DA-BEF3-458E-996F-C965F27F369D"
};
const MIGU_UID = "2377a93d-03c8-447b-a82d-84687dd522ac";
const LOGIN_DEVICE_ID = "95cf83d8-2e8e-4f43-bf96-0b0d61cbb37a";

const FORCE_RATE = "4";

function setQ(u, k, v) {
  const re = new RegExp("([?&]" + k + "=)[^&]*", "i");
  if (re.test(u)) return u.replace(re, "$1" + v);
  return u + (u.indexOf("?") >= 0 ? "&" : "?") + k + "=" + v;
}

let url = $request.url;
if (/play(-pre)?\.miguvideo\.com\/playurl\//.test(url)) {
  url = setQ(url, "rateType", FORCE_RATE);
  url = setQ(url, "4kDifinition", "true");
  url = setQ(url, "4kvivid", "true");
  url = setQ(url, "2Kvivid", "true");
  url = setQ(url, "super4k", "true");
  url = setQ(url, "superPlay", "1");
  url = setQ(url, "h265", "true");
  url = setQ(url, "h265N", "true");
  url = setQ(url, "xh265", "true");
  url = setQ(url, "dolby", "true");
  url = setQ(url, "vivid", "2");
  url = setQ(url, "needDrm", "1");
  url = setQ(url, "drm", "true");
  url = setQ(url, "drmN2", "1");
}

const userInfo = JSON.stringify({
  areaId: AUTH.areaId, cityId: AUTH.cityId, expiredOn: AUTH.expiredOn,
  mobile: AUTH.mobile, passId: AUTH.passId, userId: AUTH.userId,
  carrierCode: AUTH.carrierCode, encrypted: AUTH.encrypted,
  userNum: AUTH.userNum, userToken: AUTH.userToken, blurMobile: AUTH.blurMobile
});

const H = {
  userToken: AUTH.userToken,
  userId:    AUTH.userId,
  userInfo:  userInfo,
  sign:      AUTH.sign,
  clientId:  AUTH.clientId,
  l_c:       AUTH.clientId,
  l_s:       AUTH.l_s,
  l_t:       AUTH.l_t,
  csessionId: AUTH.clientId + AUTH.csid_suffix
};
const COOKIE = `MIGU_UID=${MIGU_UID}; REMEMBER_CODE=${MIGU_UID}; login_deviceId=${LOGIN_DEVICE_ID}`;

const headers = $request.headers;
for (const k in H) {
  headers[k] = H[k];
  const lk = k.toLowerCase();
  if (lk !== k && headers[lk] !== undefined) headers[lk] = H[k];
}
headers["Cookie"] = COOKIE;
if (headers["cookie"] !== undefined) headers["cookie"] = COOKIE;

$done({ url, headers });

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
