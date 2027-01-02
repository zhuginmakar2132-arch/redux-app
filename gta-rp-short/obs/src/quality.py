"""Puts the crisp banner, goal, donation alert and chat into OBS. Refuses to run during a stream or a recording."""
import json, os, shutil, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from add_chat import live
FILES = ('banners.webm', 'chat.html', 'donate_goal.html', 'donate_alert.html')


def patch(d):
    n = 0
    for s in d['sources']:
        if s['name'] == 'Чат' and s['id'] == 'browser_source': s['settings'].update(width=336, height=392)
        for i in s['settings'].get('items', []) if s['id'] == 'scene' else []:
            if i['name'] == 'Чат' and abs(i['scale']['x'] - .8) < .01: i['scale'] = {'x': 1.0, 'y': 1.0}; i.pop('scale_rel', None); n += 1  # the page itself is now drawn at this size
            if i['name'] == 'Баннеры': i['scale_filter'] = 'area'; n += 1
    return n


def main():
    obs = r'C:\Program Files\obs-studio\bin\64bit\obs64.exe'; cfg = os.path.join(os.environ['APPDATA'], 'obs-studio'); logs = os.path.join(cfg, 'logs'); col = os.path.join(cfg, 'basic', 'scenes', 'WILDEZ.json')
    newest = lambda: max((os.path.join(logs, f) for f in os.listdir(logs)), key=os.path.getmtime)
    run = lambda: b'obs64.exe' in subprocess.run(['tasklist', '/fi', 'imagename eq obs64.exe', '/nh'], capture_output=True).stdout.lower()
    if run():
        if live(open(newest(), encoding='utf-8', errors='replace').read()): return 'LIVE: stream or recording is running, nothing changed'
        subprocess.run(['taskkill', '/im', 'obs64.exe'], capture_output=True)
        for _ in range(50):
            if not run(): break
            time.sleep(.5)
        else: return 'OBS did not close, nothing changed'
    for f in FILES: shutil.copyfile(os.path.join(HERE, f), os.path.join(r'C:\wildez-obs', f))
    shutil.copyfile(col, col + '.before-quality'); d = json.load(open(col, encoding='utf-8-sig')); n = patch(d)
    with open(col + '.new', 'w', encoding='utf-8') as f: json.dump(d, f, ensure_ascii=False)
    os.replace(col + '.new', col); subprocess.Popen([obs, '--collection', 'WILDEZ', '--profile', 'WILDEZ'], cwd=os.path.dirname(obs)); time.sleep(15)
    return f'done, items: {n}; OBS running: {run()}'


if __name__ == '__main__':
    try: r = main()
    except Exception as e: r = f'error {type(e).__name__}: {e}'
    open(os.path.join(HERE, 'quality.log'), 'w', encoding='utf-8').write(r)
    print('Готово, OBS обновлён.' if r.startswith('done') else 'Сейчас идёт эфир или запись. Запустите ещё раз, когда закончите.' if r.startswith('LIVE') else 'Не получилось: ' + r); time.sleep(6)
