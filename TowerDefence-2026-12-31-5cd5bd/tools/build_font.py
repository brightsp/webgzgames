"""Builds the game's own rounded display font from stroke skeletons (no third-party font data)."""
import sys,math
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
R=80; H=700   # stroke radius, cap height
def arc(cx,cy,rx,ry,a0,a1,n=14): return [(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/n)),cy+ry*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
b=R; t=H-R; m=H/2
G={ # width, strokes (skeleton in font units)
'A':(600,[[(b,b),(300,t),(512,b)],[(170,235),(430,235)]]),
'B':(540,[[(b,b),(b,t)],[(b,t)]+arc(300,t-128,140,128,90,-90)+[(b,t-256)],[(b,m+6)]+arc(300,b+134,152,134,90,-90)+[(b,b)]]),
'C':(550,[arc(320,m,232,262,48,312,24)]),
'D':(580,[[(b,b),(b,t)]+arc(250,m,242,262,90,-90,20)+[(b,b)]]),
'E':(480,[[(400,t),(b,t),(b,b),(400,b)],[(b,m),(350,m)]]),
'F':(470,[[(395,t),(b,t),(b,b)],[(b,m-10),(345,m-10)]]),
'G':(590,[arc(320,m,232,262,48,330,24)+[(505,m-30),(350,m-30)]]),
'H':(580,[[(b,b),(b,t)],[(492,b),(492,t)],[(b,m),(492,m)]]),
'I':(176+30,[[(103,b),(103,t)]]),
'J':(460,[[(372,t),(372,240)]+arc(230,232,142,144,0,-150)]),
'K':(560,[[(b,b),(b,t)],[(460,t),(b,m-40)],[(200,m+40),(475,b)]]),
'L':(460,[[(b,t),(b,b),(380,b)]]),
'M':(700,[[(b,b),(b+14,t),(350,240),(598,t),(612,b)]]),
'N':(590,[[(b,b),(b,t),(502,b),(502,t)]]),
'O':(620,[arc(310,m,222,262,0,360,32)]),
'P':(530,[[(b,b),(b,t)]+arc(290,t-145,150,145,90,-90)+[(b,t-290)]]),
'Q':(620,[arc(310,m,222,262,0,360,32),[(370,220),(520,70)]]),
'R':(550,[[(b,b),(b,t)]+arc(290,t-140,150,140,90,-90)+[(b,t-280)],[(270,m-10),(462,b)]]),
'S':(520,[arc(262,t-134,166,134,30,270,18)+arc(262,b+134,170,134,90,-150,18)]),
'T':(520,[[(b-10,t),(442,t)],[(260,t),(260,b)]]),
'U':(570,[[(b,t),(b,285)]+arc(285,285,197,197,180,360,20)+[(482,t)]]),
'V':(580,[[(b,t),(290,b),(492,t)]]),
'W':(780,[[(b,t),(230,b),(390,480),(550,b),(692,t)]]),
'X':(560,[[(b,t),(472,b)],[(472,t),(b,b)]]),
'Y':(550,[[(b,t),(275,m-20),(462,t)],[(275,m-20),(275,b)]]),
'Z':(530,[[(b,t),(442,t),(b,b),(442,b)]]),
'0':(560,[arc(280,m,192,262,0,360,30)]),
'1':(360,[[(b,t-110),(225,t),(225,b)]]),
'2':(510,[arc(255,t-150,165,150,160,-38,16)+[(b,b),(430,b)]]),
'3':(510,[arc(240,t-128,155,128,140,-90,16),arc(240,b+136,172,136,90,-145,18)]),
'4':(560,[[(360,b),(360,t),(b,230),(475,230)]]),
'5':(520,[[(415,t),(120,t),(100,m+40)]+arc(245,b+162,178,162,120,-150,20)]),
'6':(540,[[(370,t),(150,360)]+arc(270,b+160,178,160,150,-210,28)]),
'7':(490,[[(b,t),(405,t),(190,b)]]),
'8':(540,[arc(270,t-122,142,122,0,360,24),arc(270,b+138,176,138,0,360,24)]),
'9':(540,[[(170,b),(390,340)]+arc(270,t-160,178,160,-30,330,28)]),
'!':(230,[[(115,t),(115,300)],[(115,b)]]),'?':(490,[arc(235,t-140,150,140,165,-70,16)+[(240,275)],[(240,b)]]),
'.':(210,[[(105,b)]]),',':(220,[[(120,b),(85,-10)]]),':':(220,[[(110,150),(110,151)],[(110,460),(110,461)]]),
"'":(200,[[(100,t),(92,t-90)]]),'-':(400,[[(100,m-10),(300,m-10)]]),'+':(520,[[(b+10,m),(422,m)],[(260,m-165),(260,m+165)]]),
'/':(440,[[(b,20),(352,H-20)]]),'%':(740,[[(200,b),(540,t)],arc(170,t-70,72,72,0,360,16),arc(570,b+70,72,72,0,360,16)]),
'×':(460,[[(110,190),(350,430)],[(350,190),(110,430)]]),'(':(320,[arc(330,m,210,330,120,240,14)]),')':(320,[arc(-10,m,210,330,60,-60,14)]),
'&':(640,[[(540,b),(190,470)]+arc(275,t-95,100,95,200,-40,16)+[(120,270)]+arc(250,b+120,160,120,160,330,16)+[(520,340)]]),
' ':(240,[]),'•':(300,[[(150,m)]])}
thin={'%':56,'&':78,'8':80,'0':86,'(':64,')':64}
def capsule(pen,p,q,r):
    a=math.atan2(q[1]-p[1],q[0]-p[0]);n=9;P=[]
    for c,s in ((q,a+math.pi/2),(p,a-math.pi/2)):
        for i in range(n+1):
            k=s-math.pi*i/n;P.append((round(c[0]+r*math.cos(k)),round(c[1]+r*math.sin(k))))
    D=[P[0]]
    for z in P[1:]:
        if z!=D[-1]:D.append(z)
    if D[-1]==D[0]:D.pop()
    pen.moveTo(D[0]);[pen.lineTo(z) for z in D[1:]];pen.closePath()
gl={'.notdef':TTGlyphPen(None).glyph()};mt={'.notdef':(400,0)};cmap={}
for ch,(w,S) in G.items():
    pen=TTGlyphPen(None);r=thin.get(ch,R)
    for s in S:
        if len(s)==1:capsule(pen,s[0],(s[0][0]+1,s[0][1]),r+(14 if ch in '.!?' else 0))
        for p,q in zip(s,s[1:]):
            if math.hypot(q[0]-p[0],q[1]-p[1])>.5:capsule(pen,p,q,r)
    n='g%04x'%ord(ch);gl[n]=pen.glyph();mt[n]=(w+30,0);cmap[ord(ch)]=n
    if ch.isalpha():cmap[ord(ch.lower())]=n
cmap[0x2019]=cmap[ord("'")]
fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(list(gl));fb.setupCharacterMap(cmap);fb.setupGlyf(gl)
g=fb.font['glyf'];fb.setupHorizontalMetrics({k:(v[0],getattr(g[k],'xMin',0) or 0) for k,v in mt.items()})
fb.setupHorizontalHeader(ascent=820,descent=-180);fb.setupNameTable(dict(familyName='Garden Round',styleName='Regular'));fb.setupOS2(sTypoAscender=820,sTypoDescender=-180,usWinAscent=820,usWinDescent=180);fb.setupPost()
fb.save(sys.argv[1]);print('font ok',len(G))
