"""Rebuild district cards and city plates on Windows, macOS, or Linux."""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

here=Path(__file__).resolve().parent
root=here.parents[1]
with tempfile.TemporaryDirectory(prefix='saigo-art-') as tmp:
    work=Path(tmp)
    env={**os.environ,'SAIGO_ART_TMP':tmp}
    def run(*args):
        subprocess.run([str(arg) for arg in args],cwd=root,env=env,check=True)
    run('blender','-b','-t','8','--python-exit-code','1','-P',here/'landmarks.py')
    run(sys.executable,here/'compose_atlas.py')
    for phase,name in ((3,'city'),(0,'city-0'),(1,'city-1'),(2,'city-2')):
        model=work/(name+'.json.gz')
        run('node',here/'export-world.mjs',model,phase)
        run('blender','-b','-t','8','--python-exit-code','1','-P',here/'render-world.py',
            '--',model,work/(name+'.png'),work/'frame.json')
    run(sys.executable,here/'finish_plates.py')
    orbit=work/'orbit'
    run('blender','-b','-t','8','--python-exit-code','1','-P',here/'render-world.py',
        '--',work/'city.json.gz',work/'city.png',work/'frame.json','orbit',orbit)
    run(sys.executable,here/'finish_orbit.py',orbit,root/'public'/'art'/'orbit')

