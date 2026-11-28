Farming Simulator GUIDE PRO - Premium UI V2
Deschide index.html pentru test. Publică pe HTTPS pentru instalare PWA.
Fotografiile decorative sunt încărcate din Unsplash prin internet; pentru offline complet trebuie incluse local.
Catalogul utilajelor este demonstrativ și nu conține încă toate specificațiile oficiale.


ICON PWA
- icon-192.png si icon-512.png sunt iconitele aplicatiei, create din imaginea furnizata.
- manifest.json le declara pentru instalarea PWA.
- index.html le foloseste si ca iconita Safari/iOS.
- Dupa publicare pe HTTPS, sterge/actualizeaza versiunea instalata anterior daca iconita veche ramane in cache.


iPhone Web Clip:
1. Publică fișierul Farming-Simulator-GUIDE-PRO-WebClip.mobileconfig pe un URL HTTPS accesibil public (de preferat în rădăcina site-ului).
2. Deschide acel link în Safari pe iPhone și acceptă descărcarea profilului.
3. Mergi la Configurări > Profil descărcat și apasă Instalează.
4. Profilul instalat se găsește la Configurări > General > VPN și gestionare dispozitiv.
5. Pictograma FS GUIDE PRO apare pe ecranul principal.
Notă: Web Clip nu este VPN și nu adaugă o conexiune VPN. Profilul este nesemnat; iOS cere confirmarea instalării.


WEB CLIP IPHONE
Publicați fișierul Farming-Simulator-GUIDE-PRO-WebClip.mobileconfig în aceeași rădăcină cu index.html. Butonul din Setări folosește automat adresa relativă a site-ului. Pe iPhone, după descărcare: Configurări > Profil descărcat > Instalează. Alternativ, în Safari: Partajare > Adăugați la ecranul principal.

IMPORT BACKUP DIN ALTA APLICATIE
- Deschide Setari > Date si aplicatie.
- Selecteaza arhiva ZIP sau fisierul JSON exportat de cealalta aplicatie.
- Apasa IMPORTA BACKUP.
- Arhiva trebuie sa contina cel putin un fisier JSON valid (ideal export.json sau data.json).
- Imaginile si fisierele media din ZIP sunt pastrate local in IndexedDB, impreuna cu datele JSON.
- Importul nu sterge setarile sau continutul deja existent.
- Pentru afisarea automata in catalog, exportul sursa trebuie sa includa date structurate pe categorii (machines, crops, animals, guides etc.); backupul original este pastrat integral.
