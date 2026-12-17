# Soil Mechanics Calculator — iPhone PWA

A standalone, offline-capable soil sample preparation calculator. No external JavaScript libraries or data collection.

## Install on iPhone using GitHub Pages

1. Extract the ZIP file. Keep all files and the `icons` folder together.
2. Create a GitHub account if necessary, and create a **public** repository named `soil-mechanics`.
3. Upload the **contents** of the extracted `soil-mechanics-app` folder to the repository root (not the enclosing folder), then commit.
4. Open repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
5. Wait for GitHub Pages to publish. The URL will normally be `https://YOUR-USERNAME.github.io/soil-mechanics/`.
6. On the iPhone, open that HTTPS URL in **Safari**, tap **Share**, then **Add to Home Screen** (or **Open as Web App**, if shown), and tap **Add**.
7. Open the Home Screen icon while connected to the internet once; thereafter it should work offline if the app assets were successfully cached.

GitHub Pages is public: do not upload private data to the repository. The calculator runs locally in the browser and does not send entered values to GitHub.

## Test on a computer

From the extracted folder, run `python3 -m http.server 8000`, then open `http://localhost:8000` in a browser. The service worker works on localhost or HTTPS, not ordinary insecure HTTP hosting.

## Formulae

- V = L × W × H (converted to m³)
- e = e_max − (Dr / 100)(e_max − e_min)
- Md = V × Gs × 1000 / (1 + e) in kg
- For saturation input: Mw = (Sr / 100) × e × V × 1000 / (1 + e) in kg
- For gravimetric moisture content input: Mw = (w / 100) × Md in kg
- Sr = 100 Mw (1 + e) / (e V × 1000), for e > 0

The density of water is fixed at 1000 kg/m³. Inputs must satisfy 0 ≤ Dr ≤ 100, 0 ≤ e_min < e_max, and 0 ≤ Sr ≤ 100. Moisture input is rejected when it implies Sr > 100. For zero void ratio, only zero water mass is physically possible.

The water mass is the **total target water mass in the sample**. If the starting soil is already moist, the additional water to add must be calculated by subtracting its existing water mass.

## Update the app

After changing files, increment `CACHE` in `sw.js` (e.g. `soil-mechanics-v2`) and publish the new files. Users may need to reopen the app online for the update to take effect.
