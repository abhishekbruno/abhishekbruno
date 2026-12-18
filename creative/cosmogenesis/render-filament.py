from base64 import b64encode
from pathlib import Path
from PIL import Image

root=Path(__file__).resolve().parent
art=root/"stellar-filament.webp"
payload=b64encode(art.read_bytes()).decode("ascii")
with Image.open(art) as image:
    width,height=image.size
path="M-25 220 C100 260 220 290 370 254 C454 231 471 293 559 249 S701 167 741 164 S865 108 969 85 S1090 37 1168 9"
lines=[
    f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 1120 373" role="img" aria-labelledby="title desc">',
    '<title id="title">Matter</title>',
    '<desc id="desc">Three luminous knots form along one copper and blue stellar filament as dust flows between them.</desc>',
    f'<image width="1120" height="373" href="data:image/webp;base64,{payload}"/>',
]
for i in range(17):
    color=("#ffe0b0","#f6a966","#b6dafa")[i%3]
    lines.append(
        f'<circle r="{.49+i%4*.23:.2f}" opacity="{.23+i%5*.085:.2f}" fill="{color}">'
        f'<animateMotion path="{path}" begin="-{i*.68:.2f}s" dur="{8.2+i%4*1.45:.2f}s" '
        'calcMode="linear" repeatCount="indefinite"/></circle>'
    )
lines.append('</svg>')
(root/"stellar-filament-flow.svg").write_text("\n".join(lines)+"\n",encoding="utf8",newline="\n")
