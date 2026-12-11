# Original atlas artwork

The six district illustrations are original modeled miniatures. The four transparent city plates are offline renders of the same geometry and timeline visibility rules used by the interactive Three.js city. Blender provides studio lighting for the static images.

All generated WebP assets are included in `public/art`. Running the portfolio only requires the normal Node.js setup. To regenerate the pictures after editing the models, install Blender 4.3 or later on your PATH, Python 3 with Pillow and NumPy, and Node.js 22.18 or later. From the project root, run:

```
npm install
python scripts/art/rebuild.py
```

The script renders each phase with the finished city's orthographic framing, so district positions stay fixed when the timeline changes. It replaces the generated images in `public/art`. The same instructions work from PowerShell and Git Bash.

## WebGL-free orbit

The complete city also has a 24-position turntable. The first position uses `public/art/city.webp`. Frames `public/art/orbit/01.webp` through `23.webp` follow in 15-degree steps. Every frame uses the same camera elevation, orthographic scale and studio lights. The transparent frames are 960 pixels wide. The browser can load each frame on demand.

`orbit/anchors.json` contains one map per frame, including frame zero. Each district maps to a point inside its building as horizontal and vertical percentages of the untrimmed frame. Align the map with the painted image when using CSS object-fit.

The regular artwork rebuild includes the orbit. To rebuild just the turntable, create a temporary work directory, then use these commands from the project root. Replace `work` with that directory:

```
node scripts/art/export-world.mjs work/city.json.gz 3
blender -b -t 8 --python-exit-code 1 -P scripts/art/render-world.py -- work/city.json.gz work/city.png work/frame.json orbit work/orbit
python scripts/art/finish_orbit.py work/orbit public/art/orbit
```
