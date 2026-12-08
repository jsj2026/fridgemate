"""라벨 PNG를 1280x720 가짜 카메라 영상(y4m)으로 변환. 약간 축소·흐림·회전으로 실제 촬영과 비슷하게."""
import sys, os
from PIL import Image, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
W, H = 1280, 720
os.makedirs(dst, exist_ok=True)
def frame(img):
    bg = Image.new('RGB', (W, H), (235, 232, 225))
    lab = img.copy(); lab.thumbnail((620, 420))
    lab = lab.rotate(3, expand=True, fillcolor=(235, 232, 225))
    bg.paste(lab, ((W-lab.width)//2, (H-lab.height)//2))
    return bg.filter(ImageFilter.GaussianBlur(1.0))
def write(path, rgb, n=10):
    y, cb, cr = rgb.convert('YCbCr').split()
    cb = cb.resize((W//2, H//2)); cr = cr.resize((W//2, H//2))
    with open(path, 'wb') as f:
        f.write(f'YUV4MPEG2 W{W} H{H} F10:1 Ip A1:1 C420jpeg\n'.encode())
        for _ in range(n):
            f.write(b'FRAME\n'); f.write(y.tobytes()); f.write(cb.tobytes()); f.write(cr.tobytes())
for fn in sorted(os.listdir(src)):
    if fn.endswith('.png'):
        write(os.path.join(dst, fn[:-4] + '.y4m'), frame(Image.open(os.path.join(src, fn)).convert('RGB')))
write(os.path.join(dst, 'blank.y4m'), Image.new('RGB', (W, H), (235, 232, 225)))
print('ok')
