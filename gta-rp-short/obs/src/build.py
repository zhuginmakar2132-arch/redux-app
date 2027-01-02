"""Builds the OBS pack: self-contained browser sources, scene collection, profile, installer. python3 obs/src/build.py [folder] -> obs/wildez-obs
The folder is where the files live on the streaming PC (the paths in the scene collection need it)."""
import base64, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '../..'); O = os.path.join(R, 'obs/wildez-obs'); DIR = sys.argv[1] if len(sys.argv) > 1 else 'C:/wildez-obs'; os.makedirs(O, exist_ok=True)
b64 = lambda f: 'data:font/woff2;base64,' + base64.b64encode(open(f'{R}/banner/fonts/{f}', 'rb').read()).decode()
# ---- banners take turns: one runs 11 s, 10 s of nothing, the other runs, 10 s of nothing. Both pages follow the PC clock, so they never overlap
src = open(f'{R}/banner/banner.html', encoding='utf-8').read()
fonts = {f: b64(f) for f in os.listdir(f'{R}/banner/fonts') if f.endswith('woff2')}
src = re.sub(r"src:url\(fonts/montserrat-\$\{s\}-\$\{w\}-\$\{y\}\.woff2\)", "src:url(${FONT[`montserrat-${s}-${w}-${y}.woff2`]})", src); assert 'FONT[' in src
a = 'const F = (px, w = 500, i = \'\') => `${i} ${w} ${px}px M`'; assert a in src; src = src.replace(a, 'const F = (px, w = 500, i = \'\') => `${i} ${w === 500 ? 800 : w} ${px}px M`')
for c in ("'rgba(255,31,102,.5)'", "'rgba(255,31,102,.45)'"):
    assert src.count(c) == 1; src = src.replace(c, "'transparent'")
for v, shift in (('majestic', 0), ('bot', 1)):
    boot = f"""<script>const FONT={json.dumps(fonts)};
window.OBS={{v:'{v}',shift:{shift},run(){{const c=document.getElementById('c'),s=innerWidth/800;c.style.cssText=`position:absolute;width:${{1080*s}}px;height:${{1920*s}}px;left:${{-140*s}}px;top:${{-90*s}}px;transform-origin:${{540*s}}px ${{290*s}}px;transform:translateY(${{-25*s}}px) scale(1.25);`;const GAP=10,ONE=DUR+GAP,ALL=ONE*2;
(function tick(){{const n=(Date.now()/1000+ALL-this.shift*ONE)%ALL,g=.5-.5*Math.cos(n*Math.PI/1.1),on=n<DUR;c.style.visibility=on?'visible':'hidden';if(on)renderAt(n);c.style.filter=`drop-shadow(0 0 ${{.9*s}}px #0d0610) drop-shadow(0 0 ${{.9*s}}px #0d0610) drop-shadow(0 ${{1.5*s}}px ${{2.5*s}}px rgba(13,6,16,.8)) drop-shadow(0 0 ${{(3+4*g)*s}}px rgba(255,31,102,${{.25+.3*g}}))`;requestAnimationFrame(()=>tick.call(this))}}).call(this)}}}};</script>"""
    h = src.replace('style="margin:0;background:#9aa3b5"', 'style="margin:0;background:transparent;overflow:hidden"').replace('<script>\n// Animated', boot + '\n<script>\n// Animated', 1); assert 'window.OBS={' in h
    open(f'{O}/banner_{v}.html', 'w', encoding='utf-8').write(h)
