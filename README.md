# Manirathinam R — Portfolio

React + Vite portfolio, Flutter / Material-3 inspired design. Live at https://manirathinam.me (GitHub Pages).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

Content lives in `src/data/portfolioData.js`.

## Contact form (EmailJS)

The form sends mail through [EmailJS](https://www.emailjs.com) — no backend needed.

1. Create an EmailJS account → **Email Services → Add service** (Gmail) → copy the **Service ID**.
2. **Email Templates → Create**. Set *To email* to your inbox, *Reply-To* to `{{from_email}}`, and use the variables
   `{{from_name}}`, `{{from_email}}`, `{{subject}}`, `{{message}}`. Copy the **Template ID**.
3. **Account → General** → copy the **Public Key**.
4. Local dev: copy `.env.example` to `.env.local` and fill the three values.
5. Production: GitHub repo → **Settings → Secrets and variables → Actions → Variables** → add
   `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`, then re-run the deploy workflow.

Until the keys are set, the form falls back to opening the visitor's mail app (`mailto:`).
Spam protection: hidden honeypot field + 30-second send cooldown. In EmailJS, also restrict
allowed origins to `manirathinam.me`.
