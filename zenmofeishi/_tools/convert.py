#!/usr/bin/env python3
"""ZenmoFeiShi/Qx → Egern 模块批量转换器。

用法:
  python3 convert.py --upstream /path/to/Qx-clone --out /path/to/egern-module/zenmofeishi

规则:
  - snippet 的 reject/jsonjq/host/ip 规则机械映射为 Egern 声明式段
  - script-* 规则映射为 scriptings，脚本套 _tools/adapter.js 适配层后复制
  - js 头部 [rewrite_local]/[task_local]/[MITM] 同样解析（无 snippet 的项目）
  - 输出 <slug>/<slug>.yaml + 脚本文件，及 _tools/state.json（上游 commit 与清单）
每周同步: 拉上游最新 → 重跑本脚本 → git diff 检查 → 推送。手改会被覆盖，
需要修正转换结果时改本脚本，不要改生成文件。
"""
import argparse, json, re, shutil, subprocess, sys, urllib.request
from pathlib import Path

RAW = "https://raw.githubusercontent.com/littker/egern-module/main/zenmofeishi"
REJECT = {"reject", "reject-dict", "reject-array", "reject-200", "reject-img", "reject-video"}
SCRIPT_ACTIONS = {
    "script-response-body": ("http_response", True),
    "script-response-header": ("http_response", False),
    "script-request-header": ("http_request", False),
    "script-request-body": ("http_request", True),
    "script-echo-response": ("http_request", False),
}