# ---- full-screen scenes: text over the night drive
css = ''.join(f"@font-face{{font-family:M;font-weight:{w};font-style:{y};src:url({fonts[f'montserrat-{s}-{w}-{y}.woff2']});unicode-range:{'U+0400-045F' if s == 'cyrillic' else 'U+0000-00FF,U+2000-206F,U+2212'}}}" for s in ('cyrillic', 'latin') for w, y in (('500', 'normal'), ('800', 'normal'), ('800', 'italic')))
for n, big, small in (('start', 'СКОРО<br>НАЧНЁМ', 'Стрим вот-вот начнётся'), ('break', 'ПЕРЕРЫВ', 'Вернусь через пару минут'), ('end', 'ВСЕМ<br>ПОКА', 'Спасибо, что смотрели')):
    open(f'{O}/{n}.html', 'w', encoding='utf-8').write(f"""<!DOCTYPE html><meta charset="utf-8"><style>{css}
body{{margin:0;width:1920px;height:1080px;overflow:hidden;font-family:M;color:#fff;background:linear-gradient(90deg,rgba(8,7,26,.86),rgba(8,7,26,.6) 38%,rgba(8,7,26,0) 62%)}}
main{{position:absolute;left:110px;top:0;height:1080px;display:flex;flex-direction:column;justify-content:center}}
h1{{font:italic 800 148px/.98 M;margin:0;letter-spacing:-.02em}}p{{font:500 44px M;margin:34px 0 0}}i.d{{display:inline-block;width:.3em;animation:d 1.5s infinite}}i.d:nth-of-type(2){{animation-delay:.25s}}i.d:nth-of-type(3){{animation-delay:.5s}}@keyframes d{{0%,60%,100%{{opacity:.15}}30%{{opacity:1}}}}
div{{margin-top:84px;font:500 34px M}}b{{display:inline-block;background:#ff1f66;border-radius:14px;padding:12px 30px;font:800 74px M;margin:14px 0 16px;animation:p 3.2s infinite}}@keyframes p{{0%,70%,100%{{box-shadow:0 0 0 0 rgba(255,31,102,.7)}}90%{{box-shadow:0 0 0 22px rgba(255,31,102,0)}}}}</style>
<main><h1>{big}</h1><p>{small}{'' if n == 'end' else '<i class="d">.</i><i class="d">.</i><i class="d">.</i>'}</p><div>Промокод<br><b>WILDEZ</b><br>−20% на одну покупку в @madjreduxbot</div></main>""")
# ---- donations: alert and goal
for n in ('donate_alert.html', 'donate_goal.html', 'chat.html'): open(f'{O}/{n}', 'w', encoding='utf-8').write(open(f'{H}/{n}', encoding='utf-8').read().replace('/*FONTS*/', css))
for n in ('donate_core.js', 'donate_settings.js', 'chat_settings.js', 'socket.io.js'): open(f'{O}/{n}', 'w', encoding='utf-8').write(open(f'{H}/{n}', encoding='utf-8').read())
# ---- scene collection
CSS = 'body { background-color: rgba(0, 0, 0, 0); margin: 0px auto; overflow: hidden; }'
def s(id, name, settings, **k): return {'id': id, 'versioned_id': id, 'name': name, 'settings': settings, 'mixers': 255 if k.get('audio') else 0, 'sync': 0, 'flags': 0, 'volume': k.get('volume', 1.0), 'balance': .5, 'enabled': True, 'muted': k.get('muted', False), 'monitoring_type': 0, 'hotkeys': {}, 'filters': k.get('filters', [])}
web = lambda name, f, w, h: s('browser_source', name, {'is_local_file': True, 'local_file': f'{DIR}/{f}', 'width': w, 'height': h, 'fps_custom': True, 'fps': 60, 'shutdown': False, 'restart_when_active': False, 'css': CSS})
def scene(name, items):
    return s('scene', name, {'custom_size': False, 'id_counter': len(items), 'items': [{'name': n, 'id': i + 1, 'visible': v, 'locked': False, 'rot': 0.0, 'pos': {'x': float(x), 'y': float(y)}, 'scale': dict.fromkeys('xy', {'Баннеры': .5}.get(n, 1.0)), 'align': 5, 'bounds_type': 2 if full else 0, 'bounds_align': 0, 'bounds': {'x': 1920.0 if full else 0.0, 'y': 1080.0 if full else 0.0}, 'crop_left': 0, 'crop_top': 0, 'crop_right': 0, 'crop_bottom': 0, 'scale_filter': 'area' if n == 'Баннеры' else 'disable', 'blend_type': 'normal', 'blend_method': 'default'} for i, (n, x, y, v, full) in enumerate(items)]})
