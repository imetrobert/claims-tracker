#!/usr/bin/env python3
"""Fail if any inline <script> in index.html has a JavaScript syntax error (run by the change-file robot).
A broken quote or bracket would otherwise blank the whole app after deploy."""
import os, re, subprocess, sys, tempfile
html = open(os.path.join(os.path.dirname(__file__), '..', 'index.html'), encoding='utf-8').read()
bad = 0
for i, m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', html, re.S)):
    attrs, code = m.group(1), m.group(2)
    if 'json' in attrs or not code.strip():
        continue
    ext = '.mjs' if 'module' in attrs else '.js'
    with tempfile.NamedTemporaryFile('w', suffix=ext, delete=False, encoding='utf-8') as f:
        f.write(code)
    r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True)
    os.unlink(f.name)
    if r.returncode:
        bad += 1
        line = html[:m.start()].count('\n') + 1
        print(f'Script block {i + 1} (starts near index.html line {line}) has a syntax error:\n{r.stderr.strip()[-800:]}')
print('OK: index.html scripts parse' if not bad else f'{bad} script block(s) broken')
sys.exit(1 if bad else 0)
