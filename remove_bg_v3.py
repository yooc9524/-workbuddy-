"""
v3: 改进的抠图方案
解决底部边缘光晕残留问题：
  1. 用较高阈值(15)识别"明确背景"，flood-fill 清除边界连通区
  2. 对"光晕过渡带"(亮度 15-55) 用渐变 alpha 平滑过渡到透明
  3. 明确前景(亮度>55 或 饱和度>12) 保持完全不透明
  4. 保留所有彩色 3D 元素（即使较暗）
"""
import numpy as np
from PIL import Image, ImageFilter
from collections import deque
import os

ASSETS = r"C:\Users\YanWoo\Desktop\工作文件\Workbuddy\2026-07-14-13-51-48\portfolio\assets"
SRC = "A_3D_rendered_abstract_sculptu_2026-07-14T06-01-10_clean.png"
DST = "A_3D_rendered_abstract_sculptu_2026-07-14T06-01-10_alpha.png"


def remove_black_bg_v3(img):
    arr = np.array(img.convert("RGB")).astype(np.float32)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = mx - mn

    # 三级分类
    # 1) 明确背景：亮度很低 且 几乎无色彩
    is_clear_bg = (lum < 15) & (sat < 8)
    # 2) 明确前景：亮度高 或 有明显色彩
    is_clear_fg = (lum > 55) | (sat > 12)
    # 3) 过渡带（光晕）：介于两者之间

    # flood-fill：只清除与边界连通的"明确背景"
    bg_connected = flood_from_edges(is_clear_bg)

    # 构建 alpha
    alpha = np.full(lum.shape, 255.0, dtype=np.float32)
    # 明确背景（连通到边界）：完全透明
    alpha[bg_connected] = 0
    # 过渡带：根据亮度做渐变（15-55 之间 alpha 从 0 到 255）
    # 但只对"非明确前景"的区域应用渐变
    transition = ~is_clear_fg & ~bg_connected
    # 在过渡带中，亮度越低 alpha 越低
    t_lum = np.clip(lum, 0, 55)
    transition_alpha = (t_lum - 15) / (55 - 15) * 255
    alpha = np.where(transition & (lum < 55), transition_alpha, alpha)
    alpha = np.clip(alpha, 0, 255)

    # 边缘羽化
    alpha_img = Image.fromarray(alpha.astype(np.uint8), mode="L")
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=1.2))
    alpha_out = np.array(alpha_img).astype(np.float32)
    alpha_out = np.clip(alpha_out, 0, 255).astype(np.uint8)

    rgba = np.dstack([arr.astype(np.uint8), alpha_out])
    return Image.fromarray(rgba, mode="RGBA")


def flood_from_edges(bg_mask):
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
out = remove_black_bg_v3(img)
out.save(dp, "PNG", optimize=True)

a = np.array(out)[..., 3]
trans = (a == 0).sum() / a.size * 100
semi = ((a > 0) & (a < 255)).sum() / a.size * 100
opaque = 100 - trans - semi
print(f"OK: {DST}")
print(f"  size={out.size}")
print(f"  transparent={trans:.1f}%  semi-transparent={semi:.1f}%  opaque={opaque:.1f}%")
print(f"  corners={[int(a[0,0]), int(a[0,-1]), int(a[-1,0]), int(a[-1,-1])]}")
h, w = a.shape
center = a[h//2-80:h//2+80, w//2-80:w//2+80]
print(f"  center opaque(>128) ratio={(center>128).sum()/center.size*100:.1f}%")
# 检查边缘是否有残留
for name, region in [('top', a[:5,:]), ('bottom', a[-5:,:]), ('left', a[:,:5]), ('right', a[:,-5:])]:
    print(f"  {name} edge mean_alpha={region.mean():.0f}")
print("\nDone.")
