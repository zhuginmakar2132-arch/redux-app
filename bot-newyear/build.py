"""Собирает theme.html из theme.src.html и картинок art/*.webp."""
import base64, pathlib
d = pathlib.Path(__file__).parent; s = (d / 'theme.src.html').read_text('utf-8')
for n in ('tree', 'sprig'):
    s = s.replace('@@%s@@' % n, 'data:image/webp;base64,' + base64.b64encode((d / 'art' / (n + '.webp')).read_bytes()).decode())
(d / 'theme.html').write_text(s.replace('@@lamps@@', (d / 'art' / 'lamps.json').read_text()), 'utf-8')
