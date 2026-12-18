# DeerShot

**English** · [Türkçe](readme-tr.md)

Hunt three bucks in four minutes in Amber Ridge, a first-person hunting game for desktop browsers. A herd of eleven deer roams the autumn forest. Move quietly to get closer, or use the rifle’s rangefinder to line up a longer shot for more points.

![First-person view of the autumn forest at Amber Ridge](docs/gameplay.jpg)

## Run locally

Use Node.js 22.12 or newer, npm, and a desktop browser with WebGL 2 and pointer lock. You’ll need a keyboard and mouse.

```powershell
git clone https://github.com/ersinkoc/deershot.git
cd deershot
npm ci
npm run dev
```

Open the local URL printed by Vite and click **Begin hunt**. Allow mouse capture if prompted. If the screen stays on **Loading forest**, make sure you opened the server URL rather than `index.html` directly.

## Controls

| Input | Action |
| --- | --- |
| W / A / S / D | Move |
| Hold Shift while moving | Stalk quietly |
| Mouse | Look around |
| Hold right mouse button | Aim |
| Left mouse button | Fire |
| 1 / 2 | Select rifle / shotgun |
| R | Reload |
| Esc | Pause and release the mouse |

## Equipment and scoring

| Weapon | Capacity | Maximum range | Aim |
| --- | ---: | ---: | --- |
| Ridge .308 | 5 rounds | 80 m | 4× scope with rangefinder |
| Twin 12 GA | 2 shells | 24 m | 1.6× zoom |

Each buck earns **100 points plus 4 per meter**, rounded to the nearest whole meter. A 20 m shot earns 180 points. Trees and rocks can block shots, and gunfire scatters nearby deer even when you miss. Check the range before switching to the shotgun.

## Development

- `npm run build` checks TypeScript and creates the production site in `dist/`. Run `npm exec -- vite preview` to serve it locally.
- `npm test` runs the [Playwright gameplay test](tests/hunt.spec.ts). Install Google Chrome first and leave port `5198` free for the test server.

The game generates its models and textures in code. [Forest generation](src/forest.ts) uses instanced vegetation, while [deer animation](src/deer.ts) uses shared geometry and moving joints. The [Three.js renderer](src/view.ts) combines soft shadows, ACES tone mapping and a vignette. See [gameplay](src/main.ts) for input and scoring, and [equipment](src/gear.ts) for weapon settings and audio.
