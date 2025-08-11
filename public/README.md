## Public folder

This folder contains static assets that are served as-is at your app's web root. In Create React App (CRA), everything in `public/` is copied to the build output and can be referenced with `%PUBLIC_URL%` at build time or via absolute paths at runtime.

### Purpose and conventions
- **Index template**: `index.html` is the single HTML template used to bootstrap the React app. CRA injects the compiled scripts into this file during build.
- **Static files**: Images, icons, and other assets placed here are not processed by Webpack. Do not put secrets or environment-specific data in this folder.
- **Referencing**: Use `%PUBLIC_URL%/path` inside HTML or `process.env.PUBLIC_URL + '/path'` inside JS/JSX when you need stable URLs to assets in `public/`.

### Files
- **`index.html`**: Base HTML document.
  - Includes the root container `<div id="root"></div>` where React mounts.
  - Loads Bootstrap 5.1.3 CSS from a CDN.
  - Sets meta tags for viewport, theme color, description, and links to `manifest.json`, `favicon.ico`, and the Apple touch icon (`logo192.png`).

- **`manifest.json`**: Web App Manifest for Progressive Web App (PWA) metadata.
  - `name`/`short_name`: App names shown on install screens.
  - `icons`: Uses `favicon.ico`, `logo192.png`, and `logo512.png`.
  - `display: "standalone"`, `theme_color`, `background_color`, `start_url`.

- **`robots.txt`**: Crawler directives. Current config allows all bots (`User-agent: *`, `Disallow:` empty).

- **`favicon.ico`**, **`logo192.png`**, **`logo512.png`**: App icons used by browsers, OS launchers, and when installed as a PWA.

### Customization
- **Page metadata** (title, description): edit in `public/index.html`.
- **Branding** (icons/splash): replace `favicon.ico`, `logo192.png`, `logo512.png`, and update `manifest.json` sizes if you add new icons.
- **Manifest details**: change `name`, `short_name`, `theme_color`, `background_color`, and `start_url` in `public/manifest.json`.
- **Robots policy**: modify `public/robots.txt` to restrict or allow crawling as needed (e.g., `Disallow: /private`).
- **Additional tags**: you can add analytics, webfonts, or meta tags in `index.html`. CRA will inject script tags into the `<body>` during build.

### Referencing assets
- In HTML:

  ```html
  <img src="%PUBLIC_URL%/images/example.png" alt="Example" />
  ```

- In React/JS:

  ```jsx
  <img src={process.env.PUBLIC_URL + '/images/example.png'} alt="Example" />
  ```

### Notes
- Files in `public/` bypass the module bundler. Prefer importing assets from `src/` when you want hashing, optimization, or tree-shaking.
- Avoid placing sensitive or environment-specific data here; contents are publicly accessible at runtime and copied verbatim to builds.


