# MyQRCode

A pure frontend QR code generator built with Vite. Live at https://qrcode.unibuy.fun

## Languages

The UI supports Chinese (中文) and English. The language is chosen from, in order: a `?lang=zh` / `?lang=en` URL parameter, the user's last choice (saved in `localStorage`), then the browser language (Chinese for `zh-*`, otherwise English). Switch any time with the 中文 / EN toggle at the top of the page.

All UI strings live in `src/i18n.js`; add a key to both the `zh` and `en` tables when adding new text.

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
