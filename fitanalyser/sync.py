"""Keeps Supabase and the offline index in step with local changes.

A scheduled job (macOS launchd, Windows Task Scheduler) runs this at login
and every 10 minutes; on Linux schedule it with cron. Each run
compares file hashes with the last successful run and only does the work
that changed. Failed steps are retried on the next run.

Usage: python fitanalyser/sync.py [--install | --uninstall]
"""

import hashlib
import json
import os
import plistlib
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AI = ROOT / 'fitanalyser'
STATE, LOCK, LOG = AI / '.sync.json', AI / '.sync.lock', AI / 'sync.log'
WIN = sys.platform == 'win32'
PY = AI / '.venv' / ('Scripts/python.exe' if WIN else 'bin/python')
LABEL = 'com.falgunsinha.portfolio-sync'
TASK = 'PortfolioSync'
PLIST = Path.home() / 'Library' / 'LaunchAgents' / f'{LABEL}.plist'
FUNCS = ROOT / 'supabase' / 'functions'
WATCH = {
    'kb': ['src', 'public/media/docs/cv',
           'fitanalyser/prompt.txt', 'fitanalyser/fit.txt',
           'fitanalyser/build.py', 'fitanalyser/dump.mjs'],
    'db': ['supabase/migrations'],
    'fn': ['supabase/functions'],
}


def say(msg):
    print(f"{time.strftime('%Y-%m-%d %H:%M:%S')} {msg}", flush=True)


def alert(msg):
    """Notify about a failed step (macOS); elsewhere the log is enough."""
    if sys.platform != 'darwin':
        return say(msg)
    text = msg.replace('"', "'")
    note = f'display notification "{text}" with title "Portfolio sync"'
    subprocess.run(['osascript', '-e', note], check=False)


def digest(paths):
    """Hash of the files under the given paths."""
    h = hashlib.sha1()
    for p in paths:
        base = ROOT / p
        files = sorted(base.rglob('*')) if base.is_dir() else [base]
        for f in files:
            if f.is_file() and f.suffix != '.pyc':
                h.update(f.relative_to(ROOT).as_posix().encode())
                h.update(f.read_bytes())
    return h.hexdigest()[:16]


def ref():
    """Supabase project ref from SUPABASE_URL in .env."""
    text = (ROOT / '.env').read_text()
    url = re.search(r'^SUPABASE_URL=(\S+)', text, re.M).group(1)
    return re.search(r'//([a-z0-9]+)\.', url).group(1)


def run(name, cmd, cwd=ROOT):
    """Run one step; True when it succeeds."""
    say(f'{name}...')
    r = subprocess.run(cmd, cwd=cwd, text=True, capture_output=True)
    out = (r.stdout + r.stderr).strip().splitlines()
    for ln in out[-6:]:
        say(f'  {ln}')
    if r.returncode:
        say(f'{name} failed ({r.returncode})')
    return r.returncode == 0


def steps(now, old):
    """Yield (group, ok) for every group whose files changed."""
    npx = [shutil.which('npx') or 'npx', '--yes', 'supabase@latest']
    if now['kb'] != old['kb']:
        yield 'kb', run('Knowledge base', [PY, AI / 'build.py', '--fallback'])
        now['fn'] = digest(WATCH['fn'])
    if now['db'] != old['db']:
        yield 'db', run('Migrations', [
            *npx, 'db', 'push', '--yes', f'--remote={ref()}'])
    if now['fn'] != old['fn']:
        files = [str(f.relative_to(FUNCS)) for f in FUNCS.glob('*/index.ts')]
        deno = shutil.which('deno') or 'deno'
        ok = run('Type check', [
            deno, 'check', '--node-modules-dir=none', *files], FUNCS)
        ok = ok and run('Deploy functions', [
            *npx, 'functions', 'deploy', '--no-verify-jwt', '--use-api',
            '--yes', f'--remote={ref()}'])
        yield 'fn', ok


