"""Make marketing images from actual mock-rendered card screenshots."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1]
src=root/"artifacts/screenshots";out=root/"artifacts/marketing";out.mkdir(parents=True,exist_ok=True)
font=lambda n:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",n)
for lang,heading,sub in [("en","Four designs. One player.","Apple TV control for Home Assistant"),("de","Vier Designs. Eine Karte.","Apple TV im Home Assistant steuern")]:
    canvas=Image.new("RGB",(1440,1800),"#141e2c");d=ImageDraw.Draw(canvas)
    d.text((70,65),heading,font=font(56),fill="white")
    d.text((70,142),sub,font=font(34),fill="#a9c5e0")
    for i,design in enumerate(("classic","frosted","compact","launcher")):
        img=Image.open(src/f"390-dark-{design}.png").convert("RGB")
        img.thumbnail((570,655));x=80+(i%2)*680;y=225+(i//2)*745
        canvas.paste(img,(x+(570-img.width)//2,y))
        d.text((x,y+665),design.title(),font=font(36),fill="white")
    d.text((70,1730),"Mock Home Assistant • DE / EN / IT / ES",font=font(25),fill="#a9c5e0")
    canvas.save(out/f"campaign-{lang}.png")
