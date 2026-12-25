from PIL import Image,ImageDraw,ImageFont
import os
F=lambda s,b=True:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'%('Black' if b and os.path.exists('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc') else 'Bold' if b else 'Regular'),s,index=1)
INK='#17191c';BG='#f1f2ef';RED='#c3221a';GR='#12664a';MU='#54595e'
def og(name,big,sub,color=INK):
    im=Image.new('RGB',(1200,630),BG);d=ImageDraw.Draw(im)
    for y in(0,560):
        d.rectangle([0,y,1200,y+70],fill=INK)
        for x in range(20,1200,52): d.rounded_rectangle([x,y+20,x+28,y+50],5,fill=BG)
    s=112
    while d.textlength(big,F(s))>1060: s-=4
    d.text((70,300),big,font=F(s),fill=color,anchor='lm'); d.text((72,150),'AI 추천 영화·애니 사전 검열기' if name=='main' else '틀어도 돼요?',font=F(44),fill=MU,anchor='lm'); d.text((72,440),sub,font=F(38,False),fill=INK,anchor='lm')
    im.quantize(32).save(f'src/og/{name}.png')
og('main','틀어도 돼요?','AI가 추천한 영화·애니, 같이 보기 전에 검열해요')
for k,b in dict(parents='부모님과 볼 때',crush='썸남·썸녀와 볼 때',kid='조카와 볼 때',alone='혼자 밤에 볼 때').items(): og('with-'+k,b,'AI 추천 몇 위부터 틀어도 될까요?',RED)
for k,b in dict(film='영화 전체',korean='한국 영화',japanese='일본 영화',hollywood='할리우드 영화',european='유럽 영화',animated='애니메이션 영화',anime='TV 애니').items(): og('c-'+k,'AI 추천 '+b,'부모님, 썸남·썸녀, 조카 옆에서 틀어도 될까요?')
for k,b,c in((0,'전체관람가',GR),(12,'12세이상관람가',INK),(15,'15세이상관람가',INK),(19,'청소년관람불가',RED),('none','등급 확인 필요',MU)): og(f'g-{k}',b,'누구랑 보느냐에 따라 판정이 달라요',c)
