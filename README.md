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

## Without the server
Opening index.html directly still works, but data then stays only in that one browser (old behaviour).
