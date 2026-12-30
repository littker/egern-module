// 表盘专辑 解锁会员 — 由 ZenmoFeiShi/Qx 的 BPZJ.js 转换（原作者 怎么肥事）
// 上游: https://github.com/ZenmoFeiShi/Qx/blob/main/BPZJ.js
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
//2025/5/13
/*
@Name：表盘专辑解锁🔓会员
@Author：怎么肥事
使用方法：打开重写进软件恢复购买
[rewrite_local]
^https:\/\/buy\.itunes\.apple\.com\/verifyReceipt url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/BPZJ.js



[MITM]
hostname = buy.itunes.apple.com

*/
const newExpires = {
  "expires_date": "2088-05-15 15:02:02 Etc/GMT",
  "expires_date_pst": "2088-05-15 08:02:02 America/Los_Angeles",
  "expires_date_ms": "3775321322000"
};

const body = {
  "environment": "Production",
  "receipt": {
    "receipt_type": "Production",
    "app_item_id": 1454621179,
    "receipt_creation_date": "2025-05-12 15:02:03 Etc/GMT",
    "bundle_id": "indie.davidwang.WatchWallpaper",
    "original_purchase_date": "2025-05-12 14:55:41 Etc/GMT",
    "in_app": [
      {
        "quantity": "1",
        "purchase_date_ms": "1747062122000",
        "is_in_intro_offer_period": "true",
        "transaction_id": "310002290692115",
        "is_trial_period": "true",
        "original_transaction_id": "310002290692115",
        "purchase_date": "2025-05-12 15:02:02 Etc/GMT",
        "product_id": "indie.davidwang.WatchWallpaper.yearsubscriptegold.b",
        "original_purchase_date_pst": "2025-05-12 08:02:03 America/Los_Angeles",
        "in_app_ownership_type": "PURCHASED",
        "original_purchase_date_ms": "1747062123000",
        "web_order_line_item_id": "310001080793106",
        "purchase_date_pst": "2025-05-12 08:02:02 America/Los_Angeles",
        "original_purchase_date": "2025-05-12 15:02:03 Etc/GMT",
        ...newExpires
      }
    ],
    "adam_id": 1454621179,
    "receipt_creation_date_pst": "2025-05-12 08:02:03 America/Los_Angeles",
    "request_date": "2025-05-12 15:02:06 Etc/GMT",
    "request_date_pst": "2025-05-12 08:02:06 America/Los_Angeles",
    "version_external_identifier": 874041734,
    "request_date_ms": "1747062126289",
    "original_purchase_date_pst": "2025-05-12 07:55:41 America/Los_Angeles",
    "application_version": "1588",
    "original_purchase_date_ms": "1747061741000",
    "receipt_creation_date_ms": "1747062123000",
    "original_application_version": "1588",
    "download_id": 504497044869877708
  },
  "pending_renewal_info": [
    {
      "product_id": "indie.davidwang.WatchWallpaper.yearsubscriptegold.b",
      "original_transaction_id": "310002290692115",
      "auto_renew_product_id": "indie.davidwang.WatchWallpaper.yearsubscriptegold.b",
      "auto_renew_status": "1"
    }
  ],
  "status": 0,
  "latest_receipt_info": [
    {
      "quantity": "1",
      "purchase_date_ms": "1747062122000",
      "is_in_intro_offer_period": "true",
      "transaction_id": "310002290692115",
      "is_trial_period": "true",
      "original_transaction_id": "310002290692115",
      "purchase_date": "2025-05-12 15:02:02 Etc/GMT",
      "product_id": "indie.davidwang.WatchWallpaper.yearsubscriptegold.b",
      "original_purchase_date_pst": "2025-05-12 08:02:03 America/Los_Angeles",
      "in_app_ownership_type": "PURCHASED",
      "subscription_group_identifier": "20610050",
      "original_purchase_date_ms": "1747062123000",
      "web_order_line_item_id": "310001080793106",
      "purchase_date_pst": "2025-05-12 08:02:02 America/Los_Angeles",
      "original_purchase_date": "2025-05-12 15:02:03 Etc/GMT",
      ...newExpires
    }
  ],
  "latest_receipt": "FAKE_BASE64=="
};

$done({ body: JSON.stringify(body) });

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
