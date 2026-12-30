// X字幕 (xzimu) 无限翻译次数 — 由 ZenmoFeiShi/Qx 的 xzimu-unlock.js 转换（原作者 怎么肥事）
// 上游: https://github.com/ZenmoFeiShi/Qx/blob/main/xzimu-unlock.js
// ── QX → Egern 适配层（由 zenmofeishi/_tools/convert.py 自动生成，勿手改）──
// 原脚本逻辑在下方原样保留；这里把 Quantumult X 全局 API 映射到 Egern ctx。
export default async function (ctx) {
  const __PROBE = ["Content-Type"];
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
/*
 * X字幕 (xzimu) 无限翻译次数
 * By TG@ZenMoFiShi
 *
 */

const APPKEY = "c7ea8cbab9a95f69c2380e57583f5cd3";
const BASE = "http://apps.tltgame.com/api";
const BODY_KEY = "xz_post_body";

const url = $request.url;
const isResponse = typeof $response !== "undefined";

if (url.includes("/user/updateStatus") && isResponse) {
    handleUpdateStatus();
} else if (url.includes("/task/offline/post") && !isResponse) {
    saveRequestBody();
} else if (url.includes("/task/offline/post") && isResponse) {
    handleOfflinePost();
} else if (url.includes("/task/runSegment") && !isResponse) {
    handleRunSegment();
} else {
    $done({});
}

function handleUpdateStatus() {
    let obj;
    try { obj = JSON.parse($response.body); } catch (e) { $done({}); return; }

    if (obj.data) {
        obj.data.balance = 99999;
        obj.data.isExpire = 0;
        obj.data.is_expire = 0;
        obj.data.lifetimeVip = 1;
        obj.data.expireDate = "2099-12-31 00:00:00";
        obj.data.expire_date = "2099-12-31 00:00:00";
    }
    console.log("[XZ] ✅ updateStatus 已篡改");
    $done({ body: JSON.stringify(obj) });
}

function saveRequestBody() {
    if ($request.body) {
        $prefs.setValueForKey($request.body, BODY_KEY);
    }
    $done({});
}

function handleOfflinePost() {
    let resp;
    try { resp = JSON.parse($response.body); } catch (e) { $done({}); return; }

    if (resp.errcode !== 10001) {
        $done({});
        return;
    }

    const savedBody = $prefs.valueForKey(BODY_KEY);
    if (!savedBody) {
        console.log("[XZ] ❌ 未找到保存的请求体");
        $done({});
        return;
    }

    console.log("[XZ] 余额不足，自动注册新身份...");

    (async () => {
        try {
            const regResp = await http("POST", `${BASE}/user/randomRegister`, `appKey=${APPKEY}`);
            const regData = JSON.parse(regResp.body);

            if (regData.errcode !== 0 || !regData.data || !regData.data.accesstoken) {
                console.log("[XZ] 注册失败");
                $done({});
                return;
            }

            const newToken = regData.data.accesstoken;
            const uid = regData.data.uid || "";

            const actResp = await http("POST", `${BASE}/apps/activate`,
                `appKey=${APPKEY}&accesstoken=${newToken}&deviceId=${uid}`);
            const actData = JSON.parse(actResp.body);
            const newDeviceId = actData.data && actData.data.deviceId ? actData.data.deviceId : uid;

            let newBody = savedBody;
            newBody = newBody.replace(/accesstoken=[^&]+/, `accesstoken=${newToken}`);
            newBody = newBody.replace(/deviceId=[^&]+/, `deviceId=${newDeviceId}`);

            const retryResp = await http("POST", url, newBody);
            console.log("[XZ] ✅ 换号重发完成");
            $done({ body: retryResp.body });
        } catch (e) {
            console.log("[XZ] ❌ " + e);
            $done({});
        }
    })();
}

function handleRunSegment() {
    let obj;
    try { obj = JSON.parse($request.body); } catch (e) { $done({}); return; }

    const LIMIT = 300000; 
    if (obj.start >= LIMIT) {
        const duration = obj.end - obj.start;
        const fakeStart = (obj.segmentIndex * 1000) % LIMIT;
        obj.start = fakeStart;
        obj.end = fakeStart + duration;
        console.log(`[XZ] runSegment seg=${obj.segmentIndex}: start/end 已伪装为 ${obj.start}-${obj.end}`);
        $done({ body: JSON.stringify(obj) });
    } else {
        $done({});
    }
}

function http(method, url, body) {
    return new Promise((resolve, reject) => {
        $task.fetch({
            url, method,
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body
        }).then(resolve, reject);
    });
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
