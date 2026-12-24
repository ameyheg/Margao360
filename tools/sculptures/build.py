# Sculpts the big festival figures and packs them into scene/assets.
# Only needed to change a statue. Takes about fifteen minutes.
#   pip install numpy scikit-image fast-simplification mapbox_earcut
#   gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC sdf.c -o libsdf.so -lm
#   python3 build.py            all of them
#   python3 build.py shigmo     one file: narkasur, sets, shigmo, gods, carnival or sea
# Then run ../build-offline.py.
import os,sys
here=os.path.dirname(os.path.abspath(__file__));os.chdir(here)
import demon,shigmo,gods,sea,sets
from kit import pack
files=dict(
    narkasur=lambda:[p for o in demon.DEMONS for p in demon.named(o)],
    shigmo=lambda:[p for f in(shigmo.narsimha,shigmo.ravana,shigmo.ram,shigmo.tiger,shigmo.prahlad) for p in f()],
    gods=lambda:[p for f in(gods.hanuman,gods.krishna,gods.cow,gods.ganapati,gods.shiva,gods.garuda,gods.matsya,gods.durga) for p in f()],
    sets=lambda:[p for f in(sets.fort,sets.palace,sets.serpent,sets.ashes,sets.volcano) for p in f()],
    sea=lambda:[p for f in(sea.snapper,sea.bangdo,sea.turtle,sea.reef,sea.coast,sea.peacock) for p in f()],
    carnival=shigmo.momo)
for name in sys.argv[1:] or files:pack(files[name](),os.path.join(here,'..','..','scene','assets',name+'.bin'))