def slugify(name: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s or "module"


def q(s) -> str:
    return json.dumps(str(s), ensure_ascii=False)


def clean_regex(pat: str) -> str:
    # PCRE → ICU 清洗（见 egern_module_authoring 技能）
    pat = pat.replace("(?>", "(?:").replace("(?|", "(?:")
    if pat.startswith("http") and not pat.startswith("^"):
        pat = "^" + pat
    pat = re.sub(r"([+*?])\+(?=[)\]|$])", r"\1", pat)
    return pat


class Project:
    def __init__(self, slug):
        self.slug = slug
        self.name = slug
        self.author = "ZenmoFeiShi"
        self.desc = ""
        self.icon = ""
        self.sources = []          # 上游相对路径
        self.rules = []            # (kind, match)
        self.url_rewrites = []     # (match, location, status|None)
        self.jq = []               # (match, filter)
        self.header_rewrites = []  # (match, name, value)
        self.scriptings = []       # dict(type, match, js, body_required)
        self.crons = []            # dict(cron, js, tag)
        self.hostnames = []
        self.scripts = set()       # 上游 js 文件名
        self.dropped = []

    def add_hostname(self, h):
        h = h.strip().strip(",")
        if h and h not in self.hostnames:
            self.hostnames.append(h)


def parse_rule_line(proj: Project, line: str, upstream: Path):
    line = line.strip()
    if not line or line.startswith(("#", "//")):
        return
    m = re.match(r"^(host|host-suffix|host-wildcard|ip-cidr|ip6-cidr),\s*([^,]+),\s*(\S+)", line)
    if m:
        kind, match, action = m.groups()
        if action != "reject":
            proj.dropped.append(f"{line}（非 reject 动作）")
            return
        kind = {"host": "domain", "host-suffix": "domain_suffix",
                "host-wildcard": "domain_wildcard", "ip-cidr": "ip_cidr",
                "ip6-cidr": "ip_cidr6"}[kind]
        proj.rules.append((kind, match.strip()))
        return
    m = re.match(r"^hostname\s*=\s*(.+)$", line)
    if m:
        for h in m.group(1).split(","):
            proj.add_hostname(h)
        return
    if " url-and-header " in line:
        pat, rest = line.split(" url-and-header ", 1)
        js = js_from_url(rest)
        if js:
            proj.scriptings.append({"type": "http_response", "match": clean_regex(pat.strip()),
                                    "js": js, "body_required": True, "echo": False,
                                    "external_url": ""})
            proj.scripts.add(js)
            proj.dropped.append("url-and-header 的请求头条件未映射，仅按 URL 匹配: " + pat.strip())
            return
    m = re.match(r"^(\S+)\s+url\s+([a-z0-9-]+)(?:\s+(.*))?$", line)
    if not m:
        proj.dropped.append(line)
        return
    pat, action, rest = m.group(1), m.group(2), (m.group(3) or "").strip()
    pat = clean_regex(pat)
    if action in REJECT:
        proj.url_rewrites.append((pat, f"http://{action}/", None))
    elif action == "jsonjq-response-body":
        proj.jq.append((pat, rest[1:-1] if len(rest) > 1 and rest[0] == rest[-1] == "'" else rest))
    elif action in SCRIPT_ACTIONS:
        js = js_from_url(rest)
        if not js:
            proj.dropped.append(line)
            return
        typ, body_req = SCRIPT_ACTIONS[action]
        proj.scriptings.append({"type": typ, "match": pat, "js": js,
                                "body_required": True, "echo": action == "script-echo-response",
                                "external_url": rest if not (upstream / js).exists() else ""})
        proj.scripts.add(js)
    elif action == "302":
        proj.url_rewrites.append((pat, rest, 302))
    elif action == "request-header":
        # QX: pattern url request-header <find> request-header <replace>
        mm = re.match(r"^(.*)\s+request-header\s+(.*)$", rest)
        if mm and "Accept-Encoding" in rest:
            proj.header_rewrites.append((pat, "Accept-Encoding", "identity"))
        else:
            proj.dropped.append(line + "（request-header 形式未映射）")
    else:
        proj.dropped.append(line + f"（未知动作 {action}）")


def js_from_url(url: str):
    m = re.search(r"/([^/\s?#]+\.js)(?:\?[^#\s]*)?(?:#\S*)?$", url.strip())
    return m.group(1) if m else None


def parse_snippet(proj: Project, path: Path, upstream: Path):
    proj.sources.append(str(path.relative_to(upstream)))
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = line.strip()
        m = re.match(r"^#!(\w+)\s*=\s*(.+)$", line)
        if m:
            k, v = m.group(1).lower(), m.group(2).strip()
            if k == "name":
                proj.name = v
            elif k == "author":
                proj.author = v
            elif k in ("desc", "description"):
                proj.desc = v
            elif k == "icon":
                proj.icon = v
            continue
        parse_rule_line(proj, line, upstream)


def parse_js_header(proj: Project, path: Path, upstream: Path):
    text = path.read_text(encoding="utf-8", errors="replace")
    mhead = re.search(r"/\*(.*?)\*/", text, re.S)
    head = mhead.group(1) if mhead and mhead.start() < 500 else text[:2000]
    if str(path.relative_to(upstream)) not in proj.sources:
        proj.sources.append(str(path.relative_to(upstream)))
    m = re.search(r"@Name[：:]\s*(.+)", head) or re.search(r"#!name\s*=\s*(.+)", head)
    if m and proj.name == proj.slug:
        proj.name = m.group(1).strip()
    m = re.search(r"#!author\s*=\s*(.+)", head)
    if m:
        proj.author = m.group(1).strip()
    section = None
    for line in head.splitlines():
        line = line.strip().strip("*").strip()
        if line.startswith("[rewrite_local]"):
            section = "rewrite"; continue
        if line.startswith("[task_local]"):
            section = "task"; continue
        if line.lower().startswith("[mitm]"):
            section = "mitm"; continue
        if line.startswith("[") and line.endswith("]"):
            section = None; continue
        if section == "rewrite" and " url " in line:
            parse_rule_line(proj, line, upstream)
        elif section == "task":
            m = re.match(r"^([\d\*][\d\*,/\- ]*?)\s+(https?://\S+?)(?:,\s*(.*))?$", line)
            if m:
                cron, url, opts = m.group(1).strip(), m.group(2), m.group(3) or ""
                js = js_from_url(url)
                tag = re.search(r"tag=([^,]+)", opts)
                if js:
                    proj.crons.append({"cron": cron, "js": js,
                                       "tag": tag.group(1).strip() if tag else proj.name})
                    proj.scripts.add(js)
        elif section == "mitm":
            parse_rule_line(proj, line, upstream)


def emit_yaml(proj: Project, upstream: Path, commit: str) -> str:
    L = []
    L.append(f"name: {q(proj.name)}")
    desc = proj.desc or f"{proj.name}（由 ZenmoFeiShi/Qx 转换）"
    if proj.crons:
        desc += "；首次使用先打开对应 App/小程序抓取登录态，之后按定时任务自动运行"
    L.append(f"description: {q(desc)}")
    L.append(f"author: {q(proj.author)}")
    L.append("homepage: https://github.com/ZenmoFeiShi/Qx")
    if proj.icon:
        L.append(f"icon: {q(proj.icon)}")
    L.append(f"# converted from ZenmoFeiShi/Qx@{commit[:7]}: {', '.join(proj.sources)}")
    L.append("# 由 zenmofeishi/_tools/convert.py 自动生成，勿手改；每周同步上游")
    for d in proj.dropped:
        L.append(f"# dropped: {d}")
    if proj.rules:
        L.append("")
        L.append("rules:")
        for kind, match in proj.rules:
            L.append(f"  - {kind}:")
            L.append(f"      match: {q(match)}")
            L.append("      policy: REJECT")
    if proj.url_rewrites:
        L.append("")
        L.append("url_rewrites:")
        for pat, loc, status in proj.url_rewrites:
            L.append(f"  - match: {q(pat)}")
            L.append(f"    location: {q(loc)}")
            if status:
                L.append(f"    status_code: {status}")
    if proj.header_rewrites:
        L.append("")
        L.append("header_rewrites:")
        for pat, name, value in proj.header_rewrites:
            L.append("  - replace:")
            L.append(f"      match: {q(pat)}")
            L.append(f"      name: {q(name)}")
            L.append(f"      value: {q(value)}")
            L.append("      type: request")
    if proj.jq:
        L.append("")
        L.append("body_rewrites:")
        for pat, filt in proj.jq:
            L.append("  - response_jq:")
            L.append(f"      match: {q(pat)}")
            L.append(f"      filter: {q(filt)}")
    scriptings = []
    seen = set()
    for s in proj.scriptings:
        key = (s["type"], s["match"].replace("\\/", "/"), s["js"])
        if key in seen:
            continue
        seen.add(key)
        scriptings.append(s)
    if scriptings or proj.crons:
        L.append("")
        L.append("scriptings:")
        for i, s in enumerate(scriptings, 1):
            js_text = (upstream / s["js"]).read_text(encoding="utf-8", errors="replace") \
                if (upstream / s["js"]).exists() else ""
            L.append(f"  - {s['type']}:")
            L.append(f"      name: {q(proj.name + ' ' + Path(s['js']).stem)}")
            L.append(f"      match: {q(s['match'])}")
            L.append(f"      script_url: {RAW}/{proj.slug}/{s['js']}")
            L.append("      body_required: true")
            if "bodyBytes" in js_text:
                L.append("      binary_body: true")
            L.append("      max_size: 0")
            L.append("      timeout: 30")
        for c in proj.crons:
            L.append("  - schedule:")
            L.append(f"      name: {q(c['tag'])}")
            L.append(f"      cron: {q(c['cron'])}")
            L.append(f"      script_url: {RAW}/{proj.slug}/{c['js']}")
            L.append("      timeout: 300")
            L.append("  - generic:")
            L.append(f"      name: {q(c['tag'] + '-手动执行')}")
            L.append(f"      script_url: {RAW}/{proj.slug}/{c['js']}")
            L.append("      timeout: 300")
    if proj.hostnames:
        L.append("")
        L.append("mitm:")
        L.append("  hostnames:")
        for h in proj.hostnames:
            L.append(f"    - {q(h)}")
    return "\n".join(L) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--upstream", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    upstream, out = Path(args.upstream), Path(args.out)
    adapter = (out / "_tools" / "adapter.js").read_text(encoding="utf-8")
    commit = subprocess.run(["git", "-C", str(upstream), "rev-parse", "HEAD"],
                            capture_output=True, text=True).stdout.strip() or "unknown"

    projects = {}
    # 1) snippets 建项目
    snippet_files = sorted(upstream.glob("*.snippet")) + sorted((upstream / "docs/qx").glob("*.snippet"))
    for sf in snippet_files:
        slug = slugify(sf.stem)
        proj = projects.setdefault(slug, Project(slug))
        parse_snippet(proj, sf, upstream)
    # 2) js 头部：合并进引用它的项目；无 snippet 引用的自成项目
    js_files = sorted(upstream.glob("*.js"))
    referenced = {}
    for proj in projects.values():
        for js in proj.scripts:
            referenced.setdefault(js, proj)
    for jf in js_files:
        head = jf.read_text(encoding="utf-8", errors="replace")[:6000]
        has_header = "[rewrite_local]" in head or "[task_local]" in head
        if jf.name in referenced:
            if has_header:
                parse_js_header(referenced[jf.name], jf, upstream)
        elif has_header:
            slug = slugify(jf.stem)
            proj = projects.setdefault(slug, Project(slug))
            parse_js_header(proj, jf, upstream)
            proj.scripts.add(jf.name)
        else:
            print(f"WARN 未被引用且无头部: {jf.name}", file=sys.stderr)

    # 3) 输出（先清旧生成目录，保留 _tools）
    for d in out.iterdir():
        if d.is_dir() and d.name != "_tools":
            shutil.rmtree(d)
    NAME_OVERRIDES = {"wxpuredominion": "微信小程序净化合集", "xterm256": "xTerm256 解锁"}
    for slug, nm in NAME_OVERRIDES.items():
        if slug in projects and projects[slug].name == slug:
            projects[slug].name = nm
    manifest = []
    for slug in sorted(projects):
        proj = projects[slug]
        d = out / slug
        d.mkdir(parents=True, exist_ok=True)
        (d / f"{slug}.yaml").write_text(emit_yaml(proj, upstream, commit), encoding="utf-8")
        ext_urls = {s["js"]: s.get("external_url", "") for s in proj.scriptings}
        for js in sorted(proj.scripts):
            src = upstream / js
            if src.exists():
                original = src.read_text(encoding="utf-8", errors="replace")
            elif ext_urls.get(js):
                try:
                    original = urllib.request.urlopen(ext_urls[js], timeout=30).read().decode("utf-8", "replace")
                    print(f"external {slug}: {js} <- {ext_urls[js]}")
                except Exception as e:
                    print(f"WARN 外部脚本下载失败 {slug}: {js} {e}", file=sys.stderr)
                    continue
            else:
                print(f"WARN 脚本缺失 {slug}: {js}", file=sys.stderr)
                continue
            probe = sorted(set(re.findall(
                r"""["']([A-Za-z][A-Za-z0-9]*(?:-[A-Za-z0-9]+)+)["']""", original)))
            wrapped = adapter.replace("/*__PROBE_HEADERS__*/[]", json.dumps(probe))
            wrapped = wrapped.replace("/*__ORIGINAL_SCRIPT__*/", original)
            header = (f"// {proj.name} — 由 ZenmoFeiShi/Qx 的 {js} 转换（原作者 {proj.author}）\n"
                      f"// 上游: https://github.com/ZenmoFeiShi/Qx/blob/main/{js}\n")
            (d / js).write_text(header + wrapped, encoding="utf-8")
        manifest.append({
            "slug": slug, "name": proj.name, "sources": proj.sources,
            "scripts": sorted(proj.scripts), "crons": [c["cron"] for c in proj.crons],
            "rules": len(proj.rules) + len(proj.url_rewrites) + len(proj.jq),
            "scriptings": len(proj.scriptings), "dropped": proj.dropped,
            "module_url": f"{RAW}/{slug}/{slug}.yaml",
        })
    state = {"upstream": "https://github.com/ZenmoFeiShi/Qx", "commit": commit,
             "projects": manifest}
    (out / "_tools" / "state.json").write_text(
        json.dumps(state, ensure_ascii=False, indent=1), encoding="utf-8")
    # 索引 README
    lines = ["# ZenmoFeiShi/Qx → Egern 模块",
             "",
             f"由 [ZenmoFeiShi/Qx](https://github.com/ZenmoFeiShi/Qx)@{commit[:7]} 自动转换，"
             "原作者 ZenmoFeiShi。每周同步上游并重新生成，勿手改生成文件（改 `_tools/convert.py`）。",
             "",
             "安装：Egern → 模块 → 添加，粘贴下表模块链接；签到类首次先打开对应 App/小程序抓取登录态。",
             "",
             "| 模块 | 类型 | 链接 |", "|---|---|---|"]
    for m in manifest:
        kind = "签到" if m["crons"] else "重写"
        lines.append(f"| {m['name']} | {kind} | `{m['module_url']}` |")
    (out / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"projects={len(manifest)} commit={commit[:7]}")
    for m in manifest:
        print(f"  {m['slug']}: {m['name']} rules={m['rules']} scriptings={m['scriptings']} "
              f"crons={len(m['crons'])} dropped={len(m['dropped'])}")


if __name__ == "__main__":
    main()
