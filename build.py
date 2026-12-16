from pathlib import Path
import subprocess

root = Path(__file__).resolve().parent
scripts = ['core.js', 'audio.js', 'sprites.js', 'scene.js', 'navigation.js', 'effects.js', 'balance.js', 'saves.js', 'modes.js', 'damage.js', 'player.js', 'enemies.js', 'world.js', 'interface.js', 'menus.js', 'controls.js', 'loop.js']
page = (root / 'page.html').read_bytes()
css = (root / 'style.css').read_bytes()
code = b''.join((root / p).read_bytes() for p in scripts)
if page.count(b'@@GAME@@') != 1 or page.count(b'@@STYLE@@') != 1:
    raise ValueError('Missing or duplicate template marker')
subprocess.run(['node', '--check'], input=code, check=True)
(root / 'index.html').write_bytes(page.replace(b'@@STYLE@@', css).replace(b'@@GAME@@', code))
