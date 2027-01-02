#!/bin/sh
# Background (only if missing), pages, installer, then obs/WILDEZ_OBS.zip
set -e; cd "$(dirname "$0")/../.."; mkdir -p obs/wildez-obs; [ -s obs/wildez-obs/bg.mp4 ] || node obs/src/bg_render.js; python3 obs/src/build.py; [ -s obs/wildez-obs/banners.webm ] || { T=$(mktemp -d); node obs/src/banner_video.js "$T"; rm -rf "$T"; }
python3 - <<'P'
import zipfile,os
z=zipfile.ZipFile('obs/WILDEZ_OBS.zip','w',zipfile.ZIP_DEFLATED); z.write('obs/INSTALL.bat','INSTALL.bat')
z.write('obs/src/add_chat.py','add_chat.py'); z.write('obs/src/update_obs.py','update_obs.py'); z.write('obs/src/test_donate.py','test_donate.py')
for f in sorted(os.listdir('obs/wildez-obs')): z.write('obs/wildez-obs/'+f,'wildez-obs/'+f)
P
