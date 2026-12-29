#!/usr/bin/env python3
"""PROMPTU Site Guard: revisa el sitio en cada cambio y cada día.
Reglas de archivos al estilo ScreenVeil (tipo real = extensión, nada ejecutable)
y de entrada al estilo JEX (todo bloqueado salvo lo permitido)."""
import json,os,re,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALLOWED_EXT={'.html','.js','.css','.json','.md','.webp','.jpg','.jpeg','.png','.gif','.mp3','.mp4','.woff2','.py','.yml','.txt'}
ALLOWED_SCRIPT_HOSTS={'cloud/index.html':{'https://tally.so'}}
# Aprobado por Stephen (23 dic 2026): estadísticas de visitas de Cloudflare Web Analytics en todas las páginas
ALLOWED_EVERYWHERE={'https://static.cloudflareinsights.com'}
MAGIC={'.webp':[b'RIFF'],'.jpg':[b'\xff\xd8\xff'],'.jpeg':[b'\xff\xd8\xff'],'.png':[b'\x89PNG'],'.gif':[b'GIF8'],
       '.mp3':[b'ID3',b'\xff\xfb',b'\xff\xf3',b'\xff\xf2'],'.woff2':[b'wOF2']}
# Ficha de la app instalable (PWA): solo este archivo, y solo con direcciones del propio sitio
APP_MANIFEST='manifest.webmanifest'
SITE='https://teampromptuai-dev.github.io/'
MAX_MB=60
bad=[]
def check_manifest(p,rel):
    try: m=json.load(open(p,encoding='utf-8'))
    except ValueError: bad.append(f'{rel}: no es un JSON válido'); return
    if not isinstance(m,dict): bad.append(f'{rel}: no es una ficha de app válida'); return
    def urls(v,k=''):
        if isinstance(v,dict):
            for a,b in v.items(): yield from urls(b,a)
        elif isinstance(v,list):
            for b in v: yield from urls(b,k)
        elif isinstance(v,str) and (k in ('src','url','start_url','scope','id','action') or '://' in v or v.startswith('//')): yield v
    for u in urls(m):
        if not (u.startswith(SITE) or (u.startswith('/') and not u.startswith(('//','/\\')))): bad.append(f'{rel}: dirección fuera del sitio {u}')
    for i in m.get('icons') or []:
        src=str(i.get('src','')) if isinstance(i,dict) else ''
        if not os.path.isfile(os.path.join(ROOT,src.replace(SITE,'/',1).lstrip('/'))): bad.append(f'{rel}: falta el ícono {src}')
for dp,dn,fn in os.walk(ROOT):
    dn[:]=[d for d in dn if d not in ('.git',)]
    for f in fn:
        p=os.path.join(dp,f); rel=os.path.relpath(p,ROOT).replace(os.sep,'/')
        if f in ('.nojekyll',): continue
        if rel==APP_MANIFEST: check_manifest(p,rel); continue
        ext=os.path.splitext(f)[1].lower()
        if ext not in ALLOWED_EXT: bad.append(f'{rel}: tipo de archivo no permitido'); continue
        if os.path.getsize(p)>MAX_MB*1024*1024: bad.append(f'{rel}: demasiado grande'); continue
        head=open(p,'rb').read(16)
        if ext in MAGIC and not any(head.startswith(m) for m in MAGIC[ext]): bad.append(f'{rel}: el contenido no coincide con su extensión')
        if ext=='.mp4' and head[4:8]!=b'ftyp': bad.append(f'{rel}: no es un MP4 real')
        if ext=='.webp' and open(p,'rb').read(12)[8:12]!=b'WEBP': bad.append(f'{rel}: no es un WEBP real')
        if ext=='.html':
            s=open(p,encoding='utf-8',errors='replace').read()
            if 'Content-Security-Policy' not in s: bad.append(f'{rel}: falta la política de seguridad (CSP)')
            if re.search(r'\son[a-z]+\s*=\s*["\']',s,flags=re.I): bad.append(f'{rel}: tiene código en atributos (on...=)')
            if re.search(r'javascript:',s,flags=re.I): bad.append(f'{rel}: enlace javascript:')
            for src in re.findall(r'<script[^>]+src\s*=\s*["\']([^"\']+)["\']',s,flags=re.I):
                if src.startswith(('http://','https://','//')):
                    host='/'.join(src.split('/')[:3])
                    if host not in ALLOWED_SCRIPT_HOSTS.get(rel,set()) and host not in ALLOWED_EVERYWHERE: bad.append(f'{rel}: script externo no permitido {host}')
            if re.search(r'<iframe[^>]+src\s*=\s*["\']https?://(?!tally\.so)',s,flags=re.I): bad.append(f'{rel}: iframe externo no permitido')
if bad:
    print('PROMPTU Site Guard: FALLÓ'); [print(' -',b) for b in bad]; sys.exit(1)
print('PROMPTU Site Guard: OK')
