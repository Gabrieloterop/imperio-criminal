"""Crear una distribución totalmente estática a partir de npm run build."""
from pathlib import Path
import re,shutil,base64
dist=Path("dist")
out=Path('paquete')
out.mkdir(exist_ok=True)
for folder in ['Imperio_Criminal','PUBLICAR_WEB']:
 dest=out/folder
 dest.mkdir(exist_ok=True)
 extra={x.name for x in dest.iterdir()}-{x.name for x in dist.iterdir()}-({'vesper.py','JUGAR_PORTATIL.cmd','JUGAR.cmd'} if folder=='Imperio_Criminal' else set())
 if extra:raise RuntimeError('Usa un destino limpio. Se encontraron archivos adicionales '+str(extra))
 for f in dist.iterdir():
  if f.is_file():shutil.copyfile(f,dest/f.name)
if (out/'Imperio_Criminal').exists():
 for source in Path("windows").iterdir():
  if source.suffix=='.cmd':(out/'Imperio_Criminal'/source.name).write_bytes(source.read_text(encoding='utf-8').replace('\n','\r\n').encode('ascii'))
  if source.suffix=='.py':shutil.copyfile(source,out/'Imperio_Criminal'/source.name)
s=(dist/'index.html').read_text(encoding='utf-8')
s=re.sub('<link rel="manifest"[^>]+>','',s)
s=re.sub('<link rel="(?:icon|apple-touch-icon)" href="([^"]+)">',lambda m:'<link rel="icon" href="data:image/png;base64,'+base64.b64encode((dist/m[1]).read_bytes()).decode()+'">',s)
s=re.sub('<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(dist/m[1]).read_text(encoding='utf-8')+'</style>',s)
def inline(m):
 js=(dist/m[1]).read_text(encoding='utf-8')
 assert '</script' not in js.lower()
 return '<script>\n'+js+'\n</script>'
s=re.sub('<script (?:defer )?src="([^"]+)"></script>',inline,s)
s=s.replace('</html>','<!--\n'+(dist/'LICENCIAS.txt').read_text(encoding='utf-8')+'\n-->\n</html>')
(out/'Imperio_Criminal_3_Portatil.html').write_text(s,encoding='utf-8',newline='\n')
