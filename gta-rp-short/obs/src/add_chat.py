"""Adds the chat to the OBS on this PC: source «Чат» in every scene and the panel «Чат Twitch» inside OBS. Keeps everything else. Refuses to run during a stream or a recording."""
import json, os, re, shutil, subprocess, sys, time, uuid
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from update_obs import patch
SRC = os.path.join(HERE, 'wildez-obs')


def live(log):
    """Is a stream or a recording running, judging by the OBS log"""
    return any(log.rfind(f'==== {k} Start') > log.rfind(f'==== {k} Stop') for k in ('Streaming', 'Recording'))


def dock(ini, title, url):
    """Adds one custom browser panel to the text of user.ini"""
    nl = '\r\n' if '\r\n' in ini else '\n'; m = re.search(r'^ExtraBrowserDocks=(.*?)\r?$', ini, re.M)
    have = json.loads(m[1]) if m and m[1].strip() else []
    if any(d.get('title') == title for d in have): return ini
    line = 'ExtraBrowserDocks=' + json.dumps(have + [{'title': title, 'url': url, 'uuid': uuid.uuid4().hex}], ensure_ascii=False, separators=(',', ':'))
    if m: return ini[:m.start()] + line + ini[m.start() + len(m[0].rstrip('\r')):]
    if '[BasicWindow]' in ini: return ini.replace('[BasicWindow]', '[BasicWindow]' + nl + line, 1)
    return ini + nl + '[BasicWindow]' + nl + line + nl


def main(channel='wildezmar'):
    dst, obs = r'C:\wildez-obs', r'C:\Program Files\obs-studio\bin\64bit\obs64.exe'; cfg = os.path.join(os.environ['APPDATA'], 'obs-studio'); logs = os.path.join(cfg, 'logs')
    newest = lambda: max((os.path.join(logs, f) for f in os.listdir(logs)), key=os.path.getmtime)
    run = lambda: b'obs64.exe' in subprocess.run(['tasklist', '/fi', 'imagename eq obs64.exe', '/nh'], capture_output=True).stdout.lower()
    if run():
        if live(open(newest(), encoding='utf-8', errors='replace').read()): return 'stream or recording is running, nothing changed'
        subprocess.run(['taskkill', '/im', 'obs64.exe'], capture_output=True)
        for _ in range(50):
            if not run(): break
            time.sleep(.5)
        else: return 'OBS did not close, nothing changed'
    shutil.copyfile(os.path.join(SRC, 'chat.html'), os.path.join(dst, 'chat.html'))
    if not os.path.exists(os.path.join(dst, 'chat_settings.js')): shutil.copyfile(os.path.join(SRC, 'chat_settings.js'), os.path.join(dst, 'chat_settings.js'))
    col, ini = os.path.join(cfg, 'basic', 'scenes', 'WILDEZ.json'), os.path.join(cfg, 'user.ini')
    for f in (col, ini): shutil.copyfile(f, f + '.before-chat')
    new = json.load(open(os.path.join(SRC, 'scenes.json'), encoding='utf-8')); new['sources'] = [s for s in new['sources'] if s['id'] == 'scene' or s['name'] == 'Чат']
    old = json.load(open(col, encoding='utf-8-sig')); added = patch(old, new)
    with open(col + '.new', 'w', encoding='utf-8') as f: json.dump(old, f, ensure_ascii=False)
    os.replace(col + '.new', col)
    raw = open(ini, encoding='utf-8-sig', newline='').read(); bom = open(ini, 'rb').read(3) == b'\xef\xbb\xbf'
    open(ini, 'w', encoding='utf-8-sig' if bom else 'utf-8', newline='').write(dock(raw, 'Чат Twitch', f'https://www.twitch.tv/popout/{channel}/chat?popout='))
    subprocess.Popen([obs, '--collection', 'WILDEZ', '--profile', 'WILDEZ'], cwd=os.path.dirname(obs)); time.sleep(20)
    shutil.copyfile(newest(), os.path.join(HERE, 'obs-log.txt')); shutil.copyfile(col, os.path.join(HERE, 'scenes-now.json'))
    d = [l for l in open(ini, encoding='utf-8-sig') if l.startswith('ExtraBrowserDocks')]; return f'done, added: {", ".join(added) or "nothing"}; panel: {"yes" if d and "popout" in d[0] else "no"}; OBS running: {run()}'


if __name__ == '__main__':
    try: r = main()
    except Exception as e: r = f'error {type(e).__name__}: {e}'
    open(os.path.join(HERE, 'chat.log'), 'w', encoding='utf-8').write(r)
