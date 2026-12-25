"""Build the on-device assistant: its search index and its two pages (public/assistant/).

    python3 tools/build_assistant.py .

The pages are plain HTML outside the Astro router (like the debates), so the model, its worker and
its cache stay on one page; the navigation and footer come from codex_parts.py, so they match.
"""
import os, re, subprocess, sys

SITE = sys.argv[1] if len(sys.argv) > 1 else '.'
sys.path.insert(0, os.path.join(SITE, 'tools'))
from codex_parts import nav, FOOT, hero_door  # noqa: E402

subprocess.run([sys.executable, os.path.join(SITE, 'tools/build_assistant_index.py'), SITE], check=True)

head = open(os.path.join(SITE, 'tools/page-head.html'), encoding='utf-8').read()
head = re.sub(r'<title>.*?</title>\n', '', head)
head = re.sub(r'<style>\s*</style>\n?', '', head)
VERB = 'ask'
for name, out, note in [('index.html', 'public/assistant/index.html', 'Runs on your device.'),
                        ('how-it-works.html', 'public/assistant/how-it-works/index.html', 'Measured as you read.')]:
    page = open(os.path.join(SITE, 'tools/assistant', name), encoding='utf-8').read()
    page = (page.replace('{{HEAD}}', head.rstrip())
                .replace('{{NAV}}', nav(active=None))
                .replace('{{FOOT}}', FOOT)
                .replace('{{DOOR}}', hero_door(VERB, 'gilt', note)))
    path = os.path.join(SITE, out)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(page)
    print('assistant page ->', path)
