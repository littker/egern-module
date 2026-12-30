// 腾讯体育净化 — 由 ZenmoFeiShi/Qx 的 txsports-ad-clean.js 转换（原作者 TG@ZenMoFiShi）
// 上游: https://github.com/ZenmoFeiShi/Qx/blob/main/txsports-ad-clean.js
// ── QX → Egern 适配层（由 zenmofeishi/_tools/convert.py 自动生成，勿手改）──
// 原脚本逻辑在下方原样保留；这里把 Quantumult X 全局 API 映射到 Egern ctx。
export default async function (ctx) {
  const __PROBE = ["duplicate-key", "user-agent"];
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
(function () {
  function tsqxVarint(b, p) {
    var n = 0, m = 1, i, x;
    for (i = 0; i < 5 && p < b.length; i++) {
      x = b[p++];
      n += (x & 127) * m;
      if (!(x & 128)) {
        if (n > 4294967295) throw new Error("varint");
        return { n: n, p: p };
      }
      m *= 128;
    }
    throw new Error("varint");
  }
  function tsqxFields(b) {
    var out = [], p = 0, t, n, w, s, a, z, i;
    while (p < b.length) {
      if (out.length >= 10000) throw new Error("fields");
      s = p; t = tsqxVarint(b, p); p = t.p;
      n = Math.floor(t.n / 8); w = t.n % 8;
      if (!n) throw new Error("tag");
      if (w === 2) {
        t = tsqxVarint(b, p); a = t.p; z = a + t.n; p = z;
      } else if (w === 0) {
        a = p;
        for (i = 0; i < 10; i++) {
          if (p >= b.length) throw new Error("bounds");
          if (!(b[p++] & 128)) break;
        }
        if (i === 10) throw new Error("varint64");
        z = p;
      } else if (w === 1 || w === 5) {
        a = p; z = p + (w === 1 ? 8 : 4); p = z;
      } else {
        throw new Error("wire");
      }
      if (p > b.length) throw new Error("bounds");
      out.push({ n: n, w: w, s: s, e: p, a: a, z: z });
    }
    return out;
  }
  function tsqxText(b) {
    var s = "", i;
    for (i = 0; i < b.length; i++) {
      if (b[i] > 127) return null;
      s += String.fromCharCode(b[i]);
    }
    return s;
  }
  function tsqxEncode(s) {
    var b = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  }
  function tsqxJoin(parts) {
    var n = 0, i, p = 0, b;
    for (i = 0; i < parts.length; i++) n += parts[i].length;
    if (n > 2097152) throw new Error("size");
    b = new Uint8Array(n);
    for (i = 0; i < parts.length; i++) {
      b.set(parts[i], p); p += parts[i].length;
    }
    return b;
  }
  function tsqxUnsigned(n) {
    var a = [];
    while (n >= 128) {
      a.push((n % 128) + 128); n = Math.floor(n / 128);
    }
    a.push(n);
    return new Uint8Array(a);
  }
  function tsqxPack(n, b) {
    return tsqxJoin([tsqxUnsigned(n * 8 + 2), tsqxUnsigned(b.length), b]);
  }
  function tsqxString(n, s) {
    return tsqxPack(n, tsqxEncode(s));
  }
  function tsqxKey(b, fs) {
    var key = null, i, f;
    for (i = 0; i < fs.length; i++) {
      f = fs[i];
      if (f.n === 1 && f.w === 2) {
        if (key !== null) throw new Error("duplicate-key");
        key = tsqxText(b.subarray(f.a, f.z));
      }
    }
    return key;
  }
  function tsqxValue(b, key, wanted) {
    var fs = tsqxFields(b), chunks = [], count = 0, changed = false, i, f, v;
    for (i = 0; i < fs.length; i++) {
      f = fs[i];
      if (f.n === 4 && f.w === 2 && tsqxText(b.subarray(f.a, f.z)) !== key) {
        throw new Error("name");
      }
      if (f.n === 1 && f.w === 2) {
        count++;
        v = tsqxText(b.subarray(f.a, f.z));
        if (v !== wanted) {
          chunks.push(tsqxString(1, wanted)); changed = true;
          continue;
        }
      }
      chunks.push(b.subarray(f.s, f.e));
    }
    if (!count) throw new Error("value");
    return changed ? tsqxJoin(chunks) : b;
  }
  function tsqxEntry(b, fs, key, wanted) {
    var chunks = [], count = 0, changed = false, i, f, old, next;
    for (i = 0; i < fs.length; i++) {
      f = fs[i];
      if (f.n === 2 && f.w === 2) {
        count++;
        old = b.subarray(f.a, f.z); next = tsqxValue(old, key, wanted);
        if (next !== old) {
          chunks.push(tsqxPack(2, next)); changed = true;
          continue;
        }
      }
      chunks.push(b.subarray(f.s, f.e));
    }
    if (count !== 1) throw new Error("entry");
    return changed ? tsqxJoin(chunks) : b;
  }
  function tsqxNewEntry(key, value) {
    return tsqxPack(3, tsqxJoin([
      tsqxString(1, key),
      tsqxPack(2, tsqxJoin([tsqxString(1, value), tsqxString(4, key)]))
    ]));
  }
  function tsqxHeaderUserAgent() {
    var hs = $request.headers || {}, h;
    for (h in hs) if (h.toLowerCase() === "user-agent") return String(hs[h]);
    return "";
  }
  function tsqxXmlRun(url) {
    var raw, ua, out;
    if (!/^https?:\/\/k\.ssp\.qq\.com\/getsdkconfig(?:\?|$)/.test(url)) return {};
    ua = tsqxHeaderUserAgent();
    if (!/^QQSportsV3\//i.test(ua)) return {};
    raw = $response.body;
    if (typeof raw !== "string" || !raw) return {};
    out = raw.replace(/(<key>adOn<\/key>\s*<string>)YES(<\/string>)/g, "$1NO$2");
    out = out.replace(/(<key>gdtAdOn<\/key>\s*<string>)YES(<\/string>)/g, "$1NO$2");
    return out !== raw ? { body: out } : {};
  }
  function tsqxClearAdInfos(a) {
    var i, x, changed = false;
    if (!Array.isArray(a)) return false;
    for (i = 0; i < a.length; i++) {
      x = a[i];
      if (x && typeof x === "object" && Array.isArray(x.adInfos) && x.adInfos.length) {
        x.adInfos = [];
        changed = true;
      }
    }
    return changed;
  }
  function tsqxDropMyModules(a) {
    var drop = { "804": true, "810": true, "816": true, "817": true }, keep = [], i, x, t;
    if (!Array.isArray(a)) return false;
    for (i = 0; i < a.length; i++) {
      x = a[i]; t = x && Number(x.moduleType);
      if (drop[String(t)]) continue;
      keep.push(x);
    }
    if (keep.length === a.length) return false;
    a.length = 0;
    for (i = 0; i < keep.length; i++) a.push(keep[i]);
    return true;
  }
  function tsqxDropHotRaceRail(a) {
    var keep = [], i, x, t, hit = false;
    if (!Array.isArray(a)) return false;
    for (i = 0; i < a.length; i++) {
      x = a[i]; t = x && typeof x === "object" ? Number(x.type) : NaN;
      if (t === 1120) { hit = true; continue; }
      keep.push(x);
    }
    if (!hit) return false;
    a.length = 0;
    for (i = 0; i < keep.length; i++) a.push(keep[i]);
    return true;
  }
  function tsqxSspTargetRequest() {
    var raw = $request.body, req, a, i, slot, hit = false;
    if (typeof raw !== "string" || !raw) return false;
    try { req = JSON.parse(raw); } catch (e) { return false; }
    a = req && req.adReqData;
    if (!a || a.adtype !== 7 || a.chid !== 5 || String(a.launch) !== "0" || !Array.isArray(a.slot)) return false;
    for (i = 0; i < a.slot.length; i++) {
      slot = a.slot[i];
      if (slot && String(slot.loid) === "71,73") hit = true;
    }
    return hit;
  }
  function tsqxJsonRun(url) {
    var raw = $response.body, o, d, inner, changed = false, i;
    if (typeof raw !== "string" || !raw) return {};
    try { o = JSON.parse(raw); } catch (e) { return {}; }
    if (/^https?:\/\/app\.sports\.qq\.com\/init\/config(?:\?|$)/.test(url)) {
      d = o && o.data;
      if (!d || typeof d !== "object" || !d.middleIcon || typeof d.middleIcon !== "object") return {};
      if (String(d.middleIcon.isAble) === "0") return {};
      d.middleIcon.isAble = "0";
      return { body: JSON.stringify(o) };
    }
    if (/^https?:\/\/app\.sports\.qq\.com\/user\/homePageV2(?:\?|$)/.test(url)) {
      d = o && o.data;
      if (!d || typeof d !== "object" || !tsqxDropMyModules(d.moduleList)) return {};
      return { body: JSON.stringify(o) };
    }
    if (/^https?:\/\/app\.sports\.qq\.com\/m\/match\/liveSum(?:\?|$)/.test(url)) {
      d = o && o.data;
      if (!d || typeof d !== "object") return {};
      if (Number(d.sum) === 0 && d.mids && typeof d.mids === "object" && Object.keys(d.mids).length === 0) return {};
      d.sum = 0;
      d.mids = {};
      return { body: JSON.stringify(o) };
    }
    if (/^https?:\/\/app\.sports\.qq\.com\/match\/multiUpdate(?:\?|$)/.test(url)) {
      d = o && o.data;
      if (!d || typeof d !== "object" || Array.isArray(d)) return {};
      for (i in d) {
        if (d[i] && typeof d[i] === "object" && d[i].matchInfo) {
          o.data = {};
          return { body: JSON.stringify(o) };
        }
      }
      return {};
    }
    if (/^https?:\/\/app\.sports\.qq\.com\/feeds\/(?:home|list)(?:\?|$)/.test(url)) {
      d = o && o.data;
      if (!d || typeof d !== "object") return {};
      if (Array.isArray(d.topItem) && tsqxDropHotRaceRail(d.topItem)) changed = true;
      if (/^https?:\/\/app\.sports\.qq\.com\/feeds\/home(?:\?|$)/.test(url) && Array.isArray(d.hotWords) && d.hotWords.length) {
        d.hotWords = [];
        changed = true;
      }
      if (/^https?:\/\/app\.sports\.qq\.com\/feeds\/home(?:\?|$)/.test(url) && Object.prototype.hasOwnProperty.call(d, "coinIcon")) {
        delete d.coinIcon;
        changed = true;
      }
      if (typeof d.adList === "string" && d.adList !== "") {
        d.adList = "";
        changed = true;
      }
      if (tsqxClearAdInfos(d.list)) changed = true;
      if (tsqxClearAdInfos(d.topItem)) changed = true;
      return changed ? { body: JSON.stringify(o) } : {};
    }
    if (/^https?:\/\/sports\.ssp\.qq\.com\/app(?:\?|$)/.test(url)) {
      if (!tsqxSspTargetRequest() || !o || typeof o.adList !== "string" || !o.adList) return {};
      try { inner = JSON.parse(o.adList); } catch (e2) { return {}; }
      if (!inner || !Array.isArray(inner.index) || !inner.index.length || !Array.isArray(inner.order) || !inner.order.length) return {};
      for (i = 0; i < inner.index.length; i++) {
        if (!inner.index[i] || Number(inner.index[i].channel_id) !== 7247) return {};
      }
      inner.order = [];
      o.adList = JSON.stringify(inner);
      return { body: JSON.stringify(o) };
    }
    return {};
  }
  function tsqxRun() {
    if (typeof $request === "undefined" || typeof $response === "undefined") return {};
    var tsqxUrl = $request.url || "";
    if (/^https?:\/\/k\.ssp\.qq\.com\/getsdkconfig(?:\?|$)/.test(tsqxUrl)) return tsqxXmlRun(tsqxUrl);
    if (/^https?:\/\/app\.sports\.qq\.com\/(?:init\/config|user\/homePageV2|m\/match\/liveSum|match\/multiUpdate|feeds\/(?:home|list))(?:\?|$)|^https?:\/\/sports\.ssp\.qq\.com\/app(?:\?|$)/.test(tsqxUrl)) return tsqxJsonRun(tsqxUrl);
    if (!/^https?:\/\/config\.ab\.qq\.com\/tab\/GetTabRemoteConfig(?:\?|$)/.test(tsqxUrl)) return {};
    var hs = $request.headers || {}, ua = "", h, raw, b;
    for (h in hs) if (h.toLowerCase() === "user-agent") ua = String(hs[h]);
    if (!/^QQSportsV3\//i.test(ua)) return {};
    if ($response.statusCode && $response.statusCode !== 200) return {};
    raw = $response.bodyBytes;
    if (!raw) return {};
    if (Object.prototype.toString.call(raw) === "[object ArrayBuffer]") {
      b = new Uint8Array(raw);
    } else if (ArrayBuffer.isView(raw)) {
      b = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
    } else {
      return {};
    }
    if (!b.length || b.length > 2097152) return {};
    var values = { iqad_splash_forbid_splash: "1", teenager_guide_show_interval: "36500" };
    var fs = tsqxFields(b), code = null, maps = 0, i, f, sub, ef, key, next;
    var seen = {}, chunks = [], changed = false;
    for (i = 0; i < fs.length; i++) {
      f = fs[i];
      if (f.n === 1 && f.w === 0) code = tsqxVarint(b, f.a).n;
      if (f.n === 3 && f.w === 2) maps++;
    }
    if (code !== 100 || !maps) return {};
    for (i = 0; i < fs.length; i++) {
      f = fs[i];
      if (f.n === 3 && f.w === 2) {
        sub = b.subarray(f.a, f.z); ef = tsqxFields(sub); key = tsqxKey(sub, ef);
        if (Object.prototype.hasOwnProperty.call(values, key)) {
          seen[key] = true; next = tsqxEntry(sub, ef, key, values[key]);
          if (next !== sub) {
            chunks.push(tsqxPack(3, next)); changed = true;
            continue;
          }
        }
      }
      chunks.push(b.subarray(f.s, f.e));
    }
    for (key in values) {
      if (!seen[key]) {
        chunks.push(tsqxNewEntry(key, values[key])); changed = true;
      }
    }
    return changed ? { bodyBytes: tsqxJoin(chunks).buffer } : {};
  }
  var tsqxOutput = {};
  try { tsqxOutput = tsqxRun(); } catch (tsqxError) {}
  $done(tsqxOutput);
})();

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
