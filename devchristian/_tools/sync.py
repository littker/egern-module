#!/usr/bin/env python3
"""devchristian1337/loon-plugins → Egern 可用 sgmodule 同步。

上游是单个仓库：根目录 *.plugin（Loon）+ *.js。Egern 直接兼容 Surge
.sgmodule，所以每个 plugin 机械转换为 sgmodule（复用 xing9/_tools/sync.py
的 loon_to_surge），引用脚本一并镜像、script-path 改指本仓库。
用法: python3 sync.py --upstream /path/to/Loon-Plugins-clone --out /path/to/egern-module/devchristian
姚先生要求不做每周同步，一次性转换；需要更新时手动重跑。生成文件勿手改。
"""
import argparse, importlib.util, json, re, shutil, subprocess, sys, urllib.request
from pathlib import Path

RAW = "https://raw.githubusercontent.com/littker/egern-module/main/devchristian"


def load_converter(out: Path):
    path = out.parent / "xing9" / "_tools" / "sync.py"
    spec = importlib.util.spec_from_file_location("xing9_sync", path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.loon_to_surge, mod.slugify


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "egern-module-sync"})
    return urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--upstream", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    upstream, out = Path(args.upstream), Path(args.out)
    loon_to_surge, slugify = load_converter(out)
    commit = subprocess.run(["git", "-C", str(upstream), "rev-parse", "HEAD"],
                            capture_output=True, text=True).stdout.strip() or "unknown"
    for d in out.iterdir():
        if d.is_dir() and d.name != "_tools":
            shutil.rmtree(d)
    manifest = []
    for pf in sorted(upstream.glob("Plugins/*.lpx")):
        slug = slugify(pf.stem)
        d = out / slug
        d.mkdir(parents=True, exist_ok=True)
        text = pf.read_text(encoding="utf-8", errors="replace")
        name_m = re.search(r"^#!name\s*=\s*(.+)$", text, re.M)
        author_m = re.search(r"^#!author\s*=\s*(.+)$", text, re.M)
        module = loon_to_surge(text, slug)
        scripts = sorted(set(re.findall(r"script-path=(https?://[^\s,]+)", module)))
        mirrored = []
        for url in scripts:
            fname = url.split("/")[-1].split("?")[0]
            local = next(upstream.glob(f"Scripts/*/{fname}"), upstream / fname)
            try:
                content = local.read_text(encoding="utf-8", errors="replace") \
                    if local.exists() else fetch(url)
                (d / fname).write_text(content, encoding="utf-8")
                module = module.replace(url, f"{RAW}/{slug}/{fname}")
                mirrored.append(fname)
            except Exception as e:
                print(f"WARN 脚本获取失败 {slug} {url}: {e}", file=sys.stderr)
        header = (f"# 由 devchristian/_tools/sync.py 同步生成，勿手改。来源: Loon 版转换 "
                  f"https://github.com/devchristian1337/loon-plugins/blob/main/Plugins/{pf.name}\n"
                  f"# 原作者 {author_m.group(1).strip() if author_m else 'xiang-0925'}，"
                  f"目录 https://github.com/devchristian1337/loon-plugins/\n")
        (d / f"{slug}.sgmodule").write_text(header + module, encoding="utf-8")
        manifest.append({"slug": slug,
                         "name": name_m.group(1).strip() if name_m else slug,
                         "source_file": pf.name, "scripts": mirrored,
                         "module_url": f"{RAW}/{slug}/{slug}.sgmodule"})
        print(f"  {slug}: {manifest[-1]['name']}")
    state = {"upstream": "https://github.com/devchristian1337/loon-plugins",
             "commit": commit, "count": len(manifest), "plugins": manifest}
    (out / "_tools" / "state.json").write_text(
        json.dumps(state, ensure_ascii=False, indent=1), encoding="utf-8")
    lines = ["# devchristian1337 loon-plugins → Egern 模块（Surge 格式）", "",
             f"由 [devchristian1337/loon-plugins](https://github.com/devchristian1337/loon-plugins/)@{commit[:7]} "
             "自动同步转换。Egern 直接兼容 Surge `.sgmodule`；上游为 Loon plugin，机械转换为 sgmodule，"
             "脚本一并镜像。每周同步，勿手改生成文件（改 `_tools/sync.py`）。", "",
             "安装：Egern → 模块 → 添加，粘贴下表链接。签到类首次先打开对应 App 抓取登录态。", "",
             "| 模块 | 链接 |", "|---|---|"]
    for m in manifest:
        lines.append(f"| {m['name']} | `{m['module_url']}` |")
    (out / "README.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"plugins={len(manifest)} commit={commit[:7]}")


if __name__ == "__main__":
    main()
