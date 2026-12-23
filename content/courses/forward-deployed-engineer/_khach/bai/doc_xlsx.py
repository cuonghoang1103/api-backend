import re, sys, zipfile
import xml.etree.ElementTree as ET

M = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'

def doc_xlsx(ten):
    """Tệp .xlsx là một gói zip chứa XML. Trả về từng dòng: (số dòng, {cột: giá trị})."""
    with zipfile.ZipFile(ten) as z:
        chung = []
        if 'xl/sharedStrings.xml' in z.namelist():        # Excel cất chữ dùng chung ở đây
            for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(M + 'si'):
                chung.append(''.join(t.text or '' for t in si.iter(M + 't')))
        sheet = ET.fromstring(z.read('xl/worksheets/sheet1.xml'))
    for row in sheet.iter(M + 'row'):
        o = {}
        for c in row.findall(M + 'c'):
            cot, v = re.match('[A-Z]+', c.get('r'))[0], c.find(M + 'v')
            if c.get('t') == 'inlineStr':
                o[cot] = ''.join(t.text or '' for t in c.iter(M + 't'))
            elif v is not None:
                o[cot] = chung[int(v.text)] if c.get('t') == 's' else float(v.text)
        yield int(row.get('r')), o

if __name__ == '__main__':
    dong = list(doc_xlsx(sys.argv[1] if len(sys.argv) > 1 else 'so-cod-tuan-47.xlsx'))
    for so, o in dong[:7] + dong[48:51] + dong[-1:]:
        print(so, list(o.values()))
