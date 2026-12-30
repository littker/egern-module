// YouTube 自动增强 — 由 ZenmoFeiShi/Qx 的 yt-auto-request.js 转换（原作者 TG@ZenMoFiShi）
// 上游: https://github.com/ZenmoFeiShi/Qx/blob/main/yt-auto-request.js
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
// YouTube request runtime: block ad breaks, negotiate keys, prefer maximum quality.
(() => {
  const CONFIG_KEY = "YouTubeConfig";
  const QUALITY_KEY = "YouTubeQuality";

  function qxRequestBytes() {
    const input = $request.bodyBytes;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (input instanceof Uint8Array) return input;
    if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    return null;
  }
  function qxBodyBytes(bytes) {
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  }
  function qxRequestResult(bytes) {
    return bytes && bytes.length ? { bodyBytes: qxBodyBytes(bytes) } : {};
  }

  // 1. Quantumult X request entrypoint. Binary request editing uses
  // $request.bodyBytes and writes an ArrayBuffer back through $done().
  function main() {
    const path = $request.url.split("?")[0],
      platform = platformKey($request),
      requestBytes = qxRequestBytes();
    try {
      let result = {};
      if (path.endsWith("/player/ad_break")) result = {};
      else if (path.endsWith("/log_event")) result = prepareLogEvent($request.headers, platform);
      else if (path.endsWith("/initplayback") && requestBytes) result = preparePlayback(requestBytes, platform);
      else if (path.endsWith("/youtubei/v1/player") && readOptions().nativeDownload === true && requestBytes)
        result = qxRequestResult(prepareOfflineDownload(requestBytes));
      else if (path.endsWith("/videoplayback")) {
        const options = readOptions();
        if (options.autoHd !== false && requestBytes?.length)
          result = qxRequestResult(forceHighestQuality(requestBytes, $request.url));
      }
      $done(result);
    } catch (error) {
      console.log("YouTube request: " + error);
      if (path.endsWith("/initplayback")) clearKeys(platform);
      $done({});
    }
  }
  function prepareLogEvent(requestHeaders, platform) {
    const headers = { ...requestHeaders };
    if (!readConfig()[platform]?.clientKey)
      for (const name of Object.keys(headers)) if (name.toLowerCase() === "x-youtube-hot-hash-data") delete headers[name];
    return { headers };
  }
  function preparePlayback(body, platform) {
    const key = readConfig()[platform]?.encryptKey;
    const encrypted = body instanceof Uint8Array && bytesField(body, 3);
    const clientKey = encrypted && bytesField(encrypted, 5);
    if (key && clientKey && sameBytes(clientKey, decodeBase64(key))) return {};
    clearKeys(platform);
    // QX script-request-body can rewrite the request body, but cannot emit
    // Loon's synthetic response object. The matching response script handles
    // the cleared-key case and returns an empty protobuf response.
    return {};
  }

  function prepareOfflineDownload(body) {
    if (!(body instanceof Uint8Array) || !body.length) return;
    const fields = wireFields(body),
      offline = fields.filter((field) => field.no === 8),
      params = fields.filter((field) => field.no === 12),
      video = fields.filter((field) => field.no === 2);
    if (
      offline.length !== 1 ||
      offline[0].wire !== 0 ||
      offline[0].data.length !== 1 ||
      offline[0].data[0] !== 1 ||
      video.length !== 1 ||
      video[0].wire !== 2 ||
      video[0].data.length !== 11 ||
      !/^[A-Za-z0-9_-]{11}$/.test(String.fromCharCode.apply(null, video[0].data)) ||
      params.length > 1 ||
      (params.length === 1 && (params[0].wire !== 2 || params[0].data.length !== 0))
    )
      return;
    return concatBytes(
      fields.map((field) =>
        field === offline[0] ? concatBytes([varint(64), varint(0)]) : field.raw
      )
    );
  }

  // 2. Auto HD: edit only SABR quality preferences; preserve every other field.
  function setQuality(bytes, quality) {
    // A fresh manual selection plus sticky resolution prevents ABR downgrades.
    // Without a matching catalogue, retain the higher-quality preference.
    const values = new Map(
        quality
          ? [
              [13, 0],
              [14, 2],
              [16, quality.height],
              [21, quality.height],
              [26, 3],
              [30, 0]
            ]
          : [
              [16, 4320],
              [26, 1]
            ]
      ),
      seen = new Set(),
      chunks = [];
    for (const field of wireFields(bytes)) {
      if (field.wire === 0 && values.has(field.no)) {
        chunks.push(varint(field.no * 8), varint(values.get(field.no)));
        seen.add(field.no);
      } else chunks.push(field.raw);
    }
    for (const [no, value] of values) if (!seen.has(no)) chunks.push(varint(no * 8), varint(value));
    return concatBytes(chunks);
  }
  function selectQuality(fields, url) {
    try {
      const match = /[?&]id=([^&]+)/.exec(url);
      if (!match) return;
      const quality = readConfig(QUALITY_KEY)?.[decodeURIComponent(match[1])];
      if (
        !Number.isInteger(quality?.height) ||
        quality.height <= 0 ||
        quality.height > 0x7fffffff ||
        !Array.isArray(quality.itags)
      )
        return;
      const config = fields.find((field) => field.no === 5 && field.wire === 2);
      const signed = config && bytesField(config.data, 1);
      if (!signed) return;
      // Copy complete IDs from this request's allowed list; never invent an
      // itag, timestamp, tag or authorization, nor modify the signed config.
      const formats = wireFields(signed)
        .filter((field) => {
          if (field.no !== 6 || field.wire !== 2) return false;
          const itag = wireFields(field.data).find((field) => field.no === 1 && field.wire === 0);
          if (!itag) return false;
          let value = 0,
            scale = 1;
          for (const byte of itag.data) {
            value += (byte & 127) * scale;
            scale *= 128;
          }
          return quality.itags.includes(value);
        })
        .map((field) => field.data);
      return formats.length ? { height: quality.height, formats } : undefined;
    } catch {
      return undefined;
    }
  }
  function forceHighestQuality(bytes, url) {
    const fields = wireFields(bytes),
      quality = selectQuality(fields, url);
    const chunks = [];
    let found = false;
    for (const field of fields) {
      if (field.no === 1 && field.wire === 2) {
        const state = setQuality(field.data, quality);
        chunks.push(varint(10), varint(state.length), state);
        found = true;
      } else if (quality && field.no === 17 && field.wire === 2) {
        continue;
      } else chunks.push(field.raw);
    }
    if (!found) {
      const state = setQuality(new Uint8Array(), quality);
      chunks.push(varint(10), varint(state.length), state);
    }
    if (quality) for (const format of quality.formats) chunks.push(varint(17 * 8 + 2), varint(format.length), format);
    return concatBytes(chunks);
  }

  // 3. Configuration and persistent key state.
  function readOptions(defaults = {}) {
    return {
      ...defaults,
      autoHd: true,
      nativeDownload: true
    };
  }
  function parseArguments() {
    return {};
  }
  function coerceValues(values) {
    return values;
  }
  function platformKey(request) {
    return Object.entries(request.headers ?? {}).some(
      ([name, value]) => name.toLowerCase() === "user-agent" && /music/i.test(value)
    )
      ? "youtubeMusic"
      : "youtube";
  }
  function readConfig(key = CONFIG_KEY) {
    try {
      return JSON.parse($prefs.valueForKey(key) || "{}");
    } catch {
      return {};
    }
  }
  function writeConfig(config) {
    $prefs.setValueForKey(JSON.stringify(config), CONFIG_KEY);
  }
  function clearKeys(platform) {
    const config = readConfig();
    if (config[platform]) {
      delete config[platform];
      writeConfig(config);
    }
  }

  // 4. Byte helpers are local because Surge loads each script independently.
  function bytesField(bytes, number) {
    return wireFields(bytes).find((field) => field.no === number && field.wire === 2)?.data;
  }
  function concatBytes(chunks) {
    const result = new Uint8Array(chunks.reduce((n, b) => n + b.length, 0));
    let offset = 0;
    for (const bytes of chunks) {
      result.set(bytes, offset);
      offset += bytes.length;
    }
    return result;
  }
  function sameBytes(a, b) {
    return a === b || (a.length === b.length && a.every((value, i) => value === b[i]));
  }
  function varint(value) {
    const bytes = [];
    do {
      bytes.push(value % 128 | (value > 127 ? 128 : 0));
      value = Math.floor(value / 128);
    } while (value);
    return new Uint8Array(bytes);
  }
  function wireFields(bytes) {
    const fields = [];
    let offset = 0;
    function read() {
      let value = 0,
        scale = 1;
      for (let i = 0; i < 5; i++) {
        if (offset >= bytes.length) throw new Error("Truncated protobuf varint");
        const byte = bytes[offset++];
        value += (byte & 127) * scale;
        if (!(byte & 128)) {
          if (value > 0xffffffff) throw new Error("Protobuf length/tag overflow");
          return value;
        }
        scale *= 128;
      }
      throw new Error("Invalid protobuf varint");
    }
    while (offset < bytes.length) {
      const start = offset,
        tag = read(),
        no = Math.floor(tag / 8),
        wire = tag % 8;
      if (!no) throw new Error("Invalid protobuf field");
      let payloadStart = offset;
      if (wire === 2) {
        const length = read();
        payloadStart = offset;
        offset += length;
      } else if (wire === 1) offset += 8;
      else if (wire === 5) offset += 4;
      else if (wire === 0) {
        let count = 0,
          byte;
        do {
          if (offset >= bytes.length || count++ === 10) throw new Error("Invalid protobuf integer");
          byte = bytes[offset++];
          if (count === 10 && byte > 1) throw new Error("Protobuf integer overflow");
        } while (byte & 128);
      } else throw new Error("Unsupported protobuf wire type " + wire);
      if (offset > bytes.length) throw new Error("Truncated protobuf field");
      fields.push({
        no,
        wire,
        data: bytes.subarray(payloadStart, offset),
        raw: bytes.subarray(start, offset)
      });
    }
    return fields;
  }
  function decodeBase64(value) {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let buffer = 0,
      bits = 0;
    const output = [];
    for (const character of value.replace(/-/g, "+").replace(/_/g, "/")) {
      if (/\s|=/.test(character)) continue;
      const index = alphabet.indexOf(character);
      if (index < 0) throw new Error("Invalid base64 key");
      buffer = (buffer << 6) | index;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        output.push((buffer >>> bits) & 255);
      }
    }
    return new Uint8Array(output);
  }

  main();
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
