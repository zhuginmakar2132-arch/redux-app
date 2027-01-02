"""Adds new sources from wildez-obs/scenes.json to the OBS collection WILDEZ that is already on this PC. Keeps everything the user moved or changed.
Files go to C:\\wildez-obs, donate_settings.js only if it is not there yet. Run with OBS closed or open: it asks OBS to close normally."""
import json, os, shutil, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'wildez-obs')


def patch(old, new):
    have = {s['name'] for s in old['sources']}; added = []
    fresh = {s['name']: s for s in new['sources']}
    for n, s in fresh.items():
        if s['id'] != 'scene' and n not in have: old['sources'].append(s); added.append(n)
    for s in old['sources']:
        if s['id'] != 'scene' or s['name'] not in fresh: continue
        st = s['settings']; items = st.setdefault('items', []); names = {i['name'] for i in items}
        for it in fresh[s['name']]['settings']['items']:
            if it['name'] in added and it['name'] not in names:
                nid = max([st.get('id_counter', 0)] + [i['id'] for i in items]) + 1; items.append({**it, 'id': nid}); st['id_counter'] = nid
    return added


def main():
    dst, obs = r'C:\wildez-obs', r'C:\Program Files\obs-studio\bin\64bit\obs64.exe'
    col = os.path.join(os.environ['APPDATA'], 'obs-studio', 'basic', 'scenes', 'WILDEZ.json')
    run = lambda: b'obs64.exe' in subprocess.run(['tasklist', '/fi', 'imagename eq obs64.exe', '/nh'], capture_output=True).stdout.lower()
    if run():
        subprocess.run(['taskkill', '/im', 'obs64.exe'], capture_output=True)
        for _ in range(50):
            if not run(): break
            time.sleep(.5)
        else: return 'OBS did not close, nothing changed'
    for f in os.listdir(SRC):
        if f.endswith(('.html', '.js')) and not (f in ('donate_settings.js', 'chat_settings.js') and os.path.exists(os.path.join(dst, f))): shutil.copyfile(os.path.join(SRC, f), os.path.join(dst, f))
    old = json.load(open(col, encoding='utf-8-sig')); shutil.copyfile(col, col + '.before-donate')
    added = patch(old, json.load(open(os.path.join(SRC, 'scenes.json'), encoding='utf-8')))
    with open(col + '.new', 'w', encoding='utf-8') as f: json.dump(old, f, ensure_ascii=False)
    os.replace(col + '.new', col)
    subprocess.Popen([obs, '--collection', 'WILDEZ', '--profile', 'WILDEZ'], cwd=os.path.dirname(obs)); time.sleep(20)
    logs = os.path.join(os.environ['APPDATA'], 'obs-studio', 'logs'); last = max((os.path.join(logs, f) for f in os.listdir(logs)), key=os.path.getmtime); shutil.copyfile(last, os.path.join(HERE, 'obs-log.txt'))
    return 'done, added: ' + ', '.join(added)


if __name__ == '__main__':
    try: r = main()
    except Exception as e: r = f'error {type(e).__name__}: {e}'
    open(os.path.join(HERE, 'update.log'), 'w', encoding='utf-8').write(r)
