# AMMARS — Ammar Tech Pro (v10: permanent saving + personal logins)

## Run
    node server.js        (Node 18+, nothing to install)
    open http://localhost:3000

Everything (chats, bookings, reviews, profiles, photos) is saved in `data/db.json`.
It survives refresh, closing the browser and restarting the server. Back up that one file to back up the whole site.

## Logins (admin.html): type the name + password
| Name         | Password       | Access                                      |
|--------------|----------------|---------------------------------------------|
| Bilel Ammar  | Bilel@2026     | Full admin (everything) + his own profile   |
| Hamdi Ammar  | Hamdi@2026     | His own chats, bookings and profile         |
| Iskander     | Iskander@2026  | His own chats, bookings and profile         |

Arabic names work too. Change your password inside the dashboard: Profile tab, "تغيير كلمة مروري".
To add or rename accounts, edit the `accounts` list at the top of `server.js` (delete `data/db.json` first if the file already exists).

## SEO (already added)
- Logo as the browser-tab icon, title + description on every page, social share image (`og-image.png`), `robots.txt`, `sitemap.xml`, app icons.
- Google rich data: business info + FAQ on the home page, and a separate title/description/profile for each expert.
- Service pages for Google searches: `ac.html` (AC), `pool.html`, `washer.html`, each with its own title, description, FAQ and business data, linked from the home page.
- The admin page is hidden from Google (noindex).
- **One step for you:** when you have your real website address, run
      node set-domain.js https://your-real-domain.com
  It replaces the placeholder `https://YOUR-DOMAIN.com` everywhere. Then submit `https://your-real-domain.com/sitemap.xml` in Google Search Console.
- Add your phone number to the business data (`telephone` in the JSON-LD block of index.html) to help local search.

## Without the server
Opening index.html directly still works, but data then stays only in that one browser (old behaviour).
