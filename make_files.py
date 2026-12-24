# 列出離線要存的檔案（改過檔名或語音後要重跑）
import json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
files = sorted(f for f in os.listdir(".") if f.endswith((".js", ".css", ".html", ".png", ".json")) and f not in ("sw.js", "files.json"))
files += sorted("voice/" + f for f in os.listdir("voice"))
json.dump(["./"] + files, open("files.json", "w"), indent=0)
print(len(files), "files")
