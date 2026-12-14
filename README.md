# MyQRCode

A pure frontend QR code generator built with Vite. Live at https://qrcode.unibuy.fun

## Languages

The UI is available in 10 languages: 简体中文 (`zh`), 繁體中文 (`zh-Hant`), English (`en`), 日本語 (`ja`), 한국어 (`ko`), Español (`es`), Français (`fr`), Deutsch (`de`), Português (`pt`) and Русский (`ru`).

The language is chosen from, in order: a `?lang=` URL parameter (e.g. `?lang=ja`), the user's last choice (saved in `localStorage`), then the browser's preferred languages (`zh-TW` / `zh-HK` map to Traditional Chinese, `pt-BR` to Portuguese, and so on). Unsupported languages fall back to English. Users can switch at any time with the language menu at the top of the page.

Translations live in `src/locales/<code>.js`. When adding UI text, add the key to every locale file; any key missing from a locale falls back to English. To add a language, create a locale file and register it in `src/i18n.js`.

## Development

```bash
npm install
npm run dev
```

## Deployment

This project is hosted on Vercel and connected to the GitHub repository. Deployment is automatic.

### Auto Deploy (recommended)

Push changes to the `main` branch and Vercel will redeploy automatically:

```bash
git add .
git commit -m "your message"
git push
```

### Manual Deploy

```bash
npm install -g vercel   # only needed once
vercel --prod
```

## DNS

Custom domain `qrcode.unibuy.fun` is managed in Cloudflare:

- **Type**: CNAME
- **Name**: `qrcode`
- **Value**: `cname.vercel-dns.com`
- **Proxy**: Enabled (orange cloud)
