#!/usr/bin/env python3
"""xingjiu29/XinG9 目录 → Egern 可用 sgmodule 镜像同步。

Egern 直接兼容 Surge .sgmodule（脚本走 Surge 全局 API 兼容层），所以：
  - 有 Surge 版的插件：镜像 .sgmodule + 引用的脚本，script-path 改指本仓库
  - 只有 Loon 版的插件：.plugin 机械转换为 .sgmodule（Argument→#!arguments、
    Rewrite/Script/MitM 段映射，含 Loon 新 DSL request/response if 语法）
用法: python3 sync.py --out /path/to/egern-module/xing9
每周同步重跑即可；生成文件勿手改，改本脚本。
"""
import argparse, json, re, shutil, sys, urllib.request
from pathlib import Path

RAW = "https://raw.githubusercontent.com/littker/egern-module/main/xing9"
CATALOG = "https://raw.githubusercontent.com/xingjiu29/XinG9/main/data/plugins.json"


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "egern-module-sync"})
    return urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def loon_to_surge(text, slug):
    meta, args, sections, cur = {}, [], {}, None
    for raw in text.splitlines():
        line = raw.strip()
        m = re.match(r"^#!(\w+)\s*=\s*(.*)$", line)
        if m and cur is None:
            meta[m.group(1).lower()] = m.group(2).strip()
            continue
        m = re.match(r"^\[(.+)\]$", line)
        if m:
            cur = m.group(1).lower()
            sections.setdefault(cur, [])
            continue
        if cur and line and not line.startswith(("#", "//")):
            sections[cur].append(line)
    for line in sections.get("argument", []):
        m = re.match(r"^(\w+)\s*=\s*switch\s*,\s*(\w+)(?:\s*,\s*tag=([^,]+))?(?:\s*,\s*desc=(.+))?$", line)
        if m:
            args.append((m.group(1), m.group(2), (m.group(3) or m.group(1)).strip()))
            continue
        m = re.match(r'^(\w+)\s*=\s*(?:select|input)\s*,\s*"([^"]*)"', line)
        if m:
            tag = re.search(r",tag=([^,]+)", line)
            args.append((m.group(1), m.group(2), (tag.group(1) if tag else m.group(1)).strip()))
    defaults = {k: v for k, v, _ in args}

    def cond_ok(line):
        """DSL 条件 ${key} == 值 与参数默认值不符时整行不生效。"""
        for key, val in re.findall(r'\$\{(\w+)\} == (true|false|"[^"]*")', line):
            if key in defaults and defaults[key] != val.strip('"'):
                return False
        return True
    out = []
    out.append(f"#!name={meta.get('name', slug)}")
    if meta.get("desc"):
        out.append(f"#!desc={meta['desc']}")
    out.append(f"#!author={meta.get('author', '杏九')}")
    if meta.get("homepage"):
        out.append(f"#!homepage={meta['homepage']}")
    if meta.get("icon"):
        out.append(f"#!icon={meta['icon']}")
    if args:
        out.append("#!arguments=" + ",".join(f"{k}:{v}" for k, v, _ in args))
        out.append("#!arguments-desc=" + "\\n".join(f"{k}:{t}" for k, _, t in args))
    url_rewrites, header_rewrites, body_rewrites, scripts, map_locals = [], [], [], [], []
    for line in sections.get("rewrite", []):
        if not cond_ok(line):
            out.append(f"# dropped(开关默认关，条件不成立): {line[:120]}")
            continue
        m = re.match(r"^request if \$\{url\} ~= /(.+?)/[a-z]* then reject_dict\(\d+\)$", line)
        if m:
            url_rewrites.append(f"{m.group(1)} - reject-dict")
            continue
        m = re.search(r"\$\{url\} ~= /(.+?)/(?=[a-z]*\s*(?:&&|then))", line)
        pat = m.group(1) if m else None
        if pat and "response.json.delete(" in line and "[" not in line.split("response.json.delete(", 1)[1]:
            mm = re.search(r'response\.json\.delete\("([^"]+)"\)', line)
            if mm:
                body_rewrites.append(f"http-response-jq {pat} 'del(.{mm.group(1)})'")
                continue
        if pat and "response.json.jq(" in line:
            jq = line.split("response.json.jq(", 1)[1].rstrip()
            jq = jq[:-1] if jq.endswith(")") else jq
            jq = jq.strip().strip("`")
            if jq.startswith('"') and jq.endswith('"'):
                jq = jq[1:-1].replace('\\"', '"')
            body_rewrites.append(f"http-response-jq {pat} '{jq}'")
            continue
        if pat and "response.json.replace(" in line:
            mm = re.search(r'response\.json\.replace\("([^"]+)",\s*"([^"]*)"\)', line)
            if mm:
                body_rewrites.append(f"http-response-jq {pat} '.{mm.group(1)} = {mm.group(2) or chr(34)+chr(34)}'")
                continue
        if pat and "response.body.mock(" in line:
            mm = re.search(r'response\.body\.mock\("(\w+)",\s*`([^`]*)`,\s*(\d+)(?:,\s*\w+)?\)', line) or \
                 re.search(r'response\.body\.mock\("(\w+)",\s*"([^"]*)"(?:,\s*(\d+))?(?:,\s*\w+)?\)', line)
            if mm:
                kind, data, status = mm.group(1), mm.group(2), mm.group(3) or "200"
                if kind == "json":
                    map_locals.append(f'{pat} data-type=text data="{data}" status-code={status} header="Content-Type:application/json"')
                else:
                    map_locals.append(f'{pat} data-type=base64 data="{data}" status-code={status}')
                continue
        if pat and "then reject(" in line and '"' in line.split("then reject(", 1)[1]:
            mm = re.search(r'then reject\((\d+),\s*"(.*)"\)$', line)
            if mm:
                data = mm.group(2).replace('\\"', '"')
                map_locals.append(f'{pat} data-type=text data="{data}" status-code={mm.group(1)} header="Content-Type:application/json"')
                continue
        if pat and re.search(r"then reject_video\(\d+\)$", line):
            url_rewrites.append(f"{pat} - reject-video")
            continue
        if pat and re.search(r"then reject_dict\(\d+\)$", line):
            url_rewrites.append(f"{pat} - reject-dict")
            continue
        if pat and re.search(r"then reject(?:\(\d+\))?$", line):
            url_rewrites.append(f"{pat} - reject")
            continue
        if pat and "response.body.replace(" in line:
            out.append(f"# dropped(body.replace 注入未映射): {pat}")
            continue
        m = re.match(r'^response if \$\{url\} ~= /(.+?)/[a-z]* then response\.json\.delete\(\[(.*)\]\)$', line)
        if m:
            paths = [p.strip().strip('"\'') for p in m.group(2).split(",")]
            jq = "del(" + ", ".join("." + p for p in paths) + ")"
            body_rewrites.append(f"http-response-jq {m.group(1)} '{jq}'")
            continue
        m = re.match(r"^(\S+) response-body-json-jq '(.+)'$", line)
        if m:
            body_rewrites.append(f"http-response-jq {m.group(1)} '{m.group(2)}'")
            continue
        m = re.match(r"^(\S+) response-header-replace (\S+) (.+)$", line)
        if m:
            header_rewrites.append(f"http-response {m.group(1)} header-replace {m.group(2)} {m.group(3)}")
            continue
        m = re.match(r"^(\S+) header-replace (\S+) (.+)$", line)
        if m:
            header_rewrites.append(f"http-request {m.group(1)} header-replace {m.group(2)} {m.group(3)}")
            continue
        m = re.match(r"^(\S+) header-del (.+)$", line)
        if m:
            for h in dict.fromkeys(x.lower() for x in m.group(2).split()):
                header_rewrites.append(f"http-request {m.group(1)} header-del {h}")
            continue
        m = re.match(r"^(\S+) - (reject\S*)$", line) or re.match(r"^(\S+) (reject\S*)$", line)
        if m:
            url_rewrites.append(f"{m.group(1)} - {m.group(2)}")
            continue
        out.append(f"# dropped(未映射 Rewrite): {line}")
    for line in sections.get("script", []):
        if not cond_ok(line):
            out.append(f"# dropped(开关默认关，条件不成立): {line[:120]}")
            continue
        m = re.match(r'^cron "([^"]+)" script-path=(\S+?)(?:,(.*))?$', line)
        if m:
            cron_expr, url, opts = m.group(1), m.group(2), m.group(3) or ""
            tag = re.search(r"tag=([^,]+)", opts)
            parts = ["type=cron", f'cronexp="{cron_expr}"', f"script-path={url}"]
            tm = re.search(r"timeout=(\d+)", opts)
            if tm:
                parts.append(f"timeout={tm.group(1)}")
            argm = re.search(r"argument=\[([^\]]*)\]", opts)
            if argm:
                keys = re.findall(r"\{(\w+)\}", argm.group(1))
                if keys:
                    parts.append('argument="' + "&".join(k + "={{{" + k + "}}}" for k in keys) + '"')
            scripts.append(f"{tag.group(1) if tag else slug} = " + ",".join(parts))
            continue
        m = re.match(r'^cron "([^"]+)" then script\("([^"]+)"\) with (.+)$', line)
        if m:
            cron_expr, url, opts = m.groups()
            tag = re.search(r'tag="([^"]+)"', opts)
            parts = [f'type=cron', f'cronexp="{cron_expr}"', f"script-path={url}"]
            tm = re.search(r"timeout=(\d+)", opts)
            if tm:
                parts.append(f"timeout={tm.group(1)}")
            scripts.append(f"{tag.group(1) if tag else slug} = " + ",".join(parts))
            continue
        m = re.match(r'^(request|response) if .*\$\{url\} ~= /(.+?)/(?=[a-z]*\s*(?:&&|then)).* then script\("([^"]+)"(?:\s*,\s*\{(.+)\})?\) with (.+)$', line)
        if m:
            direction, pat, url, argobj, opts = m.groups()
            keys = re.findall(r"\$\{(\w+)\}", argobj or "")
            parts = [f"type=http-{direction}", f"pattern={pat}"]
            if "requires_body=true" in opts:
                parts.append("requires-body=1")
            if "binary_body_mode=true" in opts:
                parts.append("binary-body-mode=1")
            tm = re.search(r"timeout=(\d+)", opts)
            if tm:
                parts.append(f"timeout={tm.group(1)}")
            parts.append(f"script-path={url}")
            if keys:
                parts.append('argument="' + "&".join(k + "={{{" + k + "}}}" for k in keys) + '"')
            tag = re.search(r'tag="([^"]+)"', opts)
            scripts.append(f"{tag.group(1) if tag else slug} = " + ",".join(parts))
            continue
        m = re.match(r"^(http-request|http-response) (\S+) (.+)$", line)
        if m:
            typ, pat, opts = m.groups()
            kv = {}
            for part in re.split(r",\s*(?=[a-z-]+(?:=|,|$))", opts):
                if "=" in part:
                    k, v = part.split("=", 1)
                    kv[k.strip()] = v.strip()
            parts = [f"type={typ}", f"pattern={pat}"]
            if kv.get("requires-body") == "true":
                parts.append("requires-body=1")
            if kv.get("timeout"):
                parts.append(f"timeout={kv['timeout']}")
            if "script-path" in kv:
                parts.append(f"script-path={kv['script-path']}")
            argm = re.search(r"argument=\[([^\]]*)\]", opts)
            if argm:
                keys = re.findall(r"\{(\w+)\}", argm.group(1))
                if keys:
                    parts.append('argument="' + "&".join(k + "={{{" + k + "}}}" for k in keys) + '"')
            scripts.append(f"{kv.get('tag', slug)} = " + ",".join(parts))
            continue
        out.append(f"# dropped(未映射 Script): {line}")
    if sections.get("rule"):
        out += ["", "[Rule]"] + sections["rule"]
    if url_rewrites:
        out += ["", "[URL Rewrite]"] + url_rewrites
    if header_rewrites:
        out += ["", "[Header Rewrite]"] + header_rewrites
    if body_rewrites:
        out += ["", "[Body Rewrite]"] + body_rewrites
    if map_locals:
        out += ["", "[Map Local]"] + map_locals
    if scripts:
        out += ["", "[Script]"] + scripts
    mitm = sections.get("mitm") or sections.get("mitm".lower()) or []
    if mitm:
        out += ["", "[MITM]"] + [re.sub(r"^hostname\s*=", "hostname = %APPEND%", l) for l in mitm]
    return "\n".join(out) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    out = Path(args.out)
    catalog = json.loads(fetch(CATALOG))
    for d in out.iterdir():
        if d.is_dir() and d.name != "_tools":
            shutil.rmtree(d)
    manifest = []
    for it in catalog["plugins"]:
        slug = slugify(it["id"])
        d = out / slug
        d.mkdir(parents=True, exist_ok=True)
        if it["urls"].get("surge"):
            module = fetch(it["urls"]["surge"])
            source = f"Surge 版镜像 {it['urls']['surge']}"
        else:
            module = loon_to_surge(fetch(it["urls"]["loon"]), slug)
            source = f"Loon 版转换 {it['urls']['loon']}"
        # 脚本镜像 + script-path 改指本仓库
        scripts = sorted(set(re.findall(r"script-path=(https?://[^\s,]+)", module)))
        for url in scripts:
            fname = url.split("/")[-1].split("?")[0]
            try:
                (d / fname).write_text(fetch(url), encoding="utf-8")
                module = module.replace(url, f"{RAW}/{slug}/{fname}")
            except Exception as e:
                print(f"WARN 脚本下载失败 {slug} {url}: {e}", file=sys.stderr)
        header = (f"# 由 xing9/_tools/sync.py 同步生成，勿手改。来源: {source}\n"
                  f"# 原作者 {it['author']}，目录 https://xingjiu29.github.io/XinG9/\n")
        (d / f"{slug}.sgmodule").write_text(header + module, encoding="utf-8")
        manifest.append({"slug": slug, "name": it["name"], "author": it["author"],
                         "desc": it["desc"], "updatedAt": it["updatedAt"],
                         "source": source, "scripts": [s.split("/")[-1].split("?")[0] for s in scripts],
                         "module_url": f"{RAW}/{slug}/{slug}.sgmodule"})
        print(f"  {slug}: {it['name']} ({'surge' if it['urls'].get('surge') else 'loon→surge'})")
    state = {"catalog": CATALOG, "generatedAt": catalog.get("generatedAt"),
             "count": len(manifest), "plugins": manifest}
    (out / "_tools" / "state.json").write_text(
        json.dumps(state, ensure_ascii=False, indent=1), encoding="utf-8")
    lines = ["# 杏九 XinG9 → Egern 模块（Surge 格式）", "",
             "由 [xingjiu29/XinG9](https://xingjiu29.github.io/XinG9/) 目录自动同步，原作者杏九。"
             "Egern 直接兼容 Surge `.sgmodule`；有 Surge 版的镜像保存，只有 Loon 版的机械转换为 sgmodule。"
             "每周同步，勿手改生成文件（改 `_tools/sync.py`）。", "",
             "安装：Egern → 模块 → 添加，粘贴下表链接。", "",
             "| 模块 | 来源 | 链接 |", "|---|---|---|"]
    for m in manifest:
        lines.append(f"| {m['name']} | {'Surge 镜像' if '镜像' in m['source'] else 'Loon 转换'} | `{m['module_url']}` |")
    (out / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"plugins={len(manifest)} catalog_generated={catalog.get('generatedAt')}")


if __name__ == "__main__":
    main()
