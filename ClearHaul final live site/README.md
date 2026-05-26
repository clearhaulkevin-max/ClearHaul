# ClearHaul — Junk Removal Website
**Client:** Kevin Abdelsayed — ClearHaul  
**Built by:** Benjamin Abdelsayed  
**Completed:** May 2026  
**Status:** Ready to deploy

---

## What This Is

A fully custom landing page for ClearHaul Junk Removal, built with plain HTML, CSS, and JavaScript. No frameworks, no dependencies, no build tools required — just open the files and they work.

---

## File Structure

```
ClearHaul final live site/
│
├── index.html          ← Main landing page (homepage)
├── about.html          ← About Kevin / Meet the Owner page
├── privacy.html        ← Privacy Policy page
│
├── css/
│   └── styles.css      ← All styles for the site
│
├── js/
│   └── main.js         ← All JavaScript (animations, form, scroll effects)
│
└── images/             ← Image assets folder
```

---

## How to Deploy (Vercel)

The site is ready to go live. Follow these steps:

### 1. Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) and log in
2. Click **"Add New Project"**
3. Upload this entire folder (drag and drop)
4. Click **Deploy**
5. Vercel gives you a live URL instantly (e.g. `clearhaul.vercel.app`)

### 2. Connect Kevin's Domain
1. In Vercel → Project → **Settings → Domains**
2. Type Kevin's domain (e.g. `clearhaul.com`) → Add
3. Vercel gives you DNS records
4. Log into wherever the domain was purchased (Namecheap, GoDaddy, etc.)
5. Paste in the DNS records Vercel provides
6. Wait 10–30 minutes → site is live at the custom domain

---

## Contact Form

The booking form is connected to **Formspree** and is fully set up.

- **Formspree account:** [formspree.io](https://formspree.io)  
- **Form endpoint:** `https://formspree.io/f/xqejylyq`
- **How it works:** When someone submits the booking form, the submission is emailed to the address on the Formspree account and stored in the Formspree dashboard

> ⚠️ Make sure the Formspree account email is set to Kevin's email so he receives booking notifications directly.

---

## Still To Do (Kevin's Responsibility)

These items require action from Kevin before or after launch:

| Item | What to do |
|------|------------|
| **Google Business Profile** | Set up at [business.google.com](https://business.google.com) — free, takes ~1 week to verify. Once live, update the "Leave a Review" button link in `index.html` to the real Google review URL |
| **Kevin's photo** | Add a photo named `kevin.jpg` to the `images/` folder. Then in `about.html`, replace the placeholder div with `<img src="images/kevin.jpg" alt="Kevin Abdelsayed — ClearHaul owner" class="about-photo" width="480" height="600" loading="eager" />` |
| **WA DOR Business License** | Register at [dor.wa.gov](https://dor.wa.gov) — required before operating |
| **UTC Solid Waste Carrier Certificate** | Apply at [utc.wa.gov](https://www.utc.wa.gov) — required by Washington State law to transport junk/waste for pay |
| **Commercial Insurance** | Get a commercial general liability + commercial auto policy before advertising services |
| **Update domain in code** | In `index.html` lines 14 and 23, replace the placeholder `clearhaul.com` with the real domain once purchased. Do the same in `about.html` and `privacy.html` |
| **OG Social Image** | Take a 1200×630px screenshot of the hero section, save as `og-image.jpg` in the `images/` folder, then update the og:image meta tag in `index.html` |

---

## How to Update the Site Later

Since this is plain HTML, any text or image changes are simple:

1. Open the file you want to edit (`index.html`, `about.html`, etc.) in any text editor
   - Mac: **TextEdit** (switch to Plain Text mode first via Format menu)
   - Free option: download **Visual Studio Code** at [code.visualstudio.com](https://code.visualstudio.com)
2. Find the text you want to change (use ⌘+F to search)
3. Make your edit and save the file
4. Re-upload the updated folder to Vercel — the site updates automatically

---

## Key Details

| Item | Detail |
|------|--------|
| **Client phone** | (551) 260-7491 |
| **Client email** | clear.haul.kevin@gmail.com |
| **Service area** | Seattle, Tacoma, Bellevue, Everett, Olympia, Auburn, Renton, Kent, Federal Way + surrounding Puget Sound |
| **Pricing starts at** | $99 |
| **Hours** | Mon–Sun, 7am–7pm |
| **Fonts** | Plus Jakarta Sans (headings), Inter (body) — loaded via Google Fonts |
| **Form handler** | Formspree (xqejylyq) |

---

## Pages Overview

### `index.html` — Homepage
Full landing page including: hero with scroll animation, scroll story (junk removal animation), services, gallery (before/after), pricing, how it works, why ClearHaul, reviews invite, booking form, FAQ, footer.

### `about.html` — About Kevin
Standalone About Us page with Kevin's story, military background, charity mission, and a CTA back to the booking form. Includes a photo placeholder — swap for real photo when available.

### `privacy.html` — Privacy Policy
Washington State compliant privacy policy covering data collection, TCPA SMS consent, user rights, Formspree data handling, and contact information.

---

## Legal Notes

The site has been audited for legal compliance. The privacy policy is in place. The following claims have been intentionally removed pending proper licensing/insurance:
- "Licensed & Insured" — removed until Kevin holds a UTC Solid Waste Carrier Certificate and commercial insurance policy
- Fake reviews — removed; replaced with an honest Google review invite card

> Once Kevin is properly licensed and insured, "Licensed & Insured" can be added back to the hero trust badges, Why section, and footer.

---

## Browser Support

Works in all modern browsers: Chrome, Safari, Firefox, Edge. The scroll story animation degrades gracefully on older browsers and respects `prefers-reduced-motion` for accessibility.

---

*Built with care. No page builders, no templates, no bloat.*
