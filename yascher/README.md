# «Гетто ящер»

Вертикальный мини-сериал про Majestic RP, 1080×1920, около 75 секунд на серию.

| Файл | Что внутри |
| --- | --- |
| `world.js` | улица, персонажи, велик, свет «до» и «после» |
| `ui.js` | субтитры, плашки, телефон с ботом |
| `ep1/words.py` | реплики и время каждого слова из ElevenLabs |
| `ep1/scenes.js` | кадры и звуковые метки серии |
| `timeline.py` | собирает диалог из дублей |
| `audio.py` | музыка, эффекты и сведение, всё синтезируется здесь |

Сборка из папки `yascher` (нужны `npm i` и `pip install numpy scipy pillow`):

```bash
python3 timeline.py ep1
EP=ep1 node render.js sfx && python3 audio.py ep1
EP=ep1 FPS=60 node render.js segments 0:1140 1140:2280 2280:3420 3420:4596
./finish.sh ep1 yascher_ep1
```