def sync():
    now = {k: digest(v) for k, v in WATCH.items()}
    if not STATE.exists():
        STATE.write_text(json.dumps(now))
        return say('Baseline recorded; later changes will be synced.')
    old = json.loads(STATE.read_text())
    done, warned = dict(old), old.get('warned', {})
    for group, ok in steps(now, old):
        if ok:
            done[group] = now[group]
            warned.pop(group, None)
        elif warned.get(group) != now[group]:
            warned[group] = now[group]
            alert(f'{group} step failed; see fitanalyser/sync.log')
    done['warned'] = warned
    STATE.write_text(json.dumps(done))


def install_win():
    """Create the Task Scheduler tasks (every 10 minutes and at logon)."""
    cmd = f'"{PY}" "{AI / "sync.py"}"'
    timers = {TASK: ['/sc', 'minute', '/mo', '10'],
              f'{TASK}Login': ['/sc', 'onlogon']}
    for name, when in timers.items():
        r = subprocess.run(['schtasks', '/create', '/f', '/tn', name,
                            '/tr', cmd, *when])
        if r.returncode:
            say(f'Could not create task {name}; try an elevated terminal.')
    say('Installed Task Scheduler tasks: every 10 minutes and at logon.')


def install():
    """Create and load the scheduled job (login + every 10 minutes)."""
    if WIN:
        return install_win()
    if sys.platform != 'darwin':
        return say(f'Schedule with cron: */10 * * * * {PY} {AI / "sync.py"}')
    node = Path(os.path.realpath(shutil.which('node'))).parent
    deno = Path(os.path.realpath(shutil.which('deno'))).parent
    path = ':'.join(dict.fromkeys(
        [str(node), str(deno), '/opt/homebrew/bin', '/usr/local/bin',
         '/usr/bin', '/bin']))
    PLIST.parent.mkdir(parents=True, exist_ok=True)
    PLIST.write_bytes(plistlib.dumps({
        'Label': LABEL,
        'ProgramArguments': [str(PY), str(AI / 'sync.py')],
        'WorkingDirectory': str(ROOT),
        'StartInterval': 600,
        'RunAtLoad': True,
        'EnvironmentVariables': {'PATH': path, 'HOME': str(Path.home())},
        'StandardOutPath': str(LOG),
        'StandardErrorPath': str(LOG),
    }))
    dom = f'gui/{os.getuid()}'
    subprocess.run(['launchctl', 'bootout', dom, str(PLIST)], check=False,
                   capture_output=True)
    subprocess.run(['launchctl', 'bootstrap', dom, str(PLIST)], check=True)
    say(f'Installed {PLIST.name}: runs at login and every 10 minutes.')


def uninstall():
    if WIN:
        for name in (TASK, f'{TASK}Login'):
            subprocess.run(['schtasks', '/delete', '/f', '/tn', name])
        return say('Removed the Task Scheduler tasks.')
    subprocess.run(['launchctl', 'bootout', f'gui/{os.getuid()}', str(PLIST)],
                   check=False)
    PLIST.unlink(missing_ok=True)
    say('Removed the launchd job.')


def lock():
    """Take the lock file; one older than an hour counts as stale."""
    if LOCK.exists() and time.time() - LOCK.stat().st_mtime > 3600:
        LOCK.unlink(missing_ok=True)
    try:
        os.close(os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY))
    except FileExistsError:
        return False
    return True


def main():
    if '--install' in sys.argv:
        return install()
    if '--uninstall' in sys.argv:
        return uninstall()
    if LOG.exists() and LOG.stat().st_size > 1_000_000:
        LOG.write_text('')
    if WIN:
        sys.stdout = sys.stderr = LOG.open('a', buffering=1, encoding='utf-8')
    if not lock():
        return say('Another run is active.')
    try:
        sync()
    finally:
        LOCK.unlink(missing_ok=True)


if __name__ == '__main__':
    main()
