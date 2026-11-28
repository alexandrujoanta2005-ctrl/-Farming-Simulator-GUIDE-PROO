FARMING SIMULATOR GUIDE PRO – PACHET COMPLET

Conține proiectul web (React/TanStack Start), paginile aplicației, panoul Admin,
PWA, setările de instalare, profilul utilizatorului și backup-ul de conținut primit.

CE AM INCLUS / ACTUALIZAT
- Admin Panel este accesibil din meniul contului (avatar), nu mai apare separat lângă clopoțel.
- Setări reorganizate în secțiuni: Contul meu, Personalizare, Notificări, Ferma mea.
- Instrucțiuni de instalare PWA pentru iPhone/Safari, Android/Chrome și Windows/PC.
- Alegerea unei imagini personalizate pentru ecranul de pornire (salvată local în browserul dispozitivului).
- Ecran de pornire cu logo Farming Simulator GUIDE PRO și credit Creator Alexandru Joantă.
- În Admin există Importă backup JSON și export JSON/CSV.
- Backup-ul original cu 37 categorii, 1.446 ghiduri și 1.070 imagini este inclus în folderul backup/.

IMPORTUL BACKUP-ULUI
1. Deschide backup/FS-GUIDE-PRO-export-2026-11-28.zip și extrage data.json.
2. Intră în aplicație cu contul de administrator.
3. Deschide avatarul contului → Admin Panel.
4. Apasă „Importă backup JSON” și selectează data.json extras.
5. Confirmă importul. Categoriile, ghidurile și setările se adaugă/actualizează după ID.

NOTĂ DESPRE IMAGINI ȘI INSTALARE
Backup-ul păstrează arhiva cu imaginile originale. Importul JSON nu încarcă automat
cele 1.070 de imagini în Supabase Storage; câmpurile de imagine păstrează URL-urile
originale, dacă acestea sunt încă accesibile. Pentru migrarea completă a imaginilor
în Storage este necesar un pas separat de încărcare.

Aplicația este PWA. Pe iPhone se instalează din Safari → Partajare → Adaugă la ecranul
principal. Android și Windows folosesc opțiunea de instalare din browser. Un APK Android
nativ sau un profil iOS semnat nu sunt generate de acest proiect static/PWA; acestea
necesită compilare și semnare/distribuire separată.

PORNIRE LOCALĂ
- Necesită Node.js și Bun sau npm.
- Instalează dependențele: bun install (sau npm install).
- Configurează variabilele Supabase din .env.example / mediul de deploy.
- Pornește: bun run dev (sau npm run dev).
- Build: bun run build (sau npm run build).

IMPORTANT
Nu publica niciodată chei Supabase service-role în frontend. Folosește doar cheia
publishable/anon în VITE_SUPABASE_PUBLISHABLE_KEY și păstrează secretele pe server.
