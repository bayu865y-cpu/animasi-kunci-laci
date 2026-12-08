# Animasi Kunci Laci Jam 04:00

Video baru "Kunci Laci Jam 04:00": Raka lembur, laci kantor macet dan bergetar
mendekati jam 04:00; dicongkel pakai penggaris keluar pasir pantai, digoyang
muncul ikan mas ke gelas kopi, tepat pukul 04:00 laci terbuka sendiri berisi
kertas "Kerjaanmu sudah beres, silakan tidur" — payoff: yang bikin lembur
ternyata laci rajin.

- 8 shot, 119 kata, 55,8 detik, 1674 frame @30fps, vertikal 1080x1920 (9:16)
- Composition `KunciLaci`, Remotion 2D murni (div/CSS, tanpa Three.js)

## Status: fallback 2D dari Engine v1 (Three.js)

Cerita yang sama sudah dibangun penuh di Engine v1 (Three.js):
`animated-shorts-kit/code/src/videos/03_kunci_laci/` — `tsc` bersih,
gates PASS (hard=0), still frame 60 ter-render dengan baik.

Tapi render 3D penuh di VM ini (tanpa GPU, SwiftShader) berjalan
~50 detik/frame — 1674 frame ≈ 23 jam — sementara kit sendiri melarang
render di mesin cloud ("Don't render on a cloud machine"). Karena itu
versi yang dikirim adalah fallback 2D ini, dengan cerita, kata, timing,
shot, dan kostum yang SAMA PERSIS dengan versi 3D-nya.

## Render lokal

```sh
npm install
npx tsc --noEmit
npm run render        # out/kunci-laci-0400.mp4 (1674 frame)
npm run render:test   # out/test-30.mp4 (30 frame pertama)
```

File: `script.txt` (naskah 8 shot), `timing.ts` (WORDS 119 kata + CAPS +
SHOT_START/SHOT_REAL, END_REAL 55.8), `src/KunciLaci.tsx`, `src/Root.tsx`.
