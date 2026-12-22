"""从项目源码生成可直接打开的单文件游戏。只用 Python 3 标准库。"""
from pathlib import Path
import base64
import re

ROOT = Path(__file__).resolve().parent
TOKEN = re.compile(r"@@([.\w]+)@@")
BINARY = {".ttf", ".jpg", ".webp", ".mp3"}


def embed(match):
    name = match.group(1)
    path = ROOT / name
    if not path.is_file():
        path = ROOT / "sets" / name
    if path.suffix in BINARY:
        return base64.b64encode(path.read_bytes()).decode("ascii")
    return TOKEN.sub(embed, path.read_text(encoding="utf-8"))


if __name__ == "__main__":
    page = TOKEN.sub(embed, (ROOT / "page.html").read_text(encoding="utf-8"))
    target = ROOT.parent / "index.html"
    target.write_bytes(page.encode("utf-8"))
    print(f"已生成 {target.name} · {target.stat().st_size / 1024**2:.1f} MiB")
