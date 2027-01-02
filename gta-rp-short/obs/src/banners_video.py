"""Replaces the two drawn banners by one ready video «Баннеры» right above the goal bar, and gives OBS a high process priority. Refuses to run during a stream or a recording."""
import json, os, re, shutil, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from add_chat import live
OLD = ('Баннер Majestic', 'Баннер бота')


def patch(d, src):
    """src = the ready source «Баннеры». In every scene the first old banner gives its layer to the video, the second one goes away"""
    if not any(s['name'] == src['name'] for s in d['sources']): d['sources'].append(src)
    n = 0
    for s in d['sources']:
        if s['id'] != 'scene': continue
        items = s['settings'].get('items', []); old = [i for i in items if i['name'] in OLD]
        if not old: continue
        goal = next((i for i in items if i['name'] == 'Сбор'), None); x, y = (goal['pos']['x'], goal['pos']['y'] - 200) if goal else (1464.0, 300.0)
        new = {k: v for k, v in old[0].items() if k not in ('source_uuid', 'pos_rel', 'scale_rel', 'bounds_rel', 'scale_ref')}
        new.update(name=src['name'], visible=True, pos={'x': x, 'y': max(0.0, y)}, scale={'x': .5, 'y': .5}, crop_left=0, crop_top=0, crop_right=0, crop_bottom=0)
        s['settings']['items'] = [new if i is old[0] else i for i in items if i is old[0] or i['name'] not in OLD]; n += 1
    d['sources'] = [s for s in d['sources'] if s['name'] not in OLD]
    return n


def priority(ini):
    nl = '\r\n' if '\r\n' in ini else '\n'
    if re.search(r'^ProcessPriority=', ini, re.M): return re.sub(r'^ProcessPriority=[^\r\n]*', 'ProcessPriority=High', ini, flags=re.M)
    return ini.replace('[General]', '[General]' + nl + 'ProcessPriority=High', 1) if '[General]' in ini else '[General]' + nl + 'ProcessPriority=High' + nl + ini


def main():
    dst, obs = r'C:\wildez-obs', r'C:\Program Files\obs-studio\bin\64bit\obs64.exe'; cfg = os.path.join(os.environ['APPDATA'], 'obs-studio'); logs = os.path.join(cfg, 'logs'); col, ini = os.path.join(cfg, 'basic', 'scenes', 'WILDEZ.json'), os.path.join(cfg, 'global.ini')
    newest = lambda: max((os.path.join(logs, f) for f in os.listdir(logs)), key=os.path.getmtime)
    run = lambda: b'obs64.exe' in subprocess.run(['tasklist', '/fi', 'imagename eq obs64.exe', '/nh'], capture_output=True).stdout.lower()
    if run():
        if live(open(newest(), encoding='utf-8', errors='replace').read()): return 'stream or recording is running, nothing changed'
        subprocess.run(['taskkill', '/im', 'obs64.exe'], capture_output=True)
        for _ in range(50):
            if not run(): break
            time.sleep(.5)
        else: return 'OBS did not close, nothing changed'
    for f in ('banners.webm', 'chat.html', 'chat_settings.js'): shutil.copyfile(os.path.join(HERE, f), os.path.join(dst, f))
    for f in (col, ini): shutil.copyfile(f, f + '.before-video')
    d = json.load(open(col, encoding='utf-8-sig')); n = patch(d, json.load(open(os.path.join(HERE, 'banners.json'), encoding='utf-8')))
    with open(col + '.new', 'w', encoding='utf-8') as f: json.dump(d, f, ensure_ascii=False)
    os.replace(col + '.new', col)
    bom = open(ini, 'rb').read(3) == b'\xef\xbb\xbf'; raw = open(ini, encoding='utf-8-sig', newline='').read(); open(ini, 'w', encoding='utf-8-sig' if bom else 'utf-8', newline='').write(priority(raw))
    subprocess.Popen([obs, '--collection', 'WILDEZ', '--profile', 'WILDEZ'], cwd=os.path.dirname(obs)); time.sleep(20)
    shutil.copyfile(newest(), os.path.join(HERE, 'obs-log.txt')); return f'done, scenes: {n}; OBS running: {run()}'


if __name__ == '__main__':
    try: r = main()
    except Exception as e: r = f'error {type(e).__name__}: {e}'
    open(os.path.join(HERE, 'video.log'), 'w', encoding='utf-8').write(r)
