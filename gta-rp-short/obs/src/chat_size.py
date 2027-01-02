"""Makes the chat on the stream 20% smaller and writes the OBS priority where this version may read it. Refuses to run during a stream or a recording."""
import json, os, shutil, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from add_chat import live
from banners_video import priority


def patch(d, k=.8, w=420):
    n = 0
    for s in d['sources']:
        for i in s['settings'].get('items', []) if s['id'] == 'scene' else []:
            if i['name'] != 'Чат': continue
            old = i['scale']['x']
            if i['pos']['x'] > 960: i['pos']['x'] += w * (old - k)  # on the right side the right edge stays where it was
            i['scale'] = {'x': k, 'y': k}; n += 1
            for f in ('pos_rel', 'scale_rel'): i.pop(f, None)
    return n


def main():
    obs = r'C:\Program Files\obs-studio\bin\64bit\obs64.exe'; cfg = os.path.join(os.environ['APPDATA'], 'obs-studio'); logs = os.path.join(cfg, 'logs'); col = os.path.join(cfg, 'basic', 'scenes', 'WILDEZ.json')
    newest = lambda: max((os.path.join(logs, f) for f in os.listdir(logs)), key=os.path.getmtime)
    run = lambda: b'obs64.exe' in subprocess.run(['tasklist', '/fi', 'imagename eq obs64.exe', '/nh'], capture_output=True).stdout.lower()
    if run():
        if live(open(newest(), encoding='utf-8', errors='replace').read()): return 'stream or recording is running, nothing changed'
        subprocess.run(['taskkill', '/im', 'obs64.exe'], capture_output=True)
        for _ in range(50):
            if not run(): break
            time.sleep(.5)
        else: return 'OBS did not close, nothing changed'
    shutil.copyfile(col, col + '.before-size'); d = json.load(open(col, encoding='utf-8-sig')); n = patch(d)
    with open(col + '.new', 'w', encoding='utf-8') as f: json.dump(d, f, ensure_ascii=False)
    os.replace(col + '.new', col); seen = []
    for name in ('global.ini', 'user.ini'):
        ini = os.path.join(cfg, name); shutil.copyfile(ini, ini + '.before-size'); bom = open(ini, 'rb').read(3) == b'\xef\xbb\xbf'; raw = open(ini, encoding='utf-8-sig', newline='').read()
        seen.append(name + ' had ' + next((l for l in raw.splitlines() if l.startswith('ProcessPriority')), 'none')); open(ini, 'w', encoding='utf-8-sig' if bom else 'utf-8', newline='').write(priority(raw))
    subprocess.Popen([obs, '--collection', 'WILDEZ', '--profile', 'WILDEZ'], cwd=os.path.dirname(obs)); time.sleep(20)
    return f'done, scenes: {n}; OBS running: {run()}; ' + '; '.join(seen)


if __name__ == '__main__':
    try: r = main()
    except Exception as e: r = f'error {type(e).__name__}: {e}'
    open(os.path.join(HERE, 'size.log'), 'w', encoding='utf-8').write(r)
