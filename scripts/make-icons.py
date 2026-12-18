#!/usr/bin/env python3
"""アイコン(icons/icon{16,32,48,128}.png)を生成する。標準ライブラリのみ。

デザイン: 紫の丸 + 白いコメント行3本。右上がりの斜線で行が断ち切られる(= 非表示)。
色は紫(#7C3AED)と白の2色だけ。斜線は「紫の縁取り + 白い芯」で、縁取りが白い行を切り抜く。
"""
import struct
import zlib

PURPLE = (124, 58, 237)
WHITE = (255, 255, 255)
SS = 8  # スーパーサンプリング倍率(縁を滑らかにする)


def render(size: int) -> bytes:
    n = size * SS
    c = n / 2
    r = n * 0.48
    bar_h = n * 0.095
    bars = [
        (n * 0.24, n * 0.27, n * 0.76),
        (n * 0.24, n * 0.45, n * 0.76),
        (n * 0.24, n * 0.63, n * 0.54),
    ]
    # 斜線: 左下(0.2,0.82) → 右上(0.8,0.18) の線分からの距離で判定
    x0, y0, x1, y1 = n * 0.2, n * 0.82, n * 0.8, n * 0.18
    dx, dy = x1 - x0, y1 - y0
    L2 = dx * dx + dy * dy
    core = n * 0.045   # 白い芯の半幅
    halo = n * 0.105   # 紫の縁取りの半幅

    def dist_line(x, y):
        t = max(0.0, min(1.0, ((x - x0) * dx + (y - y0) * dy) / L2))
        px, py = x0 + t * dx, y0 + t * dy
        return ((x - px) ** 2 + (y - py) ** 2) ** 0.5

    def sample(x, y):
        """None=透明, それ以外は(r,g,b)"""
        if (x - c) ** 2 + (y - c) ** 2 > r * r:
            return None
        d = dist_line(x, y)
        if d <= core:
            return WHITE
        if d <= halo:
            return PURPLE
        for bx0, by0, bx1 in bars:
            if bx0 <= x <= bx1 and by0 <= y <= by0 + bar_h:
                return WHITE
        return PURPLE

    raw = bytearray()
    for py in range(size):
        raw.append(0)  # filter: none
        for px in range(size):
            rs = gs = bs = a = 0
            for j in range(SS):
                for i in range(SS):
                    s = sample(px * SS + i + 0.5, py * SS + j + 0.5)
                    if s is not None:
                        rs += s[0]; gs += s[1]; bs += s[2]; a += 1
            if a == 0:
                raw += bytes([0, 0, 0, 0])
            else:
                raw += bytes([rs // a, gs // a, bs // a, a * 255 // (SS * SS)])
    return bytes(raw)


def write_png(path: str, size: int) -> None:
    def chunk(t: bytes, d: bytes) -> bytes:
        body = t + d
        return struct.pack('>I', len(d)) + body + struct.pack('>I', zlib.crc32(body) & 0xFFFFFFFF)

    data = (
        b'\x89PNG\r\n\x1a\n'
        + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
        + chunk(b'IDAT', zlib.compress(render(size), 9))
        + chunk(b'IEND', b'')
    )
    with open(path, 'wb') as f:
        f.write(data)


if __name__ == '__main__':
    for s in (16, 32, 48, 128):
        write_png(f'icons/icon{s}.png', s)
    print('icons written')
