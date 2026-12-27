"""Read the sample output independently from the JavaScript implementation."""
from openpyxl import load_workbook
from pathlib import Path
import sys
w=load_workbook(Path(sys.argv[1]) if len(sys.argv)>1 else Path('examples/Result.xlsx'))
s=w['TF-08']
assert len(s._images)==9
assert {im.anchor._from.col for im in s._images}==set(range(9))
assert s['H11'].value=='⅓ اینچ' and s['I11'].value=='⅓ بوصة'
assert s['B7'].value=='3 Stufen'
assert s['B14'].value=='Wählen Sie eine Stufe.'
assert all(s[c].alignment.readingOrder==2 for c in ['I11','H11'])
assert '\n2. ' in s['I15'].value
assert not s['B16'].value
assert s.freeze_panes=='B2'
print('Workbook checks passed.')
