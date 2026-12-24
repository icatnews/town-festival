# 畫「小鎮慶典」的圖示：笑臉大麵包屋頂的小店
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
S = 1024
img = Image.new("RGBA", (S, S))
d = ImageDraw.Draw(img)

d.rounded_rectangle((20, 20, S - 20, S - 20), 220, fill="#8fd2ff")
# 草地（裁在圓角裡）
grass = Image.new("RGBA", (S, S))
ImageDraw.Draw(grass).ellipse((-200, 790, S + 200, 1400), fill="#9fdc6c")
mask = Image.new("L", (S, S))
ImageDraw.Draw(mask).rounded_rectangle((20, 20, S - 20, S - 20), 220, fill=255)
img.paste(grass, (0, 0), Image.composite(grass.split()[3], Image.new("L", (S, S)), mask))
d = ImageDraw.Draw(img)

# 房子
d.rounded_rectangle((220, 530, 804, 900), 80, fill="#fff0cf")
d.rounded_rectangle((432, 700, 592, 900), 80, fill="#a9683f")
d.rectangle((432, 830, 592, 900), fill="#a9683f")
for x in (320, 704):
    d.ellipse((x - 62, 712, x + 62, 836), fill="#f08a4b")
    d.ellipse((x - 42, 732, x + 42, 816), fill="#bfeaff")
# 大麵包屋頂
d.rounded_rectangle((110, 170, 914, 610), 220, fill="#eca44d")
d.rounded_rectangle((165, 200, 859, 420), 110, fill="#f5b862")
for x in (320, 490, 660):
    d.line((x, 275, x + 55, 215), fill="#fff0c4", width=46)
# 表情
for x in (380, 644):
    d.ellipse((x - 42, 350, x + 42, 458), fill="#3a2a26")
    d.ellipse((x - 6, 366, x + 26, 400), fill="white")
for x in (272, 752):
    d.ellipse((x - 58, 450, x + 58, 512), fill="#ff8f8f")
d.chord((440, 415, 584, 545), 0, 180, fill="#8a3f3a")
# 遮雨棚
for i in range(9):
    x = 190 + i * 72
    c = "#ffffff" if i % 2 else "#ff6b6b"
    d.rectangle((x, 590, x + 72, 645), fill=c)
    d.ellipse((x, 610, x + 72, 682), fill=c)
# 彩色小花
for x, y, c in ((130, 890, "#ff6b8b"), (895, 885, "#ffd23f"), (860, 130, "#ffd23f")):
    for dx, dy in ((0, -34), (33, -10), (20, 28), (-20, 28), (-33, -10)):
        d.ellipse((x + dx - 27, y + dy - 27, x + dx + 27, y + dy + 27), fill=c)
    d.ellipse((x - 22, y - 22, x + 22, y + 22), fill="#fff6c8")

out = img.resize((256, 256), Image.LANCZOS)
out.save(os.path.join(HERE, "app.ico"), sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
img.resize((512, 512), Image.LANCZOS).save(os.path.join(HERE, "icon.png"))
print("ok")
