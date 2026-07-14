"""
抠图脚本：去除两张 3D 配图的黑色背景，输出透明 PNG
策略：
  1. 亮度阈值 + 饱和度辅助识别前景
  2. 边缘羽化（高斯模糊 alpha 通道）实现平滑过渡
  3. 从图像四边做 flood-fill，只移除"与边角连通的暗区"，
     保留物体内部的暗部（阴影/材质细节）
"""
import numpy as np
from PIL import Image, ImageFilter
import os

ASSETS = r"C:\Users\YanWoo\Desktop\工作文件\Workbuddy\2026-07-14-13-51-48\portfolio\assets"

jobs = [
    ("A_3D_rendered_abstract_sculptu_2026-07-14T06-01-10_clean.png",
     "A_3D_rendered_abstract_sculptu_2026-07-14T06-01-10_alpha.png"),
    ("A_3D_rendered_glossy_happy_smi_2026-07-14T06-01-10_clean.png",
     "A_3D_rendered_glossy_happy_smi_2026-07-14T06-01-10_alpha.png"),
]


def remove_black_bg(img, lum_thresh=22, sat_thresh=18, feather=2.0):
    """
    img: PIL RGB image
    返回 RGBA PIL image，黑色背景区域设为透明
    """
    arr = np.array(img.convert("RGB")).astype(np.float32)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]

    # 亮度 (Rec.601)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    # 饱和度 = max - min
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = mx - mn

    # 前景判定：亮度高 或 饱和度高（彩色物体即使暗也算前景）
    is_fg = (lum > lum_thresh) | (sat > sat_thresh)

    # 从四边 flood-fill 背景：只把"与边界连通的暗区"判定为背景
    bg = ~is_fg
    bg = flood_from_edges(bg)

    # 构建 alpha
    alpha = np.where(bg, 0, 255).astype(np.uint8)

    # 边缘羽化
    alpha_img = Image.fromarray(alpha, mode="L")
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=feather))
    # 重新二值化中间值，保留软边
    alpha_arr = np.array(alpha_img).astype(np.float32)
    # 让 0..255 平滑：阈值 128 但保留过渡
    alpha_out = np.clip((alpha_arr - 60) * (255.0 / (200 - 60)), 0, 255).astype(np.uint8)

    rgba = np.dstack([arr.astype(np.uint8), alpha_out])
    return Image.fromarray(rgba, mode="RGBA")


def flood_from_edges(bg_mask):
    """
    bg_mask: bool array, True 表示"候选背景（暗区）"
    返回：只保留与图像四边连通的背景区域
    用 BFS 从所有边界像素出发
    """
    h, w = bg_mask.shape
    visited = np.zeros_like(bg_mask, dtype=bool)
    from collections import deque
    q = deque()
    # 把四边的暗像素加入队列
    for x in range(w):
        if bg_mask[0, x]: q.append((0, x)); visited[0, x] = True
        if bg_mask[h-1, x]: q.append((h-1, x)); visited[h-1, x] = True
    for y in range(h):
        if bg_mask[y, 0]: q.append((y, 0)); visited[y, 0] = True
        if bg_mask[y, w-1]: q.append((y, w-1)); visited[y, w-1] = True
    # BFS（4 邻域）
    while q:
        y, x = q.popleft()
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny, nx = y+dy, x+dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_mask[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))
    return visited


for src, dst in jobs:
    sp = os.path.join(ASSETS, src)
    dp = os.path.join(ASSETS, dst)
    if not os.path.exists(sp):
        print(f"MISSING: {src}")
        continue
    img = Image.open(sp)
    out = remove_black_bg(img, lum_thresh=24, sat_thresh=20, feather=2.0)
    out.save(dp, "PNG", optimize=True)
    # 统计透明像素占比
    a = np.array(out)[..., 3]
    trans = (a == 0).sum() / a.size * 100
    print(f"OK: {dst}  size={out.size}  transparent={trans:.1f}%")

print("\nDone.")
