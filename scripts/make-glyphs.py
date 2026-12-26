# 공유 이미지에 쓸 글자 그림을 한 파일(src/glyphs.bin)로 묶는다. 글자를 바꿀 때만 한 번 돌린다: python3 scripts/make-glyphs.py
# 글자: KS X 1001 한글 2,350자, 영문·숫자·기호, 지금 자료의 제목에 나온 글자. 72px, 16단계 회색
import gzip, glob, json, struct
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 72, index=1)
chars = {bytes([a, b]).decode('euc-kr') for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)} | {chr(c) for c in range(33, 127)} | set('·…〈〉“”‘’×°éèêàâôöüñç²½–—→')
for f in glob.glob('data/*.json'): chars |= set(open(f, encoding='utf8').read())
out, index = bytearray(), {}
for ch in sorted(c for c in chars if c.isprintable() and not c.isspace()):
    x0, y0, x1, y1 = F.getbbox(ch)
    if x1 <= x0: continue
    w, h = x1 - x0, y1 - y0; w += w % 2; im = Image.new('L', (w, h)); ImageDraw.Draw(im).text((-x0, -y0), ch, font=F, fill=255); p = im.tobytes()
    index[ch] = [len(out), w, h, x0, y0, round(F.getlength(ch))]; out += bytes((p[i] >> 4) << 4 | p[i + 1] >> 4 for i in range(0, len(p), 2))
head = json.dumps(index, ensure_ascii=False).encode(); open('src/glyphs.bin', 'wb').write(gzip.compress(struct.pack('<I', len(head)) + head + bytes(out), 9, mtime=0)); print(len(index), '자')
