from pathlib import Path
import xlsxwriter
p=Path(__file__).resolve().parent
rows=[r.replace('\\n','\n').split('|') for r in (p/'data.txt').read_text('utf8').splitlines()]
assert all(len(r)==9 for r in rows)
for ref in (True,False):
 b=xlsxwriter.Workbook(p/('Reference.xlsx' if ref else 'Tower.xlsx'))
 s=b.add_worksheet('TF-08')
 head=b.add_format(dict(bg_color='#16447D',font_color='white',bold=True,valign='vcenter',align='center'))
 fmts=[b.add_format(dict(bg_color=('#F0F6FF' if i%2 else '#FFFFFF'),text_wrap=True,reading_order=2 if i>1 else 1,align='right' if i>1 else 'left',valign='vcenter',indent=1,font_size=13 if i>1 else 11)) for i in range(4)]
 s.freeze_panes(1,1);s.set_column(0,8,30);s.hide_gridlines(2)
 for i,row in enumerate(rows):
  s.set_row(i,30 if i==0 else 64 if i==14 else 42)
  for j,v in enumerate(row):
   if ref and i==13 and j==1:v='1. Wählen Sie eine Stufe.\n2. Drücken Sie die Taste erneut.'
   if not ref and i and j:
    v={(6,1):'4 Stufen',(10,7):'⅓"',(10,8):'⅓"',(5,2):'Vitesse du ventilateur',(3,5):'Remote control'}.get((i,j),'')
   s.write(i,j,v,head if not i else fmts[i%2+2*(j>=7)])
 if not ref:
  s.write(15,0,'Panel light',fmts[1]);s.set_row(15,40)
  for j in range(1,9):s.write_blank(15,j,None,fmts[1+2*(j>=7)])
  s.set_row(16,120);s.insert_image('A17',str(p/'fan.png'),{'x_scale':.56,'y_scale':.56,'x_offset':55,'y_offset':12,'description':'TF-08 illustration'})
 b.close()

