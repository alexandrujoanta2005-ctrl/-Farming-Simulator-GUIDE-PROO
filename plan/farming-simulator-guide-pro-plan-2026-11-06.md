# Farming Simulator GUIDE PRO — plan

Aplicație completă în română, fără conturi, temă dark green + lime neon.

## Pagini
- `/` Acasă: logo, căutare globală, „Ghiduri editate recent”, carduri categorii (tractoare mici/medii/mari, combine, remorci, utilaje).
- `/toate` Toate Farming-urile (listă jocuri, FS25 activ).
- `/fs25` hub cu cele 11 categorii; `/fs25/$categorie` pagină proprie cu căutare și filtre.
- `/ghid/$id` detaliu ghid.
- `/utilaje`, `/culturi`, `/animale`, `/harta` — scurtături către categoriile FS25.
- `/mesaje` mesaje publicate de admin.
- `/cautare` rezultate căutare globală.
- `/admin` acces prin PIN; dashboard, ghiduri (CRUD), categorii, notificări, mesaje, export JSON/CSV.

## Navigare
- Header: logo, căutare, clopoțel cu badge (deschide panou notificări, nu Setări), buton Administrator.
- Navigare jos pe mobil: Acasă, FS25, Căutare, Mesaje (cu badge), Mai mult.
- Indicator online/offline și buton „Instalează aplicația” când browserul permite.

## Date (Lovable Cloud)
- Tabele: categories, guides, messages, notifications. Citire publică; scrierile doar prin server, după verificarea PIN-ului.
- Categoriile inițiale (cele 11) se creează la setup; fără ghiduri demo.
- „Citit/necitit” la mesaje și notificări se ține local pe dispozitiv (badge).
- Erori clare dacă salvarea eșuează — nicio simulare.

## Admin PIN
- PIN-ul este stocat ca secret pe server și verificat pe server (mai sigur decât în frontend); sesiune admin criptată în cookie. Îți voi cere PIN-ul dorit.

## PWA
- Manifest + iconițe, service worker cu actualizare automată (doar în aplicația publicată, nu în preview), cache sigur.

## Tehnic
- Server functions pentru toate scrierile admin (requireAdmin pe sesiune), RLS: SELECT anon, fără INSERT/UPDATE/DELETE public.
- vite-plugin-pwa (generateSW, NetworkFirst pentru pagini) cu wrapper de înregistrare protejat.
- Design tokens în styles.css, fonturi Rajdhani + Barlow.
