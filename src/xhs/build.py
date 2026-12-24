"""把同一套源码打成小红书「小工具」能上传的 zip。网页版仍用 src/build.py，这里只读不改那些源码。

    python3 src/xhs/build.py

需要 ffmpeg（压声音）和 esbuild（把新语法换成旧手机认识的写法）。esbuild 先找环境变量 ESBUILD，再找命令行，最后用 npx 临时取一份。
规则见 https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/h5-zip ，改得很勤，上传前再看一眼。
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import base64
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile

HERE = Path(__file__).resolve().parent
SRC = HERE.parent
OUT = SRC.parent / "dist"
SITE = OUT / "xhs"
ZIP = OUT / "别拉上来-小红书小工具.zip"

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("web", SRC / "build.py")
web = importlib.util.module_from_spec(spec)
spec.loader.exec_module(web)

# 长的单独放，用到才读；短的合在一个 fx.js 里。数字是压缩后的码率
LONG = {"waves.mp3": "80k", "night.mp3": "", "far.mp3": "", "dawn.mp3": "64k", "air.mp3": ""}
SHORT = {**{f"{k}16_{i}.mp3": "128k" for k in ("reveal", "strike") for i in range(8)}}
# 平台不让用的东西，换成外壳里的替身
SWAP = {"localStorage": "Host.store", "navigator.vibrate": "Host.vibrate", "location.reload": "Host.lost",
        "document.documentElement.requestFullscreen": "undefined"}
# 平台没有剪贴板，也不让网页自己全屏：对应的按钮和代码拿掉。源码改了、这里对不上，会直接停下来提醒
DROP = [
    ("book.js", r"btn\('抄下来',b=>copy\(kind,N,b\)\);", ""),
    ("book.js", r"\n async function copy\(kind,N,b\)\{[^\n]*", ""),
    ("book.js", r"else\{const d=document;try\{\(d\.fullscreenElement[^\n]*?catch\{\}\}Save\.put\(\)", "Save.put()"),
    ("book.js", r",full:\(\)=>\['全屏',document\.fullscreenElement\?'开':'关'\]", ""),
    ("book.js", r"\n document\.addEventListener\('fullscreenchange',paint\);", ""),
    ("three.js", r"(?<![\w.])fetch\(", "Host.gone("),
    ("three.js", r"new Request\(", "new Object("),
    ("three.js", r"\"undefined\"==typeof fetch|typeof fetch", "typeof Host"),
]
LIMIT = {"zip": 10 * 2**20, "unzipped": 30 * 2**20, "files": 2000}
KINDS = {".html", ".js", ".webp", ".png"}
BANNED = r"\bfetch\(|XMLHttpRequest|\beval\(|new Function|WebAssembly|localStorage|sessionStorage|indexedDB|navigator\.clipboard|execCommand|requestFullscreen|window\.open|\bimport\("


def tool(name):
    found = os.environ.get(name.upper()) or shutil.which(name)
    if found:
        return [found]
    if name == "esbuild" and shutil.which("npx"):
        return ["npx", "--yes", "esbuild@0.20.2"]
    sys.exit(f"没有找到 {name}，装好以后再来。")


def squeeze(code, kind, swap=False):
    """换成 ES2017 / Chrome 61 认识的写法，顺手压小。"""
    cmd = [*tool("esbuild"), f"--loader={kind}", "--target=es2017,chrome61", "--minify", "--charset=utf8", "--log-level=error",
           "--legal-comments=inline", "--supported:template-literal=true"]
    if swap:
        cmd += [f"--define:{a}={b}" for a, b in SWAP.items()]
    return subprocess.run(cmd, input=code, text=True, encoding="utf-8", capture_output=True, check=True).stdout.strip()


def source(name):
    code = web.find(name).read_text(encoding="utf-8").strip()
    for file, old, new in DROP:
        if file == name:
            code, n = re.subn(old, lambda _: new, code)
            if not n:
                sys.exit(f"{name} 改过了，小工具版的这条替换对不上：{old}")
    return code


def sound(name):
    rate = {**LONG, **SHORT}.get(name, "")
    raw = web.find(name).read_bytes()
    if rate:
        # 走管道会丢掉文件头里的时长，循环的声音接缝会变大，所以落一次盘
        tmp = OUT / f"_{name}"
        subprocess.run([*tool("ffmpeg"), "-v", "error", "-y", "-i", str(web.find(name)), "-map", "0:a", "-c:a", "libmp3lame", "-b:a", rate, str(tmp)], check=True)
        small = tmp.read_bytes()
        tmp.unlink()
        raw = min(raw, small, key=len)
    return f"Host.put({json.dumps(name)},'{base64.b64encode(raw).decode()}');"


def build():
    shutil.rmtree(SITE, ignore_errors=True)
    for d in ("art", "snd"):
        (SITE / d).mkdir(parents=True)
    page = (SRC / "page.html").read_text(encoding="utf-8")
    names = [n for n in web.TOKEN.findall(page) if n.endswith(".js")]
    if names[0] != "three.js" or "main.js" not in names:
        sys.exit("src/page.html 里脚本的顺序变了，先看一下 src/xhs/build.py。")

    # 脚本：three 一份，模型数据一份，其余合成一份，在同一个作用域里
    data = [n for n in ("people.js", "wright.js") if n in names]
    game = [n for n in names[1:] if n not in data]
    head = "'use strict';const asset=Host.asset,bytes=Host.bytes;\n"
    jobs = {"three.js": source("three.js"), "models.js": "\n".join(source(n) for n in data), "game.js": head + "\n".join(source(n) for n in game)}
    snd = {n: n.split(".")[0] for n in LONG}
    host = f"window.PARTS={json.dumps(list(jobs))};window.SND={json.dumps(snd)};\n" + (HERE / "host.js").read_text(encoding="utf-8")
    old = f"const OLDCSS={json.dumps((HERE / 'old.css').read_text(encoding='utf-8'))};\n" + (HERE / "old.js").read_text(encoding="utf-8")
    with ThreadPoolExecutor() as pool:
        code = {n: pool.submit(squeeze, c, "js", True) for n, c in jobs.items()}
        code["host.js"], code["old.js"] = pool.submit(squeeze, host, "js"), pool.submit(squeeze, old, "js")
        css = pool.submit(squeeze, (SRC / "style.css").read_text(encoding="utf-8") + (HERE / "host.css").read_text(encoding="utf-8"), "css")
        put = {n: pool.submit(sound, n) for n in web.SOUNDS}
        for n, job in code.items():
            (SITE / n).write_text(job.result() + "\n", encoding="utf-8")
        for n, stem in snd.items():
            (SITE / "snd" / f"{stem}.js").write_text(put[n].result(), encoding="utf-8")
        (SITE / "snd" / "fx.js").write_text("\n".join(put[n].result() for n in web.SOUNDS if n not in snd), encoding="utf-8")
        css = css.result()
    for p in (SRC / "assets").iterdir():
        if p.suffix in {".webp", ".png"}:
            shutil.copyfile(p, SITE / "art" / p.name)

    # 页面：样式留在页里，脚本全部外置。脚本来之前，先有片名和一句话
    page = re.sub(r"<script>.*</script>", '<script src="./host.js"></script>', page, flags=re.S)
    page = re.sub(r"<style>.*?</style>", lambda _: f'<style id="css">{css}</style>', page, count=1, flags=re.S)
    page = page.replace("@@license@@", web.find("license").read_text(encoding="utf-8").strip())
    page = page.replace('<body data-mode="boot">', '<body data-mode="boot" class="touch">')
    page = page.replace('<div id="boot"><span>', '<div id="boot"><div style="display:grid;justify-items:center;grid-gap:1.6em"><b style="font-size:2.2em;color:var(--paper);letter-spacing:.3em">别拉上来</b><span>').replace("</span></div>\n\n<!--", "</span></div></div>\n\n<!--")
    (SITE / "index.html").write_text(page, encoding="utf-8")


def check():
    files = sorted(p for p in SITE.rglob("*") if p.is_file())
    page = (SITE / "index.html").read_text(encoding="utf-8")
    bad = [f"不支持的文件类型：{p.name}" for p in files if p.suffix not in KINDS]
    if "@@" in page or re.search(r"<script(?![^>]*src=)|\son\w+=|javascript:|<base|<iframe", page):
        bad.append("页面里还有没换掉的占位、内联脚本或行内事件")
    for p in files:
        if p.suffix == ".js" and p.parent.name != "snd":
            hit = sorted(set(re.findall(BANNED, p.read_text(encoding="utf-8"))))
            if hit:
                bad.append(f"{p.name} 里还有平台禁用的写法：{'、'.join(hit)}")
    ZIP.unlink(missing_ok=True)
    with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in files:
            info = zipfile.ZipInfo(p.relative_to(SITE).as_posix(), (2026, 1, 1, 0, 0, 0))
            info.external_attr = 0o644 << 16
            z.writestr(info, p.read_bytes(), zipfile.ZIP_DEFLATED, 9)
    size, full = ZIP.stat().st_size, sum(p.stat().st_size for p in files)
    if size > LIMIT["zip"] or full > LIMIT["unzipped"] or len(files) > LIMIT["files"]:
        bad.append("超过平台上限")
    print(f"{ZIP.relative_to(SRC.parent)}：{size / 2**20:.2f} MiB（上限 10），解压 {full / 2**20:.1f} MiB（上限 30），{len(files)} 个文件")
    for b in bad:
        print("不能上传：" + b)
    return not bad


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    build()
    sys.exit(0 if check() else 1)
