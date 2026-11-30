"""애개어디가 앱 아이콘과 스플래시 이미지를 생성한다.

기존 Capacitor 템플릿 리소스의 크기를 그대로 읽어 같은 경로에 덮어쓴다.
"""
import glob
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), '..',
                    'android', 'app', 'src', 'main', 'res')
ROOT = os.path.abspath(ROOT)

FOREST = (16, 35, 26)
FOREST_2 = (28, 59, 42)
CREAM = (250, 245, 236)
AMBER = (201, 138, 62)

FONT = '/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf'


def paw_layer(size, color_toe=CREAM, color_pad=AMBER, scale=1.0):
    """투명 배경 위에 발도장을 그린다."""
    S = size * 4  # 4배로 그린 뒤 축소(안티앨리어싱)
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx, cy = S / 2, S / 2
    u = S * scale  # 발도장 기준 길이

    # 발바닥 (아래쪽 큰 타원)
    pw, ph = u * 0.42, u * 0.34
    d.ellipse([cx - pw / 2, cy - u * 0.075, cx + pw / 2, cy - u * 0.075 + ph], fill=color_pad)

    # 발가락 4개 — 위쪽 호를 따라 작게 배치
    toes = [(-0.235, -0.145, 0.105, 0.145, -30),
            (-0.082, -0.225, 0.100, 0.140, -10),
            (0.082, -0.225, 0.100, 0.140, 10),
            (0.235, -0.145, 0.105, 0.145, 30)]
    for dx, dy, w, h, ang in toes:
        tw, th = u * w, u * h
        pad = 10
        t = Image.new('RGBA', (int(tw) + pad * 2, int(th) + pad * 2), (0, 0, 0, 0))
        td = ImageDraw.Draw(t)
        td.ellipse([pad, pad, pad + tw - 1, pad + th - 1], fill=color_toe)
        t = t.rotate(ang, resample=Image.BICUBIC, expand=False)
        px = cx + u * dx - t.width / 2
        py = cy + u * dy - t.height / 2
        img.alpha_composite(t, (int(px), int(py)))

    return img.resize((size, size), Image.LANCZOS)


def rounded_gradient(size, radius_ratio=0.22):
    S = size
    grad = Image.new('RGB', (S, S))
    gd = ImageDraw.Draw(grad)
    for y in range(S):
        t = y / max(S - 1, 1)
        c = tuple(int(FOREST[i] + (FOREST_2[i] - FOREST[i]) * t) for i in range(3))
        gd.line([(0, y), (S, y)], fill=c)
    mask = Image.new('L', (S, S), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * radius_ratio), fill=255)
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    out.paste(grad, (0, 0), mask)
    return out


def circle_gradient(size):
    S = size
    grad = Image.new('RGB', (S, S))
    gd = ImageDraw.Draw(grad)
    for y in range(S):
        t = y / max(S - 1, 1)
        c = tuple(int(FOREST[i] + (FOREST_2[i] - FOREST[i]) * t) for i in range(3))
        gd.line([(0, y), (S, y)], fill=c)
    mask = Image.new('L', (S, S), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, S - 1, S - 1], fill=255)
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    out.paste(grad, (0, 0), mask)
    return out


def make_icon(size, round_icon=False):
    base = circle_gradient(size) if round_icon else rounded_gradient(size)
    base.alpha_composite(paw_layer(size, scale=0.72))
    return base


def make_foreground(size):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    img.alpha_composite(paw_layer(size, scale=0.46))
    return img


def make_splash(w, h):
    img = Image.new('RGB', (w, h), CREAM)
    d = ImageDraw.Draw(img)
    # 아주 옅은 원형 장식
    d.ellipse([-w * 0.35, -h * 0.2, w * 0.55, h * 0.35], fill=(242, 234, 219))
    d.ellipse([w * 0.55, h * 0.72, w * 1.4, h * 1.25], fill=(242, 234, 219))

    logo = int(min(w, h) * 0.30)
    mark = rounded_gradient(logo, 0.26)
    mark.alpha_composite(paw_layer(logo, scale=0.72))
    img.paste(mark, (int((w - logo) / 2), int(h * 0.34)), mark)

    try:
        f1 = ImageFont.truetype(FONT, max(int(min(w, h) * 0.075), 14))
        f2 = ImageFont.truetype(FONT, max(int(min(w, h) * 0.034), 9))
        t1 = '애개어디가'
        t2 = '아이와 반려견, 둘 다 데리고'
        for text, font, dy, color in ((t1, f1, 0.60, FOREST), (t2, f2, 0.685, (85, 96, 90))):
            tw = d.textlength(text, font=font)
            d.text(((w - tw) / 2, h * dy), text, font=font, fill=color)
    except Exception as e:  # 폰트가 없으면 글자 없이 로고만
        print('font skip:', e)

    return img


def main():
    for path in glob.glob(os.path.join(ROOT, 'mipmap-*/ic_launcher.png')):
        im = Image.open(path)
        make_icon(im.width).save(path)
        print('icon', path, im.size)

    for path in glob.glob(os.path.join(ROOT, 'mipmap-*/ic_launcher_round.png')):
        im = Image.open(path)
        make_icon(im.width, round_icon=True).save(path)
        print('round', path, im.size)

    for path in glob.glob(os.path.join(ROOT, 'mipmap-*/ic_launcher_foreground.png')):
        im = Image.open(path)
        make_foreground(im.width).save(path)
        print('fg', path, im.size)

    for path in glob.glob(os.path.join(ROOT, 'drawable*/splash.png')):
        im = Image.open(path)
        make_splash(im.width, im.height).save(path)
        print('splash', path, im.size)

    bg = os.path.join(ROOT, 'values', 'ic_launcher_background.xml')
    with open(bg, 'w', encoding='utf-8') as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
                '    <color name="ic_launcher_background">#14291E</color>\n</resources>\n')
    print('bg color updated')


if __name__ == '__main__':
    main()
