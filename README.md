# Swastik Gyawali — Portfolio

Live at https://swastikgyawali.com.np. Plain HTML, CSS and JavaScript, with no build step.

## Preview locally

    python -m http.server 3000

`pnpm install && pnpm dev` also works.

Then open http://localhost:3000.

## Hosting

- The domain is set up on GitHub Pages (`CNAME`), which publishes the `main` branch.
- Cloudflare Workers Builds also builds each push. It reads the security headers in `_headers`.
- GitHub Pages ignores `_headers`. There, only the Content-Security-Policy and referrer policy set in `index.html` apply.

## Other notes

- Inter and Space Grotesk (SIL Open Font License) are served from `fonts/`.
- The contact form posts to Formspree.
