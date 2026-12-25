# VTK — Vercel-style UI study

A non-functional visual study of selected sign-in UI patterns. This project is not affiliated with Vercel.

## Safety and behavior

- The page is explicitly labeled as a UI study.
- Google sign-in is intentionally disabled.
- The email field is never read by JavaScript, stored, or transmitted.
- No passwords, OAuth codes, access tokens, IP addresses, or personal data are collected.
- There is no Discord webhook or GitHub event pipeline for visitor data.

## Project structure

```
.
├── index.html
├── public/
│   └── index.html
├── api/
│   └── health.js
└── .github/
    └── workflows/
        └── validate.yml
```

## Local preview

Open `index.html` in a browser, or deploy the repository to Vercel as a static site.

## Health endpoint

After deployment, visit `/api/health`. It accepts GET/HEAD only and returns a simple service status. It does not inspect request metadata or collect visitor information.
