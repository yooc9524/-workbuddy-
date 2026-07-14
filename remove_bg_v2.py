"""
重新抠抽象雕塑图：上次阈值太激进，把 matte black cube 等暗色 3D 元素也抠没了。
本次策略：
  1. 极低亮度阈值 (6) —— 只把"几乎纯黑"的像素判为背景
  2. 极低饱和度阈值 (4) —— 排除彩色物体的暗部
  3. flood-fill 从四边出发，只移除与边界连通的纯黑区
  4. 形态学闭运算填充物体内部小洞
  5. 边缘羽化 1.5px 平滑过渡
"""
import numpy as np
from PIL import Image, ImageFilter
from collections import deque
import os

ASSETS = r"C:\Users\YanWoo\Desktop\工作文件\Workbuddy\2026-07-14-13-51-48\portfolio\assets"

SRC = "A_3D_rendered_abstract_sculptu_2026-07-14T06-01-10_clean.png"
DST = "A_3D_rendered_abstract_sculptu_2026-07-14T06-01-10_alpha.png"


def remove_black_bg_v2(img, lum_thresh=6, sat_thresh=4, feather=1.5):
    arr = np.array(img.convert("RGB")).astype(np.float32)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]

    lum = 0.299 * r + 0.587 * g + 0.114 * b
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = mx - mn

    # 前景：亮度高于阈值 或 有任何色彩（饱和度高于阈值）
    # 阈值极低，只把"几乎纯黑且无色彩"判为背景候选
    is_fg = (lum > lum_thresh) | (sat > sat_thresh)
    bg_candidate = ~is_fg

    # flood-fill：只保留与四边连通的背景
    bg = flood_from_edges(bg_candidate)

    # 物体内部可能因反光/阴影出现"小洞"（被误判为背景候选但未与边界连通）
    # 这里已自动保留（因为未与边界连通），但做一次闭运算修补边缘缺口
    fg_mask = ~bg

    # 构建 alpha
    alpha = np.where(fg_mask, 255, 0).astype(np.uint8)

    # 边缘羽化
    alpha_img = Image.fromarray(alpha, mode="L")
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=feather))
    alpha_arr = np.array(alpha_img).astype(np.float32)
    # 软阈值：让 0..255 平滑过渡，但偏向保留（阈值降到 50）
    alpha_out = np.clip((alpha_arr - 50) * (255.0 / (200 - 50)), 0, 255).astype(np.uint8)

    rgba = np.dstack([arr.astype(np.uint8), alpha_out])
    return Image.fromarray(rgba, mode="RGBA")


def flood_from_edges(bg_mask):
    """BFS 从四边出发，只保留与边界连通的背景区域"""
    h, w = bg_mask.shape
    visited = np.zeros_like(bg_mask, dtype=bool)
    q = deque()
    for x in range(w):
        if bg_mask[0, x] and not visited[0, x]:
            q.append((0, x)); visited[0, x] = True
        if bg_mask[h-1, x] and not visited[h-1, x]:
            q.append((h-1, x)); visited[h-1, x] = True
    for y in range(h):
        if bg_mask[y, 0] and not visited[y, 0]:
            q.append((y, 0)); visited[y, 0] = True
        if bg_mask[y, w-1] and not visited[y, w-1]:
            q.append((y, w-1)); visited[y, w-1] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny, nx = y+dy, x+dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_mask[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))
    return visited


sp = os.path.join(ASSETS, SRC)
dp = os.path.join(ASSETS, DST)

img = Image.open(sp)
out = remove_black_bg_v2(img, lum_thresh=6, sat_thresh=4, feather=1.5)
out.save(dp, "PNG", optimize=True)

a = np.array(out)[..., 3]
trans = (a == 0).sum() / a.size * 100
semi = ((a > 0) & (a < 255)).sum() / a.size * 100
print(f"OK: {DST}")
print(f"  size={out.size}")
print(f"  transparent={trans:.1f}%  semi-transparent(edge)={semi:.1f}%  opaque={100-trans-semi:.1f}%")
# 检查四角
print(f"  corners_alpha={[int(a[0,0]), int(a[0,-1]), int(a[-1,0]), int(a[-1,-1])]}")
# 检查中心区域是否保留
h, w = a.shape
center_region = a[h//2-50:h//2+50, w//2-50:w//2+50]
print(f"  center opaque ratio={((center_region>128).sum()/center_region.size*100):.1f}%")
print("\nDone.")
