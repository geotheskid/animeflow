# AnimeFlow

A sleek, ad-free Linux desktop app for watching anime — sub, dub, or raw — with multiple servers, a SoundCloud-style mini player, and deep customization.

## Features

- **Zero ads, zero redirects** — clean playback every time
- **Sub / Dub / Raw** with multiple server options per episode
- **Mini player** — persistent bottom bar like SoundCloud, keeps playing while you browse
- **Picture-in-Picture** — always-on-top mini window
- **Full customization** — colors, fonts, border radius, glass effects, glow, theme presets
- **Watchlist & history** — tracked locally, no account needed
- **Auto-updating** — ships new versions straight to your app via GitHub Releases
- **Search with autocomplete** — instant suggestions as you type

## Requirements

You need a running instance of the [HiAnime API](https://github.com/metahat/hianime-api) backend. By default AnimeFlow connects to `http://localhost:4000`. You can change the API server URL in Settings.

### Quick API setup

```bash
git clone https://github.com/metahat/hianime-api.git
cd hianime-api
npm install
npm start
```

## Install

Grab the latest `.AppImage` or `.deb` from [Releases](https://github.com/geotheskid/animeflow/releases).

```bash
# AppImage
chmod +x AnimeFlow-*.AppImage
./AnimeFlow-*.AppImage

# Debian
sudo dpkg -i animeflow_*.deb
```

## Development

```bash
git clone https://github.com/geotheskid/animeflow.git
cd animeflow
npm install
npm run dev
```

## Build from source

```bash
npm run build
npx electron-builder --linux
# Output in dist/
```

## License

MIT