sources = [s('game_capture', 'Игра (захват)', {'capture_mode': 'any_fullscreen', 'capture_cursor': True, 'anti_cheat_hook': True}), s('monitor_capture', 'Весь экран (запасной)', {'capture_cursor': True}),
  s('ffmpeg_source', 'Баннеры', {'is_local_file': True, 'local_file': f'{DIR}/banners.webm', 'looping': True, 'restart_on_activate': False, 'close_when_inactive': False, 'hw_decode': False}),  # banner_video.js makes it from the two pages
  s('ffmpeg_source', 'Фон', {'is_local_file': True, 'local_file': f'{DIR}/bg.mp4', 'looping': True, 'restart_on_activate': False, 'close_when_inactive': True}),
  web('Сбор', 'donate_goal.html', 440, 130), web('Донаты', 'donate_alert.html', 760, 260), web('Чат', 'chat.html', 336, 392),
  *[web(n, f, 1920, 1080) for n, f in (('Текст: старт', 'start.html'), ('Текст: перерыв', 'break.html'), ('Текст: конец', 'end.html'))]]
full = lambda t: [('Фон', 0, 0, True, True), (t, 0, 0, True, True), ('Сбор', 1920 - 440 - 40, 910, True, False), ('Донаты', 1920 - 760 - 40, 40, True, False), ('Чат', 1920 - 336 - 60, 400, True, False)]
scenes = {'Скоро начнём': full('Текст: старт'), 'Игра': [('Весь экран (запасной)', 0, 0, False, True), ('Игра (захват)', 0, 0, True, True), ('Баннеры', 1920 - 440 - 16, 300, True, False), ('Сбор', 1920 - 440 - 16, 500, True, False), ('Донаты', (1920 - 760) // 2, 214, True, False), ('Чат', 10, 290, True, False)], 'Перерыв': full('Текст: перерыв'), 'Конец': full('Текст: конец')}
flt = lambda id, name, st: s(id, name, st)
json.dump({'name': 'WILDEZ', 'current_scene': 'Скоро начнём', 'current_program_scene': 'Скоро начнём', 'scene_order': [{'name': n} for n in scenes], 'sources': sources + [scene(n, i) for n, i in scenes.items()], 'groups': [], 'transitions': [], 'current_transition': 'Затухание', 'transition_duration': 300, 'preview_locked': False, 'scaling_enabled': False, 'modules': {},
  'DesktopAudioDevice1': s('wasapi_output_capture', 'Звук игры', {'device_id': 'default'}, audio=1, volume=.6),
  'AuxAudioDevice1': s('wasapi_input_capture', 'Микрофон', {'device_id': 'default'}, audio=1, filters=[flt('noise_suppress_filter_v2', 'Шумоподавление', {'method': 'rnnoise'}), flt('compressor_filter', 'Компрессор', {'ratio': 4.0, 'threshold': -20.0, 'attack_time': 6, 'release_time': 80, 'output_gain': 4.0}), flt('limiter_filter', 'Лимитер', {'threshold': -3.0, 'release_time': 60})])}, open(f'{O}/scenes.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(f'{O}/basic.ini', 'w', newline='\r\n').write('[General]\nName=WILDEZ\n\n[Video]\nBaseCX=1920\nBaseCY=1080\nOutputCX=1920\nOutputCY=1080\nFPSType=0\nFPSCommon=60\nScaleType=bicubic\n\n[Output]\nMode=Simple\n\n[SimpleOutput]\nVBitrate=6000\nABitrate=160\n')
json.dump({'type': 'rtmp_common', 'settings': {'service': 'Twitch', 'server': 'auto', 'key': ''}}, open(f'{O}/service.json', 'w'))
# ---- installer: adds a collection and a profile named WILDEZ, touches nothing else
bat = r'''@echo off
chcp 866 >nul
title OBS: установка сцен WILDEZ
set "SRC=%~dp0wildez-obs"
set "DST=C:\wildez-obs"
set "CFG=%APPDATA%\obs-studio\basic"
if not exist "%SRC%\scenes.json" (
  echo Сначала распакуйте архив: правая кнопка, "Извлечь все". Потом запустите этот файл из папки.
  pause
  exit /b 1
)
tasklist /fi "imagename eq obs64.exe" 2>nul | find /i "obs64.exe" >nul
if not errorlevel 1 (
  echo OBS сейчас открыт. Закройте его и запустите этот файл ещё раз.
  pause
  exit /b 1
)
if not exist "%DST%" mkdir "%DST%"
copy /y "%SRC%\*.html" "%DST%\" >nul
if errorlevel 1 goto fail
copy /y "%SRC%\donate_core.js" "%DST%\donate_core.js" >nul
if errorlevel 1 goto fail
copy /y "%SRC%\socket.io.js" "%DST%\socket.io.js" >nul
if errorlevel 1 goto fail
if not exist "%DST%\donate_settings.js" copy /y "%SRC%\donate_settings.js" "%DST%\donate_settings.js" >nul
if errorlevel 1 goto fail
if not exist "%DST%\chat_settings.js" copy /y "%SRC%\chat_settings.js" "%DST%\chat_settings.js" >nul
if errorlevel 1 goto fail
copy /y "%SRC%\bg.mp4" "%DST%\bg.mp4" >nul
if errorlevel 1 goto fail
copy /y "%SRC%\banners.webm" "%DST%\banners.webm" >nul
if errorlevel 1 goto fail
if not exist "%CFG%\scenes" mkdir "%CFG%\scenes"
if not exist "%CFG%\profiles\WILDEZ" mkdir "%CFG%\profiles\WILDEZ"
if exist "%CFG%\scenes\WILDEZ.json" copy /y "%CFG%\scenes\WILDEZ.json" "%CFG%\scenes\WILDEZ.json.old" >nul
copy /y "%SRC%\scenes.json" "%CFG%\scenes\WILDEZ.json" >nul
if errorlevel 1 goto fail
if not exist "%CFG%\profiles\WILDEZ\service.json" copy /y "%SRC%\service.json" "%CFG%\profiles\WILDEZ\service.json" >nul
copy /y "%SRC%\basic.ini" "%CFG%\profiles\WILDEZ\basic.ini" >nul
if errorlevel 1 goto fail
set "ENC=x264"
if exist "%SystemRoot%\System32\amfrt64.dll" set "ENC=amd"
if exist "%SystemRoot%\System32\nvEncodeAPI64.dll" set "ENC=nvenc"
>>"%CFG%\profiles\WILDEZ\basic.ini" echo StreamEncoder=%ENC%
echo.
echo Готово. Сцены и баннеры добавлены. Кодировщик: %ENC%
echo Ваши прежние сцены на месте: меню "Коллекция сцен".
set "OBS="
for %%P in ("%ProgramFiles%\obs-studio\bin\64bit" "%ProgramFiles(x86)%\Steam\steamapps\common\OBS Studio\bin\64bit") do if exist "%%~P\obs64.exe" set "OBS=%%~P"
if defined OBS (
  start "" /d "%OBS%" "%OBS%\obs64.exe" --collection "WILDEZ" --profile "WILDEZ"
) else (
  echo OBS не найден. Установите его с obsproject.com, откройте и выберите коллекцию сцен и профиль WILDEZ.
)
pause
exit /b 0
:fail
echo Не получилось скопировать файлы. Пришлите фото этого окна.
pause
exit /b 1
'''
open(f'{R}/obs/INSTALL.bat', 'wb').write(bat.replace('\n', '\r\n').encode('cp866', errors='strict'))
