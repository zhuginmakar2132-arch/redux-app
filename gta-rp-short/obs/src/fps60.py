"""Sets both banners in the OBS collection WILDEZ to 60 fps. Refuses to run during a stream or a recording; changes nothing else."""
import json, os, shutil, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from add_chat import live


def patch(d):
    n = 0
    for s in d['sources']:
        if s['id'] == 'browser_source' and 'banner_' in s['settings'].get('local_file', ''): s['settings'].update(fps_custom=True, fps=60); n += 1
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
    shutil.copyfile(col, col + '.before-fps'); d = json.load(open(col, encoding='utf-8-sig')); n = patch(d)
    with open(col + '.new', 'w', encoding='utf-8') as f: json.dump(d, f, ensure_ascii=False)
    os.replace(col + '.new', col)
    subprocess.Popen([obs, '--collection', 'WILDEZ', '--profile', 'WILDEZ'], cwd=os.path.dirname(obs)); time.sleep(20)
    shutil.copyfile(newest(), os.path.join(HERE, 'obs-log.txt')); now = json.load(open(col, encoding='utf-8-sig'))
    return f'done, banners: {n}; fps now: {[s["settings"].get("fps") for s in now["sources"] if "banner_" in s["settings"].get("local_file", "")]}; OBS running: {run()}'


if __name__ == '__main__':
    try: r = main()
    except Exception as e: r = f'error {type(e).__name__}: {e}'
    open(os.path.join(HERE, 'fps.log'), 'w', encoding='utf-8').write(r)
