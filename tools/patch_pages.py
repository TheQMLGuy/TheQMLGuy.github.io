"""Make debate pages part of the site: site nav in the masthead, shared persisted theme."""
import re, sys, glob
INIT = '<script>(function(){var t=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t);})();</script>'
TOGGLE_OLD = re.compile(r"function toggleTheme\(\)\{\s*var el=document.documentElement;\s*el.setAttribute\('data-theme', el.getAttribute\('data-theme'\)==='dark'\?'light':'dark'\);\s*\}")
TOGGLE_NEW = "function toggleTheme(){\n    var el=document.documentElement, t=el.getAttribute('data-theme')==='dark'?'light':'dark';\n    el.setAttribute('data-theme', t); localStorage.setItem('theme', t);\n  }"
SITE = '<a href="/">TheQMLGuy</a> &middot; <a href="/knowledge-base/">Knowledge Base</a> &middot; '
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    if INIT not in s:
        s = s.replace('<head>\n', '<head>\n' + INIT + '\n', 1)
    s = TOGGLE_OLD.sub(TOGGLE_NEW, s)
    s = s.replace('<span><a href="index.html">All debates</a>', '<span>' + SITE + '<a href="index.html">All debates</a>', 1) if SITE not in s else s
    if p.endswith('/index.html') and SITE not in s:
        s = re.sub(r'(<div class="masthead__sub">\s*<span>)', r'\1' + SITE.replace(' &middot; ', ' &middot; ', 2), s, count=1)
    open(p, 'w', encoding='utf-8').write(s)
    print(p, INIT in s, 'localStorage.setItem' in s, SITE in s)
