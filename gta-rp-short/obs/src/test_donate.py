"""Shows a test donation in OBS: no money, not counted in the goal."""
import os, time
p = r'C:\wildez-obs\donate_test.js'
with open(p + '.tmp', 'w', encoding='utf-8') as f: f.write('testDonation({id:"test-%d",username:"Тестовый донат",amount_main:500});' % time.time())
os.replace(p + '.tmp', p)
