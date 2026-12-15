"""Recreate the essay figures with Python, Pillow and Lato. Run from this directory."""
from PIL import Image, ImageDraw, ImageFont
from math import log
from pathlib import Path

ink, muted, rule = '#122B40', '#42576A', '#CCD7DB'
drug, control, accent = '#006B68', '#65449B', '#A94116'
scale=2
def font(size,bold):
    return ImageFont.truetype('/usr/share/fonts/truetype/lato/Lato-'+('Bold' if bold else 'Regular')+'.ttf',size*scale)

def text(x,y,s,size=29,color=ink,bold=False,anchor='lm',width=810):
    face=font(size,bold)
    assert pen.textlength(s,font=face)<=width*scale,(s,pen.textlength(s,font=face)/scale,width)
    pen.text((x*scale,y*scale),s,fill=color,font=face,anchor=anchor)

def line(x,y,u,v,c=rule,w=2):
    pen.line((x*scale,y*scale,u*scale,v*scale),fill=c,width=w*scale)

def dot(x,y,r,c):
    pen.ellipse(tuple(int(z*scale) for z in (x-r,y-r,x+r,y+r)),fill=c)

def start(h,topic,title,subtitle):
    global img,pen
    img=Image.new('RGB',(900*scale,h*scale),'#FFFFFF')
    pen=ImageDraw.Draw(img)
    text(40,36,topic,23,drug,True)
    text(40,92,title,39,ink,True)
    text(40,146,subtitle,27,muted)
    line(40,184,858,184)

def save(name,source):
    h=img.height//scale
    line(40,h-65,858,h-65)
    text(40,h-32,source,22,muted)
    img.save(Path(name+'.png'),optimize=True)

def center(x,y,s,size=28,c=ink,b=False,w=360):
    text(x,y,s,size,c,b,'mm',w)

start(637,'VENETOCLAX    /    Drug discovery','One extra carbon gave chemists a clue','The same position in two related proteins, shown schematically.')
for y,name,res,n,c in [(248,'BCL-2','Aspartate 103',1,drug),(384,'BCL-XL','Glutamate 96',2,control)]:
    text(40,y,name,34,c,True)
    text(40,y+41,res,25,muted)
    line(303,y+17,382+n*124,y+17,ink,3)
    for i in range(n):
        x=376+i*124
        dot(x,y+17,40,accent if i else c)
        center(x,y+17,'CH₂',27,'white',True)
    center(436+n*124,y+17,'COO⁻',29,ink,True)
text(40,495,'Platelets depend on BCL-XL. The team used this difference',27)
text(40,531,'to design a drug that binds much more tightly to BCL-2.',27)
save('selectivity','Souers et al., Nature Medicine (2013)  •  doi.org/10.1038/nm.3048')

start(802,'VIALE-A    /    431 adults with newly diagnosed AML','Longer survival, more febrile neutropenia','Both groups received azacitidine. The added drug differed.')
for y,title,vals,unit,maxval in [(230,'Median overall survival',(14.7,9.6),' months',16),(489,'Fever with low neutrophil counts',(42,19),'%',50)]:
    text(40,y,title,31,ink,True)
    for i,(name,c,v) in enumerate(zip(['Venetoclax','Placebo'],[drug,control],vals)):
        row=y+65+67*i
        text(40,row,name,27,c,True)
        end=223+v/maxval*490
        line(223,row,end,row,c,29)
        text(end+14,row,f'{v}{unit}',26,ink,True)
    line(223,y+38,223,y+158,muted,2)
    text(223,y+181,'0',23,muted,anchor='mm')
text(40,706,'Neutrophils are white blood cells that help fight infection.',25,muted)
save('viale-a','DiNardo et al., NEJM (2020)  •  doi.org/10.1056/NEJMoa2012971')

start(824,'VIALE-C    /    211 adults with newly diagnosed AML','35 more remissions per 100 people','Both groups received low-dose cytarabine. Rates are rounded.')
for x,name,n,count,c in [(239,'Venetoclax',143,48,drug),(665,'Placebo',68,13,control)]:
    center(x,232,name,33,c,True)
    center(x,272,f'{n} participants',25,muted)
    for i in range(100):
        dot(x+(i%10-4.5)*31,321+31*(i//10),11,c if i<count else '#DBE2E5')
    center(x,652,f'{count} of 100',34,c,True)
text(40,703,'Coloured dots show complete remission, including people',27)
text(40,739,'whose blood counts had not fully recovered.',27)
save('remission','Wei et al., Blood (2020)  •  PMID 32219442  •  CR and CRi combined')

start(886,'VIALE-C    /    Overall survival in 211 adults with AML','The first interval included a tie','Venetoclax vs placebo, both added to low-dose cytarabine.')
def pos(v):
    return 88+720*log(v/.45)/log(1.2/.45)
text(40,228,'Hazard ratio for death and 95% confidence interval',29,ink,True)
for t in [.5,.6,.7,.8,.9,1,1.2]:
    x=pos(t)
    for top in (381,568):
        line(x,top-50,x,top+20,accent if t==1 else rule,3 if t==1 else 1)
    center(x,677,f'{t:.1f}',23,accent if t==1 else muted,t==1)
center(pos(1),276,'Equal hazards',24,accent,True)
for y,name,low,mid,high,months,c in [(381,'Planned analysis',.52,.75,1.07,'7.2 vs 4.1',drug),(568,'Unplanned follow-up',.50,.70,.99,'8.4 vs 4.1',control)]:
    text(40,y-55,name,27,c,True)
    line(pos(low),y,pos(high),y,c,6)
    for val in [low,high]:
        line(pos(val),y-12,pos(val),y+12,c,3)
        center(pos(val),y+35,f'{val:.2f}',24,c,True)
    dot(pos(mid),y,11,c)
    center(pos(mid),y-31,f'{mid:.2f}',26,c,True)
    text(40,y+75,'Median survival, venetoclax vs placebo    '+months+' months',24,ink)
text(40,734,'Below 1 favours venetoclax. The second analysis followed',27)
text(40,771,'the same patients for six more months. The scale is logarithmic.',26)
save('survival','Wei et al. (2020, 2021)  •  PMIDs 32219442, 34599139')

start(720,'REGULATORY DECISIONS    /    Newly diagnosed adult AML','Which drugs could join venetoclax?','Three historical decisions for adults ineligible for intensive therapy.')
for x,s in [(330,'Azacitidine'),(530,'Decitabine'),(747,'Low-dose')]:
    center(x,231,s,27,ink,True)
center(747,264,'cytarabine',27,ink,True)
for y,region,date,allowed in [(330,'US','Oct 2020',[1,1,1]),(425,'EU','May 2021',[1,1,0]),(520,'Australia','Sep 2021',[1,0,1])]:
    line(40,y-44,858,y-44)
    text(40,y-11,region,29,ink,True)
    text(40,y+21,date,23,muted)
    for x,v in zip([330,530,747],allowed):
        center(x,y,'Yes' if v else 'Not listed',27,drug if v else muted,bool(v))
text(40,591,'The applicant withdrew the cytarabine pairing in Europe.',26)
text(40,626,'The US indication also covered adults aged 75 or older.',26)
save('decisions','FDA approval letter (2020)  •  EMA review, p. 130  •  TGA AusPAR, pp. 6, 39')
