# 3D sources

The laptop, the phone, the keycaps and the network cable were modelled in code with [Blender](https://www.blender.org) as a Python module, so every dimension can be changed in a text file. No downloaded models are used.

```bash
python3.13 -m venv .venv && .venv/bin/pip install bpy fonttools brotli
```

The logo on the lid is set in one weight of the site's own font. Blender cannot read the web font, so make a copy it can read:

```bash
mkdir -p out && .venv/bin/fonttools ttLib.woff2 decompress -o out/mona-sans.ttf ../../public/fonts/mona-sans-latin.woff2
```

```bash
.venv/bin/fonttools varLib.instancer out/mona-sans.ttf wght=900 wdth=110 -o out/mona-sans-black.ttf
```

Run everything from this folder. Results go to `out/`, which git ignores.

| Command | Makes |
| --- | --- |
| `python build.py` | `laptop_raw.glb` and `internals_raw.glb`; then `node scripts/optimize-models.js design/3d/out` writes `public/models` |
| `python render.py desk.json out=out/desk_dark.png` | the hero machine, `mob.json` for phones; `mode=mask`, `mode=front` and `mode=shadow` for the extra passes; then `node scripts/hero-stills.js design/3d/out` |
| `python exploded.py w=1600 s=14 out=out/exploded.png` | the machine taken apart, `shadow=1` for its shadow alone |
| `python devices.py dtm.json w=1700 s=14 out=out/dtm.png` | the devices of a case study, `unc.json` for the second one |
| `python brm.py out=out/brm.png` | the three keycaps in About |
| `python cable.py out=out/cable-desk.png` | the network cable in Education |
| `python outline.py` | `src/data/nameOutline.js`, the name as outlines |

After the last four renders, `node scripts/product-stills.js design/3d/out` makes the web images.

The poses in the JSON files are the same numbers as in `src/scenes/poses.js` and `src/scenes/stagePoses.js`: one unit is 100 px of the design frame, the page is the plane z = 0 and the lens is 26°. Change both together, or the live scene will jump when it takes over from the still.

[Mona Sans](https://github.com/github/mona-sans) is under the SIL Open Font License 1.1, see `public/fonts/LICENSE-Mona-Sans.txt`.
