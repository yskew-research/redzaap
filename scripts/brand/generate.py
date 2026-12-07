"""Generate the RedZaap logo files.

Writes the SVGs to public/brand and app/icon.svg, and prints the dart path
used by components/BrandMark.tsx (keep the two in sync if you change it).

Usage (from the repo root):
  pip install fonttools brotli
  python3 scripts/brand/generate.py public/brand <path-to-Bricolage-Grotesque-ExtraBold.ttf>
  node scripts/brand/export-png.cjs

The font is Bricolage Grotesque 800 (optical size 96), the site's display
face, from Google Fonts. The wordmark is converted to outlines.
"""
import sys, os, math, shutil
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
INK='#161412'; RED='#D62C1C'; PAPER='#F4F1EA'
font=TTFont(sys.argv[2]); gs=font.getGlyphSet(); cmap=font.getBestCmap(); upm=font['head'].unitsPerEm
def text_path(txt,size,x0,base,tr=-0.03):
    pen=SVGPathPen(gs); x=0; sc=size/upm
    for ch in txt:
        g=cmap[ord(ch)]; gs[g].draw(TransformPen(pen,(sc,0,0,-sc,x0+x,base))); x+=gs[g].width*sc+tr*size
    return pen.getCommands(), x-tr*size
# Eight agent darts closing in on a red target ring. Original artwork.
def darts_d():
    W,L,N,R=13,17,0.35,13
    d=''
    for i in range(8):
        a=i*math.pi/4; c,s=math.cos(a),math.sin(a)
        pts=[(0,0),(-W/2,-L),(0,-L*(1-N)),(W/2,-L)]
        pts=[(32+x*c-(y-R)*s, 32+x*s+(y-R)*c) for x,y in pts]
        d+='M'+' L'.join(f'{x:.2f} {y:.2f}' for x,y in pts)+'Z'
    return d
DARTS=darts_d()
RING=dict(cx=32,cy=32,r=5.6,w=4.8)   # outer r 8, hole r 3.2 (transparent)
def mark(ink, red=RED):
    return (f'<path d="{DARTS}" fill="{ink}"/>'
            f'<circle cx="32" cy="32" r="{RING["r"]}" fill="none" stroke="{red}" stroke-width="{RING["w"]}"/>')
def svg(w,h,body,label='RedZaap'):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" role="img" aria-label="{label}"><title>{label}</title>{body}</svg>\n'
cmds,tw=text_path('redzaap',50,80,46)
LW=round(84+tw)
def tile(bg=INK, fg=PAPER):
    return f'<rect width="64" height="64" rx="14" fill="{bg}"/><g transform="translate(32 32) scale(.74) translate(-32 -32)">{mark(fg)}</g>'
files={
 'redzaap-mark.svg': svg(64,64,mark(INK)),
 'redzaap-mark-on-ink.svg': svg(64,64,mark(PAPER)),
 'redzaap-mark-mono.svg': svg(64,64,mark(INK,INK)),
 'redzaap-logo.svg': svg(LW,64,mark(INK)+f'<path d="{cmds}" fill="{INK}"/>'),
 'redzaap-logo-on-ink.svg': svg(LW,64,mark(PAPER)+f'<path d="{cmds}" fill="{PAPER}"/>'),
 'redzaap-app-icon.svg': svg(64,64,tile()),
}
for n,c in files.items(): open(f'{OUT}/{n}','w').write(c)
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
shutil.copy(f'{OUT}/redzaap-app-icon.svg', os.path.join(root,'app','icon.svg'))
print('BrandMark DARTS path:'); print(DARTS)
