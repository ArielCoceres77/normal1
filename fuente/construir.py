import subprocess, pathlib, base64
subprocess.run(['npx','esbuild','main.js','--bundle','--minify','--format=iife','--target=es2020','--outfile=bundle.js','--log-level=warning'],check=True)
b=pathlib.Path('bundle.js').read_text().replace('</script','<\\/script')
F=[('EMA Titulo','anton-latin-400-normal',400,'normal'),('EMA Grito','montserrat-latin-800-normal',800,'normal'),('EMA Grito','montserrat-latin-900-normal',900,'normal'),('EMA Texto','nunito-latin-700-normal',700,'normal'),('EMA Texto','nunito-latin-800-normal',800,'normal'),('EMA Texto','nunito-latin-900-normal',900,'normal')]
css=''.join("@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2');font-weight:%d;font-style:%s;font-display:block}\n"%(f,base64.b64encode(pathlib.Path('fuentes/'+a+'.woff2').read_bytes()).decode(),w,st) for f,a,w,st in F)
h=pathlib.Path('plantilla.html').read_text().replace('/*FUENTES*/',css).replace('/*BUNDLE*/',b)
pathlib.Path('salida').mkdir(exist_ok=True); pathlib.Path('salida/index.html').write_text(h); print(len(h)//1024,'KB')
