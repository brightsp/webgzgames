"""Renders draw.js to transparent PNGs with headless Edge.  usage: python tools/dev-art/build.py <out_dir>"""
import subprocess,sys,os,glob,re
from concurrent.futures import ThreadPoolExecutor
EDGE=r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
out=os.path.abspath(sys.argv[1]);os.makedirs(out,exist_ok=True)
subprocess.check_call(['node',os.path.join(os.path.dirname(__file__),'draw.js'),out])
def r(f):
    s=open(f,encoding='utf8').read();w,h=re.search(r'width="(\d+)" height="(\d+)"',s).groups();n=os.path.basename(f)[:-4]
    html=f'{out}/{n}.html';open(html,'w',encoding='utf8').write('<body style="margin:0;background:transparent">'+s)
    subprocess.run([EDGE,'--headless=new','--disable-gpu',f'--user-data-dir={out}/prof_{n}','--default-background-color=00000000','--hide-scrollbars',f'--window-size={max(600,int(w))},{max(500,int(h)+120)}',f'--screenshot={out}/{n}.png','file:///'+html.replace('\\','/')],capture_output=True,timeout=90)
    from PIL import Image
    Image.open(f'{out}/{n}.png').convert('RGBA').crop((0,0,int(w),int(h))).save(f'{out}/{n}.png');os.remove(html)
only=sys.argv[2:]
F=[f for f in glob.glob(out+'/*.svg') if not only or os.path.basename(f)[:-4] in only]
with ThreadPoolExecutor(5) as e:list(e.map(r,F))
import shutil
for d in glob.glob(out+'/prof_*'):shutil.rmtree(d,ignore_errors=True)
print(len(F),'rendered')
