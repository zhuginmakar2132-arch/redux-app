"""Ставит новогоднюю тему в index.html мини-приложения или убирает её.
python apply.py ПУТЬ/webapp/app/index.html            поставить (повторный запуск обновит)
python apply.py ПУТЬ/webapp/app/index.html --remove   убрать"""
import pathlib, re, sys
f = pathlib.Path(sys.argv[1]); raw = f.read_bytes(); crlf = b'\r\n' in raw; s = raw.decode('utf-8').replace('\r\n', '\n')
s = re.sub(r'<!-- NEWYEAR:START.*?NEWYEAR:END -->\n', '', s, flags=re.S)
if '--remove' not in sys.argv:
    assert s.count('</body>') == 1, 'в файле должен быть ровно один </body>'
    s = s.replace('</body>', pathlib.Path(__file__).with_name('theme.html').read_text('utf-8') + '</body>')
f.write_bytes((s.replace('\n', '\r\n') if crlf else s).encode('utf-8')); print('ok')
