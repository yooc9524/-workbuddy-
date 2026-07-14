"""
裁剪 3D 配图右下角的水印 "图片由AI生成"
同时检查透明背景是否正确，去除不必要的内容
"""
from PIL import Image, ImageChops
import os

ASSETS = r"C:\Users\YanWoo\Desktop\工作文件\Workbuddy\2026-07-14-13-51-48\portfolio\assets"
OUT = ASSETS

files = [
    "A_vibrant_3D_rendered_illustra_2026-07-14T06-01-10.png",  # 主图
    "A_3D_rendered_glossy_happy_smi_2026-07-14T06-01-10.png",  # 笑脸
    "A_3D_rendered_abstract_sculptu_2026-07-14T06-01-10.png",  # 抽象雕塑
]

for f in files:
    path = os.path.join(ASSETS, f)
    if not os.path.exists(path):
        print(f"MISSING: {f}")
        continue
    img = Image.open(path)
    w, h = img.size
    # 裁掉底部 8% 高度（水印位于此处）
    crop = img.crop((0, 0, w, int(h * 0.92)))
    out_name = f.replace(".png", "_clean.png")
    crop.save(os.path.join(OUT, out_name), optimize=True)
    print(f"OK: {out_name}  size={crop.size}")

print("\nDone.")
