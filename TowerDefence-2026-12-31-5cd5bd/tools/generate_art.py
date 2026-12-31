# usage, from the project folder: python tools/generate_art.py art-src/jobs.json [name ...]
# Makes each missing sheet with Codex CLI and saves it in art-src/raw. Finished sheets are skipped, so rerun it after a usage limit.
import subprocess,sys,json,os,glob,shutil,concurrent.futures as cf
STYLE=("Match the art style of Image 1 (the reference scene) exactly: premium casual mobile tower-defense game art, vibrant glossy polished 2D cartoon, "
"thick clean dark outlines, soft glossy shading with bright highlights, rounded shapes, rich saturated colour. Take only the STYLE from the reference; character designs must be original, "
"not resembling characters of any existing game. No text, letters, numbers, watermark, or signature. ")
def sheet(cols,rows): return (f"Sprite sheet: exactly {cols} columns x {rows} rows of equal cells, {cols*rows} poses total. Same single character in every cell, identical design, identical scale, identical 3/4 camera, "
"feet/base on the same baseline within each row, centred in its cell, with wide empty gaps between poses; nothing touches or overlaps a neighbouring cell or the image edge. No grid lines, no borders, no ground, no cast shadow. Genuinely transparent background with real alpha. ")
def run(job):
    name,prompt,refs=job['name'],job['prompt'],job.get('refs',['art-src/ref.png'])
    out=f'art-src/raw/{name}.png'
    if os.path.exists(out): return name,'exists'
    full=("Use the built-in image_gen tool exactly once to create one image (use the attached images as references). Do not run shell commands, do not write code, do not save or copy files; just generate, then reply DONE.\n\n"
      +STYLE+(sheet(*job['grid']) if 'grid' in job else '')+prompt)
    cmd=(['cmd','/c'] if os.name=='nt' else [])+['codex','exec','--json','--skip-git-repo-check','-s','read-only','-c','model_reasoning_effort="low"']
    for r in refs: cmd+=['-i',r]
    cmd+=['-']
    p=subprocess.run(cmd,input=full,capture_output=True,text=True,encoding='utf8',timeout=1200)
    open(f'art-src/logs/{name}.txt','w',encoding='utf8').write(p.stdout+'\n---ERR\n'+p.stderr)
    tid=None
    for l in p.stdout.splitlines():
        try:
            j=json.loads(l)
            if j.get('type')=='thread.started': tid=j['thread_id']
        except Exception: pass
    f=sorted(glob.glob(os.path.expanduser(f'~/.codex/generated_images/{tid}/*')),key=os.path.getmtime) if tid else []
    if not f: return name,'FAILED '+p.stdout[-300:]
    shutil.copy(f[-1],out); return name,'ok'
if __name__=='__main__':
    os.makedirs('art-src/logs',exist_ok=True)
    jobs=json.load(open(sys.argv[1],encoding='utf8')); only=sys.argv[2:]
    if only: jobs=[j for j in jobs if j['name'] in only]
    with cf.ThreadPoolExecutor(2) as ex:
        for r in ex.map(run,jobs): print(*r,flush=True)
