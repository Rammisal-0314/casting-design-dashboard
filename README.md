# Company Website Server

This project hosts your company's website from an uploaded ZIP archive or from the default `public` directory.

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm start
```

Visit `http://localhost:3000`.

## Import your website ZIP

Place your ZIP file anywhere on disk, then run:

```bash
npm run import -- /absolute/path/to/your-website.zip
```

The contents will be extracted into the `site/` directory and immediately served. If your app is a single-page app (SPA), set `SPA_MODE=true` in `.env`.

### Upload via browser (token-protected)

1. Set an upload token in `.env`:

```bash
UPLOAD_TOKEN=your-strong-token
```

2. Restart the server, then open `http://localhost:3000/admin`.
3. Enter the token and upload your `.zip`.
4. Refresh the homepage to see your site.

## Environment variables

Copy `.env.example` to `.env` and adjust as needed.

- `PORT` (default: 3000)
- `SPA_MODE` (default: false)

## Docker

Build:

```bash
docker build -t company-website .
```

Run:

```bash
docker run --rm -p 3000:3000 company-website
```

To mount a local `site/` directory into the container:

```bash
docker run --rm -p 3000:3000 -v "$PWD/site:/app/site" company-website
```

## Development

Use hot-reload during development:

```bash
npm run dev
```

## Health check

`GET /healthz` returns `{ "status": "ok" }` when the server is up.
