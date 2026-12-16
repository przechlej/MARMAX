# wstawia src/odpady.js do magazyn.html (miedzy znacznikami) i ustawia WERSJA
import re, sys
p = 'magazyn.html'; h = open(p, encoding='utf-8').read()
js = open('src/odpady.js', encoding='utf-8').read()
blok = '<!-- ODPADY START -->\n<script>\n' + js + '</script>\n<!-- ODPADY END -->\n'
if '<!-- ODPADY START -->' in h:
    h = re.sub(r'<!-- ODPADY START -->.*?<!-- ODPADY END -->\n', lambda m: blok, h, flags=re.S)
else:
    i = h.rindex('</body>'); h = h[:i] + blok + h[i:]
if len(sys.argv) > 1:
    h = re.sub(r"var WERSJA = '[\d.]+';", "var WERSJA = '%s';" % sys.argv[1], h, count=1)
open(p, 'w', encoding='utf-8').write(h)
print('OK', len(h))
