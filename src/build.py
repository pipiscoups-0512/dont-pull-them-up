"""把 src/ 里的源码、版画和声音压成一个可以直接打开的 index.html。只用 Python 3 标准库。"""
from pathlib import Path
import base64
import json
import re

ROOT = Path(__file__).resolve().parent
TOKEN = re.compile(r"@@([.\w]+)@@")
PLACES = [ROOT / "assets", ROOT, ROOT / "sets"]
# 夜里会用到的画和声音，名字与代码里 asset() / bytes() 的参数一致
SOUNDS = ["waves.mp3", "air.mp3", "night.mp3", "far.mp3", "dawn.mp3", "cut1.mp3", "cut2.mp3", "cut3.mp3", "cry4.mp3", "cry9.mp3", "gong1.mp3", "gong2.mp3", "gong3.mp3"]
SOUNDS += [f"{kind}16_{i}.mp3" for kind in ("reveal", "strike") for i in range(8)]


def find(name):
    return next(path / name for path in PLACES if (path / name).is_file())


def assets():
    names = sorted(p.name for p in (ROOT / "assets").iterdir() if p.suffix in {".webp", ".png"})
    return json.dumps({n: base64.b64encode(find(n).read_bytes()).decode("ascii") for n in names + SOUNDS}, separators=(",", ":"))


def embed(match):
    name = match.group(1)
    return assets() if name == "assets" else find(name).read_text(encoding="utf-8").strip()


if __name__ == "__main__":
    page = TOKEN.sub(embed, (ROOT / "page.html").read_text(encoding="utf-8"))
    target = ROOT.parent / "index.html"
    target.write_text(page, encoding="utf-8")
    print(f"已生成 {target.name}，{target.stat().st_size / 1024**2:.1f} MiB")
