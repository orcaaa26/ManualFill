from pathlib import Path
import base64
root=Path(__file__).resolve().parent
def read(p):return (root/p).read_text('utf8')
def b(p):return base64.b64encode((root/p).read_bytes()).decode()
s=read('src/index.html')
for tag,value in [('CSS',read('src/style.css')),('ART',b('src/fan.svg')),('BOOK',read('src/book.js')),('APP',read('src/app.js')),('INPUT',b('examples/Tower.xlsx')),('REF',b('examples/Reference.xlsx'))]:
 s=s.replace('@@'+tag+'@@',value)
(root/'ManualFill.html').write_text(s,'utf8')

