window.addEventListener("beforeinstallprompt", event => { event.preventDefault(); window.__fsDeferredInstallPrompt = event; });
window.addEventListener("appinstalled", () => { window.__fsDeferredInstallPrompt = null; });

// FIX: dezactiveaza cache-ul vechi PWA
if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map(reg => reg.unregister()));

      if ("caches" in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }
    } catch (err) {
      console.warn("Curatarea cache-ului PWA nu a reusit:", err);
    }
  });
}

// Farming Simulator GUIDE PRO - app.js

const games = [25, 22, 19, 17, 15, 13, 11, 2009];
const gameBox = document.querySelector("#games");

function renderGames() {
  if (!gameBox) return;

  gameBox.innerHTML = "";

  games.forEach((g, i) => {
    const d = document.createElement("button");
    d.className = "game " + (i === 0 ? "active" : "");

    d.innerHTML = `
      <strong>Farming<br>Simulator
        <span style="color:#a4f31c">${g}</span>
      </strong>
      <div class="tractor">🚜</div>
      <small>${i === 0 ? "✓" : ""}</small>
    `;

    d.onclick = () => go("fs" + g);
    gameBox.append(d);
  });
}

const pages = {
  all: [
    "allTitle",
    "choose",
    games.map(g => `
      <article>
        <b>Farming Simulator ${g}</b>
        <p>${tr("editionInfo")}</p>
      </article>
    `).join("")
  ],

  fs25: [
    "fs25",
    "currentGuide",
    [
      "smallTractors",
      "mediumTractors",
      "largeTractors",
      "combines",
      "loaders",
      "trailers",
      "crops",
      "animals",
      "beginner"
    ].map(x => `
      <article onclick="go('machines')">
        <b>${tr(x)} →</b>
        <p>${tr("catalogInfo")}</p>
      </article>
    `).join("")
  ],

  machines: [
    "catalog",
    "catalogDesc",
    [
      "smallTractors",
      "mediumTractors",
      "largeTractors",
      "combines",
      "loaders",
      "trailers",
      "seeders",
      "cultivators"
    ].map(x => `
      <article>
        <b>🚜 ${tr(x)}</b>
        <p>${tr("machineInfo")}</p>
      </article>
    `).join("")
  ],

  crops: [
    "cropsTitle",
    "cropsDesc",
    [
      "wheat",
      "barley",
      "oats",
      "canola",
      "sunflower",
      "corn",
      "soy",
      "grapes"
    ].map(x => `
      <article>
        <b>🌿 ${tr(x)}</b>
        <p>${tr("cropInfo")}</p>
      </article>
    `).join("")
  ],

  animals: [
    "animalsTitle",
    "animalsDesc",
    [
      "cows",
      "sheep",
      "pigs",
      "chickens",
      "horses",
      "bees"
    ].map(x => `
      <article>
        <b>🐄 ${tr(x)}</b>
        <p>${tr("animalInfo")}</p>
      </article>
    `).join("")
  ],

  guides: [
    "guidesTitle",
    "guidesDesc",
    [
      "beginner",
      "money",
      "economy",
      "productions",
      "tip"
    ].map(x => `
      <article>
        <b>📘 ${tr(x)}</b>
        <p>${tr("guideInfo")}</p>
      </article>
    `).join("")
  ],

  info: [
    "infoTitle",
    "unofficial",
    `
      <article>
        <b>Farming Simulator GUIDE PRO</b>
        <p>${tr("independent")}</p>
      </article>
    `
  ]
};

let previousPage = "home";

function go(id) {
  if (id === "search") {
    document.querySelectorAll(".bottom [data-go]").forEach(b=>b.classList.toggle("active",b.dataset.go==="search"));
    const field = document.querySelector(".top-search-input");
    if (field) { field.focus(); window.scrollTo({top:0,behavior:"smooth"}); }
    else go("machines");
    return;
  }
  if (id === "messages") { document.dispatchEvent(new CustomEvent("fs-open-messages")); return; }
  if (id === "settings") {
    openSettings();
    return;
  }

  document.querySelectorAll("[data-go]").forEach(b => {
    b.classList.toggle("active", b.dataset.go === id);
  });

  const home = document.querySelector("#home");
  const page = document.querySelector("#page");

  if (id === "home") {
    home.hidden = false;
    page.hidden = true;
    window.scrollTo(0, 0);
    return;
  }

  previousPage = id;

  const p = pages[id] || pages.fs25;

  home.hidden = true;
  page.hidden = false;

  page.innerHTML = `
    <h1>${tr(p[0])}</h1>
    <p style="color:#a9bbaa">${tr(p[1])}</p>
    <div class="itemlist">${p[2]}</div>
    <button class="cta" onclick="go('home')" style="margin-top:20px">
      ${tr("back")}
    </button>
  `;

  window.scrollTo(0, 0);
}

// Navigare

document.querySelectorAll("[data-go]").forEach(b => {
  b.addEventListener("click", () => go(b.dataset.go));
});

// ================= SETTINGS =================

const prefKey = "fs-guide-pro-settings";

const defaults = {
  language: "ro",
  theme: "dark",
  contrast: false,
  animations: true,
  vibration: false,
  largeText: false,
  favoriteGame: "25",
  platform: "PC"
};

function getPrefs() {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem(prefKey) || "{}")
    };
  } catch {
    return { ...defaults };
  }
}

function applyPrefs(p = getPrefs()) {
  document.documentElement.lang = p.language;

  document.body.classList.toggle(
    "light-mode",
    p.theme === "light"
  );

  document.body.classList.toggle(
    "high-contrast",
    !!p.contrast
  );

  document.body.classList.toggle(
    "no-animations",
    !p.animations
  );

  document.body.classList.toggle(
    "large-text",
    !!p.largeText
  );
  if (p.customBackground) document.documentElement.style.setProperty("--user-background", `url("${p.customBackground}")`);
  else document.documentElement.style.removeProperty("--user-background");
}

function savePrefs(p) {
  localStorage.setItem(prefKey, JSON.stringify(p));
  applyPrefs(p);

  if (window.fsCloudSavePrefs) {
    window.fsCloudSavePrefs(p)
      .then(({ error }) => {
        if (error) {
          console.warn(
            "Setările nu s-au sincronizat în cloud:",
            error.message
          );
        } else {
          console.info("Setări sincronizate în cloud.");
        }
      })
      .catch(console.error);
  }
}

// ================= OPEN SETTINGS =================

function openSettings() {
  const page = document.querySelector("#page");
  const home = document.querySelector("#home");

  home.hidden = true;
  page.hidden = false;

  document.querySelectorAll("[data-go]").forEach(b => {
    b.classList.toggle(
      "active",
      b.dataset.go === "settings"
    );
  });

  const p = getPrefs();

  page.innerHTML = `
    <div class="settings-page">

      <header class="settings-head">
        <button class="settings-back" id="settingsBack">
          ← ÎNAPOI
        </button>

        <div>
          <small>GUIDE PRO</small>
          <h2>⚙ Setări</h2>
        </div>
      </header>

      <!-- PROFIL -->

      <div class="profile-card">
        <div class="profile-avatar" id="profileAvatar">👤</div>

        <div class="profile-info">
          <b id="profileName">Contul meu</b>
          <small id="profileEmail">
            Conectează-te pentru sincronizare
          </small>
          <small>
            Profil Google • sincronizare Supabase
          </small>
        </div>

        <button id="connectGoogle">Conectare</button>
      </div>

      <!-- GALERIE FOTO -->

      <div style="
        display:flex;
        gap:10px;
        flex-wrap:wrap;
        margin:12px 0 20px;
      ">
        <button type="button" id="chooseProfilePhoto">
          📷 Schimbă poza
        </button>

        <button type="button" id="resetProfilePhoto">
          ↩️ Resetează poza
        </button>

        <input
          type="file"
          id="profilePhotoInput"
          accept="image/*"
          hidden
        >
      </div>

      <!-- PERSONALIZARE -->

      <section class="settings-group">
        <h3>🎨 Personalizare</h3>

        <div class="setting-row">
          <div>
            <strong>🌐 Limba</strong>
            <small>Limba interfeței</small>
          </div>

          <select id="prefLanguage">
            <option value="ro">🇷🇴 Română</option>
            <option value="en">🇬🇧 English</option>
            <option value="de">🇩🇪 Deutsch</option>
            <option value="fr">🇫🇷 Français</option>
            <option value="it">🇮🇹 Italiano</option>
            <option value="es">🇪🇸 Español</option>
            <option value="pl">🇵🇱 Polski</option>
          </select>
        </div>

        <div class="setting-row">
          <div>
            <strong>🎨 Temă</strong>
            <small>Aspect luminos sau întunecat</small>
          </div>

          <select id="prefTheme">
            <option value="dark">Întunecată</option>
            <option value="light">Luminoasă</option>
          </select>
        </div>

        ${[
          ["prefContrast", "♿ Contrast ridicat", "Accesibilitate"],
          ["prefAnimations", "✨ Animații", "Efecte vizuale"],
          ["prefVibration", "📳 Vibrații", "Feedback tactil"],
          ["prefLargeText", "🔎 Text mărit", "Lizibilitate"]
        ].map(([id, label, desc]) => `
          <div class="setting-row">
            <div>
              <strong>${label}</strong>
              <small>${desc}</small>
            </div>
            <input id="${id}" type="checkbox">
          </div>
        `).join("")}
      </section>

      <!-- FUNDALURI -->
      <section class="settings-group">
        <h3>🖼️ Fundaluri</h3>
        <p style="color:#9aa99e">Alege unul dintre cele 20 de fundaluri sau încarcă o fotografie din galerie. Alegerea se aplică pe dispozitivul tău.</p>
        <div class="background-grid" id="backgroundChoices"></div>
        <div class="setting-row">
          <div><strong>📷 Încarcă din galerie</strong><small>Imagine JPG, PNG sau WebP</small></div>
          <button type="button" id="uploadBackgroundBtn">Alege poza</button>
          <input type="file" id="backgroundUpload" accept="image/*" hidden>
        </div>
        <button type="button" id="clearBackground">↩️ Fundal implicit</button>
      </section>

      <!-- NOTIFICARI SI INSTALARE -->
      <section class="settings-group install-hub">
        <h3>📲 Descarcă / Instalează aplicația</h3>
        <p class="install-intro">Alege dispozitivul. GUIDE PRO se poate instala ca aplicație web (PWA), cu pictogramă pe ecran și mod independent de browser.</p>
        <div class="install-device-grid">
          <article class="install-device-card">
            <div class="install-device-icon">🍎</div><strong>iPhone / iPad</strong>
            <small>Safari · Web Clip</small>
            <p>Descarcă profilul Web Clip direct de aici. După descărcare, iPhone îți va arăta „Profil descărcat”; îl instalezi din Configurări → General → VPN și gestionare dispozitiv.</p>
            <button type="button" id="iosInstallHelp">📥 Descarcă Web Clip pentru iPhone</button>
          </article>
          <article class="install-device-card">
            <div class="install-device-icon">🤖</div><strong>Android</strong>
            <small>Instalare PWA</small>
            <p>Deschide site-ul în Chrome → meniul ⋮ → „Instalați aplicația” sau „Adăugați la ecranul principal”.</p>
            <button type="button" id="androidInstallBtn">Instalează</button>
          </article>
          <article class="install-device-card">
            <div class="install-device-icon">🪟</div><strong>Windows / PC</strong>
            <small>Chrome / Edge</small>
            <p>Deschide site-ul în Chrome sau Edge și folosește pictograma Instalează din bara de adrese sau meniul browserului.</p>
            <button type="button" id="pcInstallBtn">Instalează</button>
          </article>
        </div>
        <small id="installDeviceStatus" class="install-status" aria-live="polite">Alege dispozitivul pentru instrucțiuni sau instalare.</small>
        <div class="install-note"><b>Despre APK:</b> versiunea actuală se instalează pe Android ca PWA. Un fișier APK separat necesită împachetare și semnare Android; nu este inclus în acest ZIP.</div>
        <div class="setting-row">
          <div><strong>🔔 Notificări</strong><small>Permite notificările browserului</small></div>
          <button id="enableNotifications">Activează</button>
        </div>
      </section>

      <section class="settings-group">
        <h3>📥 Conținut descărcabil</h3>
        <p class="install-intro">Aplicația poate păstra fișierele principale în cache pentru acces mai rapid și pentru vizualizarea paginilor deja încărcate când conexiunea lipsește.</p>
        <div class="setting-row"><div><strong>📦 Pregătește aplicația pentru offline</strong><small>Salvează resursele disponibile pe acest dispozitiv</small></div><button type="button" id="cacheAppBtn">Descarcă</button></div>
        <small id="cacheAppStatus" class="install-status" aria-live="polite"></small>
      </section>

      <!-- JOC FAVORIT -->

      <section class="settings-group">
        <h3>🚜 Preferințe joc</h3>

        <div class="setting-row">
          <div>
            <strong>Joc favorit</strong>
            <small>Alege ediția preferată</small>
          </div>

          <select id="favoriteGame">
            ${games.map(g => `
              <option value="${g}">FS ${g}</option>
            `).join("")}
          </select>
        </div>

        <div class="setting-row">
          <div>
            <strong>Platformă</strong>
            <small>Platforma de joc</small>
          </div>

          <select id="platform">
            <option>PC</option>
            <option>PlayStation</option>
            <option>Xbox</option>
            <option>Mac</option>
          </select>
        </div>
      </section>

      <!-- DATE -->

      <section class="settings-group">
        <h3>💾 Date și aplicație</h3>

        <div class="setting-row">
          <div>
            <strong>Backup setări</strong>
            <small>Exportă preferințele într-un fișier</small>
          </div>
          <button id="exportPrefs">Export</button>
        </div>

        <div class="setting-row" style="align-items:flex-start;flex-direction:column;gap:10px">
          <div>
            <strong>📦 Importă conținut din altă aplicație</strong>
            <small>Alege un backup ZIP sau JSON. Utilajele, ghidurile, imaginile și datele vor fi păstrate separat, fără să șteargă conținutul existent.</small>
          </div>
          <input id="fsImportFile" type="file" accept=".zip,.json,application/zip,application/json" style="width:100%;max-width:100%">
          <button type="button" id="fsImportStart">📥 IMPORTĂ BACKUP</button>
          <small id="fsImportStatus" role="status" aria-live="polite">Acceptă arhive ZIP cu fișier JSON de date sau exporturi JSON.</small>
        </div>

        <div class="setting-row">
          <div>
            <strong>Resetare</strong>
            <small>Revino la setările implicite</small>
          </div>
          <button id="resetPrefs">Reset</button>
        </div>

        <div class="setting-row">
          <div>
            <strong>Despre aplicație</strong>
            <small>Farming Simulator GUIDE PRO</small>
          </div>
          <button id="aboutApp">Despre</button>
        </div>
      </section>

      <!-- SALVARE -->

      <div class="settings-savebar">
        <button class="settings-save" id="saveSettings">
          💾 SALVEAZĂ SETĂRILE
        </button>
      </div>

    </div>
  `;

  // ================= INCARCARE SETARI =================

  const ids = [
    "prefLanguage",
    "prefTheme",
    "prefContrast",
    "prefAnimations",
    "prefVibration",
    "prefLargeText",
    "favoriteGame",
    "platform"
  ];

  ids.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;

    if (el.type === "checkbox") {
      const key = id.replace("pref", "").toLowerCase();
      el.checked = !!p[key];
    } else {
      el.value = p[id] ??
        (id === "favoriteGame" ? "25" : "PC");
    }
  });

  // ================= BACK =================

  document.getElementById("settingsBack").onclick = () => {
    go(previousPage === "settings" ? "home" : previousPage);
  };

  // ================= PROFIL GOOGLE =================

  const profileName = document.getElementById("profileName");
  const profileEmail = document.getElementById("profileEmail");
  const profileAvatar = document.getElementById("profileAvatar");
  const connectButton = document.getElementById("connectGoogle");

  const photoInput = document.getElementById("profilePhotoInput");
  const customPhotoKey = "fs-guide-pro-custom-profile-photo";

  // Afisare fotografie profil

  function showProfilePhoto(src) {
    profileAvatar.innerHTML = "";

    if (!src) {
      profileAvatar.textContent = "👤";
      return;
    }

    const img = document.createElement("img");
    img.src = src;
    img.alt = "Fotografie profil";

    img.style.cssText = `
      width:100%;
      height:100%;
      object-fit:cover;
      border-radius:50%;
      display:block;
    `;

    profileAvatar.appendChild(img);
  }

  // ================= GALERIE =================

  document.getElementById("chooseProfilePhoto").onclick = () => {
    photoInput.click();
  };

  photoInput.onchange = () => {
    const file = photoInput.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Alege un fișier imagine.");
      photoInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        localStorage.setItem(customPhotoKey, reader.result);
        showProfilePhoto(reader.result);
      } catch (err) {
        alert("Poza este prea mare. Alege o fotografie mai mică.");
        console.error(err);
      }
    };

    reader.readAsDataURL(file);
  };

  // ================= RESET POZA =================

  document.getElementById("resetProfilePhoto").onclick = () => {
    localStorage.removeItem(customPhotoKey);
    photoInput.value = "";
    refreshGoogleProfile();
  };

  // ================= GOOGLE PROFILE =================

  async function refreshGoogleProfile() {
    const supabase = window.fsSupabase;

    if (!supabase) {
      profileName.textContent = "Contul meu";
      profileEmail.textContent = "Supabase nu este configurat";
      connectButton.textContent = "Conectare";
      showProfilePhoto(localStorage.getItem(customPhotoKey) || "");
      return;
    }

    const {
      data: { session },
      error
    } = await supabase.auth.getSession();

    if (error) {
      console.warn("Nu am putut citi sesiunea:", error.message);
    }

    const user = session?.user;

    if (user) {
      const metadata = user.user_metadata || {};

      profileName.textContent =
        metadata.full_name ||
        metadata.name ||
        user.email ||
        "Utilizator";

      profileEmail.textContent =
        user.email || "Cont Google conectat";

      const avatarUrl =
        metadata.avatar_url ||
        metadata.picture;

      showProfilePhoto(
        localStorage.getItem(customPhotoKey) ||
        avatarUrl ||
        ""
      );

      connectButton.textContent = "Deconectare";

      connectButton.onclick = async () => {
        const { error: signOutError } =
          await supabase.auth.signOut();

        if (signOutError) {
          alert(
            "Deconectarea a eșuat: " +
            signOutError.message
          );
        }

        await refreshGoogleProfile();
      };

    } else {
      profileName.textContent = "Contul meu";
      profileEmail.textContent =
        "Conectează-te pentru sincronizare";

      showProfilePhoto(
        localStorage.getItem(customPhotoKey) || ""
      );

      connectButton.textContent = "Conectare Google";

      connectButton.onclick = async () => {
        const { error: oauthError } =
          await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
              redirectTo: window.location.href.split("#")[0]
            }
          });

        if (oauthError) {
          alert(
            "Conectarea Google a eșuat: " +
            oauthError.message
          );
        }
      };
    }
  }

  refreshGoogleProfile();

  // Actualizare profil dupa login/logout

  if (!window.fsProfileListenerAdded && window.fsSupabase) {
    window.fsProfileListenerAdded = true;

    window.fsSupabase.auth.onAuthStateChange(() => {
      setTimeout(() => {
        if (document.getElementById("profileEmail")) {
          refreshGoogleProfile();
        }
      }, 0);
    });
  }

  // ================= FUNDALURI PERSONALIZATE =================
  const bgChoices = document.getElementById("backgroundChoices");
  const bgFiles = [
    "photo-1500382017468-9049fed747ef","photo-1500937386664-56d1dfef3854","photo-1472396961693-142e6e269027","photo-1499529112087-3cb3b73d4af5" ,
    "photo-1592982537447-7440770cbfc9","photo-1500382017468-9049fed747ef","photo-1470071459604-3b5ec3a7fe05","photo-1511497584788-876760111969",
    "photo-1441974231531-c6227db76b6e","photo-1500530855697-b586d89ba3ee","photo-1470252649378-9c29740c9fa8","photo-1464822759023-fed622ff2c3b",
    "photo-1500534623283-312aade485b7","photo-1470770841072-f978cf4d019e","photo-1501785888041-af3ef285b470","photo-1518837695005-2083093ee35b",
    "photo-1500534314209-a25ddb2bd429","photo-1469474968028-56623f02e42e","photo-1519681393784-d120267933ba","photo-1473448912268-2022ce9509d8"
  ];
  const bgUrls = bgFiles.map(id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=75`);
  if (bgChoices) {
    bgChoices.innerHTML = bgUrls.map((url,i)=>`<button type="button" class="background-choice ${p.customBackground===url?'selected':''}" data-bg="${url}" style="background-image:url('${url}')" aria-label="Fundal ${i+1}"><span>${i+1}</span></button>`).join("");
    bgChoices.querySelectorAll("[data-bg]").forEach(btn=>btn.onclick=()=>{p.customBackground=btn.dataset.bg;document.documentElement.style.setProperty("--user-background",`url("${p.customBackground}")`);bgChoices.querySelectorAll(".background-choice").forEach(x=>x.classList.toggle("selected",x===btn));});
  }
  document.getElementById("uploadBackgroundBtn").onclick=()=>document.getElementById("backgroundUpload").click();
  document.getElementById("backgroundUpload").onchange=e=>{const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith("image/"))return alert("Alege o imagine.");if(f.size>5*1024*1024)return alert("Imaginea trebuie să aibă maximum 5 MB.");const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const scale=Math.min(1,1400/Math.max(img.width,img.height));const canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);p.customBackground=canvas.toDataURL("image/jpeg",0.72);document.documentElement.style.setProperty("--user-background",`url("${p.customBackground}")`);};img.src=r.result;};r.readAsDataURL(f);};
  document.getElementById("clearBackground").onclick=()=>{p.customBackground="";document.documentElement.style.removeProperty("--user-background");bgChoices?.querySelectorAll(".background-choice").forEach(x=>x.classList.remove("selected"));};

  // ================= SALVARE SETARI =================

  document.getElementById("saveSettings").onclick = () => {
    const next = {
      ...getPrefs(),

      language:
        document.getElementById("prefLanguage").value,

      theme:
        document.getElementById("prefTheme").value,

      contrast:
        document.getElementById("prefContrast").checked,

      animations:
        document.getElementById("prefAnimations").checked,

      vibration:
        document.getElementById("prefVibration").checked,

      largeText:
        document.getElementById("prefLargeText").checked,

      favoriteGame:
        document.getElementById("favoriteGame").value,

      platform:
        document.getElementById("platform").value,
      customBackground: p.customBackground || ""
    };

    savePrefs(next);
    renderApp();
    openSettings();

    alert("Setările au fost salvate!");
  };

  // ================= NOTIFICARI =================

  document.getElementById("enableNotifications").onclick =
    async () => {
      if (!("Notification" in window)) {
        alert("Browserul nu suportă notificări.");
        return;
      }

      alert(
        "Permisiune: " +
        await Notification.requestPermission()
      );
    };

  // ================= INSTALARE =================

  const legacyInstallHelp = document.getElementById("installHelp");
  if (legacyInstallHelp) legacyInstallHelp.onclick = () => {
    alert(
      /iPhone|iPad/i.test(navigator.userAgent)
        ? "Safari: Partajare → Add to Home Screen."
        : "Din meniul browserului alege Install/Add to Home Screen."
    );
  };

  // ================= RESET SETARI =================

  document.getElementById("resetPrefs").onclick = () => {
    if (confirm("Resetezi toate setările?")) {
      localStorage.removeItem(prefKey);
      applyPrefs();
      openSettings();
    }
  };

  // ================= EXPORT =================

  document.getElementById("exportPrefs").onclick = () => {
    const blob = new Blob(
      [JSON.stringify(getPrefs(), null, 2)],
      { type: "application/json" }
    );

    const a = document.createElement("a");

    a.href = URL.createObjectURL(blob);
    a.download = "fs-guide-pro-settings.json";
    a.click();

    URL.revokeObjectURL(a.href);
  };

  // ================= IMPORT BACKUP DIN ALTA APLICATIE =================
  const importButton = document.getElementById("fsImportStart");
  if (importButton) importButton.onclick = async () => {
    const picker = document.getElementById("fsImportFile");
    const status = document.getElementById("fsImportStatus");
    const file = picker?.files?.[0];
    if (!file) { status.textContent = "Alege mai întâi fișierul ZIP sau JSON."; return; }
    if (file.size > 250 * 1024 * 1024) { status.textContent = "Fișierul depășește limita de 250 MB."; return; }
    importButton.disabled = true;
    status.textContent = "Se verifică backupul...";
    try {
      let payload = null;
      const assets = [];
      const isZip = /\.zip$/i.test(file.name) || file.type === "application/zip";
      if (isZip) {
        if (!window.JSZip) {
          await new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js";
            script.onload = resolve;
            script.onerror = () => reject(new Error("Nu s-a putut încărca modulul pentru arhive ZIP. Verifică internetul și încearcă din nou."));
            document.head.appendChild(script);
          });
        }
        const zip = await JSZip.loadAsync(file, { checkCRC32: true });
        const entries = Object.values(zip.files).filter(entry => !entry.dir);
        if (!entries.length) throw new Error("Arhiva ZIP este goală.");
        const jsonEntries = entries.filter(entry => /\.json$/i.test(entry.name));
        const preferred = jsonEntries.sort((a,b) => {
          const score = name => /(^|\/)(export|backup|data|content|manifest)\.json$/i.test(name) ? 0 : 1;
          return score(a.name) - score(b.name);
        });
        for (const entry of preferred) {
          try {
            const text = await entry.async("text");
            const parsed = JSON.parse(text);
            if (parsed && typeof parsed === "object") { payload = parsed; break; }
          } catch (_) {}
        }
        if (!payload) throw new Error("Nu am găsit în ZIP un fișier JSON valid cu datele exportate. Cere celeilalte aplicații să includă export.json sau data.json.");
        for (const entry of entries) {
          if (/\.(png|jpe?g|webp|gif|svg|mp4|webm|pdf)$/i.test(entry.name)) {
            const blob = await entry.async("blob");
            assets.push({ name: entry.name, blob, type: blob.type || "application/octet-stream", size: blob.size });
          }
        }
      } else {
        payload = JSON.parse(await file.text());
        if (!payload || typeof payload !== "object") throw new Error("Fișierul JSON nu conține un obiect sau o listă validă.");
      }
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open("fs-guide-pro-imports", 1);
        request.onupgradeneeded = () => {
          const d = request.result;
          if (!d.objectStoreNames.contains("packages")) d.createObjectStore("packages", { keyPath: "id" });
          if (!d.objectStoreNames.contains("assets")) d.createObjectStore("assets", { keyPath: "id" });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error("Nu s-a putut deschide spațiul local de stocare."));
      });
      const packageId = "import-" + Date.now();
      const packageRecord = { id: packageId, name: file.name, importedAt: new Date().toISOString(), payload, assetCount: assets.length, sourceSize: file.size };
      await new Promise((resolve, reject) => {
        const tx = db.transaction(["packages", "assets"], "readwrite");
        tx.objectStore("packages").put(packageRecord);
        assets.forEach((asset, index) => tx.objectStore("assets").put({ id: `${packageId}:${index}`, packageId, ...asset }));
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error || new Error("Salvarea backupului a eșuat."));
        tx.onabort = () => reject(tx.error || new Error("Salvarea backupului a fost anulată."));
      });
      db.close();
      const countItems = value => {
        if (Array.isArray(value)) return value.length;
        if (value && typeof value === "object") return Object.values(value).reduce((sum, item) => sum + (Array.isArray(item) ? item.length : 0), 0);
        return 0;
      };
      const itemCount = countItems(payload);
      status.textContent = `Import reușit: backupul „${file.name}” a fost salvat în aplicație. ${assets.length} fișiere media incluse${itemCount ? ` · ${itemCount} elemente în liste` : ""}. Conținutul original al aplicației a fost păstrat.`;
      alert("Backup importat și salvat în aplicație. Datele existente nu au fost șterse.");
    } catch (error) {
      console.error("Import backup:", error);
      status.textContent = "Import nereușit: " + (error?.message || "fișier invalid");
    } finally {
      importButton.disabled = false;
    }
  };

  // ================= INSTALLARE PE DISPOZITIVE =================
  const installStatus = document.getElementById("installDeviceStatus");
  const showInstallSteps = (kind) => {
    const messages = {
      ios: "iPhone/iPad: folosește Safari → Partajare → Adăugați la ecranul principal. Pentru profilul Web Clip, permite descărcarea, apoi Configurări → Profil descărcat → Instalează.",
      android: "Android: deschide site-ul în Chrome, apoi meniul ⋮ → Instalați aplicația sau Adăugați la ecranul principal. Dacă butonul de instalare nu apare, verifică să fii în Chrome și să ai conexiune HTTPS.",
      pc: "Windows / PC: deschide site-ul în Chrome sau Edge, apoi pictograma Instalează din bara de adrese sau meniul browserului → Aplicații → Instalează acest site ca aplicație."
    };
    if (installStatus) installStatus.textContent = messages[kind] || "Urmează instrucțiunile browserului pentru instalare.";
  };

  document.getElementById("iosInstallHelp")?.addEventListener("click", (event) => {
    event.preventDefault();
    const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (!isAppleMobile) {
      showInstallSteps("ios");
      return;
    }
    const profileUrl = new URL("Farming-Simulator-GUIDE-PRO-WebClip.mobileconfig", document.baseURI).href;
    if (installStatus) installStatus.textContent = "Se deschide profilul Web Clip. După ce Safari confirmă descărcarea, mergi la Configurări → Profil descărcat → Instalează.";
    // Navigarea directă permite iOS/Safari să recunoască tipul .mobileconfig.
    window.location.href = profileUrl;
  });

  document.getElementById("androidInstallBtn")?.addEventListener("click", async (event) => {
    event.preventDefault();
    const promptEvent = window.__fsDeferredInstallPrompt;
    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (installStatus) installStatus.textContent = choice?.outcome === "accepted" ? "Aplicația a fost instalată pe dispozitiv." : "Instalarea a fost anulată. O poți relua din meniul Chrome → Instalați aplicația.";
      } catch (_) { showInstallSteps("android"); }
      window.__fsDeferredInstallPrompt = null;
    } else showInstallSteps("android");
  });

  document.getElementById("pcInstallBtn")?.addEventListener("click", async (event) => {
    event.preventDefault();
    const promptEvent = window.__fsDeferredInstallPrompt;
    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (installStatus) installStatus.textContent = choice?.outcome === "accepted" ? "Aplicația a fost instalată pe PC." : "Instalarea a fost anulată. O poți relua din meniul browserului.";
      } catch (_) { showInstallSteps("pc"); }
      window.__fsDeferredInstallPrompt = null;
    } else showInstallSteps("pc");
  });

  document.getElementById("cacheAppBtn")?.addEventListener("click", async () => {
    const status = document.getElementById("cacheAppStatus");
    try {
      if (!("serviceWorker" in navigator)) throw new Error("Service Worker indisponibil");
      const reg = await navigator.serviceWorker.ready;
      const cache = await caches.open("fs-guide-pro-v8");
      const files = ["./", "./index.html", "./style.css", "./app.js", "./auth.js", "./admin.js", "./translations.js", "./manifest.json", "./icon.svg"];
      await Promise.all(files.map(async file => { try { const response = await fetch(file); if (response.ok) await cache.put(file, response); } catch (_) {} }));
      status.textContent = "Resursele disponibile au fost salvate pe acest dispozitiv. Unele funcții pot necesita internet.";
    } catch (err) { status.textContent = "Nu s-a putut pregăti conținutul offline. Verifică dacă site-ul este publicat prin HTTPS."; }
  });

  // ================= ABOUT =================

  document.getElementById("aboutApp").onclick = () => {
    alert(
      "Farming Simulator GUIDE PRO\nGhid neoficial."
    );
  };
}

// ================= EVENTS =================

document.querySelectorAll("[data-action=notifications]").forEach(b => {
  b.addEventListener("click", openSettings);
});

document.addEventListener("click", e => {
  if (
    getPrefs().vibration &&
    navigator.vibrate &&
    e.target.closest("button")
  ) {
    navigator.vibrate(25);
  }
});

// ================= TRANSLATIONS =================

function renderApp() {
  document.querySelectorAll("[data-go]").forEach(btn => {
    const id = btn.dataset.go;
    const key = id === "all" ? "all" : id;
    const span = btn.querySelector("span");

    if (span) {
      span.nextSibling.textContent = tr(key);
    } else if (btn.closest(".quick")) {
      const icons = {
        home: "⌂ ",
        all: "▱ ",
        fs25: "🎮 ",
        machines: "🚜 ",
        crops: "🌿 ",
        animals: "🐄 ",
        info: "ⓘ "
      };

      btn.textContent = (icons[id] || "") + tr(key);
    }
  });

  const hero = document.querySelector(".hero-copy");

  if (hero) {
    hero.querySelector(".pill").textContent = "NEW";
    hero.querySelector("p").textContent = tr("description");
    hero.querySelector(".cta").textContent = tr("enter");
  }

  const heads = document.querySelectorAll(".section-head h2");
  const keys = ["all", "categories", "popular", "news"];

  heads.forEach((h, i) => {
    if (keys[i]) h.textContent = tr(keys[i]);
  });

  document.querySelectorAll(".section-head button").forEach(b => {
    b.textContent = tr("viewAll");
  });

  renderGames();
}

// ================= START =================

applyPrefs();
renderGames();
renderApp();
// ================= CMS ADMIN (Alex) =================
// Adaugă editor pentru articole și elemente noi în Supabase.
(() => {
  const CMS_ADMIN = "alexandrujoanta6@gmail.com";
  const CMS_TABLE = "fs_public_content";
  let cmsUser = null;
  let cmsRows = [];
  let cmsCategory = "general";
  const cmsSlug = (s) => String(s || "item").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const cmsEsc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function cmsIsAdmin(){ return (cmsUser?.email || "").toLowerCase() === CMS_ADMIN; }
  function cmsCategoryForPage(id){ return ({machines:"machines",crops:"crops",animals:"animals",guides:"guides",fs25:"fs25",info:"info",all:"all"})[id] || "general"; }
  async function cmsLoad(){
    const sb=window.fsSupabase; if(!sb) return;
    const {data:{session}}=await sb.auth.getSession(); cmsUser=session?.user||null;
    const {data,error}=await sb.from(CMS_TABLE).select("*").order("created_at",{ascending:false});
    if(error){console.warn("CMS:",error.message);return;} cmsRows=data||[];
  }
  function cmsModal(row={}){
    if(!cmsIsAdmin()) return;
    const old=document.getElementById("fsCmsModal"); if(old)old.remove();
    const modal=document.createElement("div"); modal.id="fsCmsModal";
    modal.style.cssText="position:fixed;inset:0;z-index:99999;background:#000b;display:grid;place-items:center;padding:16px;overflow:auto";
    modal.innerHTML=`<form id="fsCmsForm" style="background:#101b12;color:#eaffea;border:1px solid #4b8d35;border-radius:16px;padding:20px;width:min(520px,100%);display:grid;gap:12px;max-height:90vh;overflow:auto">
      <h2 style="margin:0;color:#a4f31c">✏️ Editor GUIDE PRO</h2>
      <label>Categorie<select name="category" style="width:100%;padding:10px"><option value="machines">Utilaje</option><option value="crops">Culturi</option><option value="animals">Animale</option><option value="guides">Ghiduri</option><option value="fs25">FS25</option><option value="info">Info</option><option value="general">General</option></select></label>
      <label>Titlu<input name="title" required maxlength="180" style="width:100%;padding:10px" value="${cmsEsc(row.title||"")}"></label>
      <label>Descriere / conținut<textarea name="body" rows="6" style="width:100%;padding:10px">${cmsEsc(row.body||row.content||"")}</textarea></label>
      <label>Link către sursă / pagina utilajului<input name="source_url" type="url" style="width:100%;padding:10px" placeholder="https://..." value="${cmsEsc(row.source_url||"")}"></label>
      <button type="button" id="fsCmsFetch" style="padding:10px;background:#243d20;color:#a4f31c;border:1px solid #4b8d35;border-radius:8px">✨ Preia automat titlul, descrierea și imaginea din link</button>
      <label>URL imagine<input name="image_url" style="width:100%;padding:10px" placeholder="https://..." value="${cmsEsc(row.image_url||"")}"></label>
      <label>Încarcă imagine din telefon/PC<input type="file" name="image" accept="image/*"></label>
      <fieldset style="border:1px solid #456b34;border-radius:10px;padding:10px;display:grid;gap:8px"><legend>🚜 Date utilaj (opțional)</legend>
      <label>Marcă<input name="machine_brand" value="${cmsEsc(row.machine_brand||"")}" placeholder="John Deere"></label>
      <label>Model<input name="machine_model" value="${cmsEsc(row.machine_model||"")}" placeholder="8R 410"></label>
      <label>Putere (CP)<input name="horsepower" type="number" min="0" value="${cmsEsc(row.horsepower||"")}" placeholder="410"></label>
      <label>Viteză maximă (km/h)<input name="machine_speed" type="number" min="0" value="${cmsEsc(row.machine_speed||"")}" placeholder="50"></label>
      <label>Preț<input name="machine_price" value="${cmsEsc(row.machine_price||"")}" placeholder="450.000 €"></label>
      </fieldset>
      <small id="fsCmsStatus"></small><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="submit" style="padding:12px;background:#a4f31c;color:#071008;font-weight:bold">💾 Salvează</button>${row.id?'<button type="button" id="fsCmsDelete" style="padding:12px;background:#a33;color:white">🗑 Șterge</button>':''}<button type="button" id="fsCmsClose" style="padding:12px">Închide</button></div></form>`;
    document.body.append(modal); const form=modal.querySelector("form"); form.elements.category.value=row.category||cmsCategory;
    modal.querySelector("#fsCmsClose").onclick=()=>modal.remove();
    modal.querySelector("#fsCmsFetch").onclick=async()=>{
      const url=form.elements.source_url.value.trim(),status=modal.querySelector("#fsCmsStatus");
      if(!/^https?:\/\//i.test(url)){status.textContent="Introdu un link valid (https://).";return;}
      status.textContent="Se încearcă preluarea informațiilor...";
      try{
        const response=await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=false`);
        const json=await response.json();const d=json.data||{};
        if(d.title&&!form.elements.title.value)form.elements.title.value=d.title;
        if(d.description&&!form.elements.body.value)form.elements.body.value=d.description;
        if(d.image?.url&&!form.elements.image_url.value)form.elements.image_url.value=d.image.url;
        status.textContent="Datele publice au fost preluate unde au fost disponibile. Verifică puterea (CP) și specificațiile înainte de salvare.";
      }catch(err){status.textContent="Nu am putut citi pagina automat (poate blochează accesul). Completează datele manual.";}
    };
    modal.querySelector("#fsCmsDelete")?.addEventListener("click",async()=>{if(!confirm("Ștergi acest articol?"))return;const {error}=await window.fsSupabase.from(CMS_TABLE).delete().eq("id",row.id);if(error)alert(error.message);else{modal.remove();await cmsRefresh();}});
    form.onsubmit=async e=>{e.preventDefault();const status=modal.querySelector("#fsCmsStatus");status.textContent="Se salvează...";const sb=window.fsSupabase;if(!sb){status.textContent="Supabase nu este configurat.";return;}
      let image_url=form.elements.image_url.value.trim();const file=form.elements.image.files[0];
      if(file){const ext=(file.name.split(".").pop()||"jpg").toLowerCase();const path=`cms/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;const up=await sb.storage.from("fs-admin-images").upload(path,file,{upsert:true});if(up.error){status.textContent="Upload: "+up.error.message;return;}image_url=sb.storage.from("fs-admin-images").getPublicUrl(path).data.publicUrl;}
      const title=form.elements.title.value.trim(),category=form.elements.category.value;const payload={category,slug:row.slug||cmsSlug(title),title,body:form.elements.body.value.trim(),image_url,source_url:form.elements.source_url.value.trim()||null,machine_brand:form.elements.machine_brand.value.trim()||null,machine_model:form.elements.machine_model.value.trim()||null,horsepower:form.elements.horsepower.value?Number(form.elements.horsepower.value):null,machine_speed:form.elements.machine_speed.value?Number(form.elements.machine_speed.value):null,machine_price:form.elements.machine_price.value.trim()||null,updated_at:new Date().toISOString()};
      let q=row.id?sb.from(CMS_TABLE).update(payload).eq("id",row.id):sb.from(CMS_TABLE).upsert(payload,{onConflict:"slug"});const result=await q;if(result.error){status.textContent=result.error.message;return;}modal.remove();await cmsRefresh();
    };
  }
  async function cmsRefresh(){await cmsLoad();if(previousPage&&previousPage!=="home"&&previousPage!=="settings")go(previousPage);else cmsAddAdminButton();}
  function cmsAddAdminButton(){if(!cmsIsAdmin())return;const home=document.querySelector("#home");if(!home||document.getElementById("fsCmsAddHome"))return;const b=document.createElement("button");b.id="fsCmsAddHome";b.textContent="＋ Adaugă conținut (ADMIN)";b.className="cta";b.style.cssText="margin:12px;padding:12px;background:#a4f31c;color:#071008";b.onclick=()=>cmsModal({category:"general"});home.prepend(b);}
  function cmsDecoratePage(id){const page=document.querySelector("#page");if(!page)return;const cat=cmsCategoryForPage(id);const list=page.querySelector(".itemlist");
    // Creion de editare pe toate cardurile vizibile pentru administrator.
    if(cmsIsAdmin())page.querySelectorAll("article,.card,.machine-card").forEach(card=>{if(card.querySelector(":scope > .fs-cms-pencil"))return;const titleEl=card.querySelector("b,strong,h2,h3");if(!titleEl)return;const title=titleEl.textContent.trim();const b=document.createElement("button");b.className="fs-cms-pencil";b.type="button";b.textContent="✏️";b.title="Editează acest element";b.style.cssText="float:right;padding:7px 10px;background:#243d20;color:#a4f31c;border:1px solid #4b8d35;border-radius:9px;cursor:pointer";b.onclick=e=>{e.preventDefault();e.stopPropagation();const saved=cmsRows.find(r=>r.category===cat&&(r.slug===cmsSlug(title)||r.title===title));cmsModal(saved||{category:cat,title,body:card.querySelector("p")?.textContent||""});};card.append(b);});
    if(!list)return;
    // Override articole salvate după slug/titlu și atașează butoane admin.
    list.querySelectorAll("article").forEach((art,i)=>{const titleEl=art.querySelector("b,strong,h3");if(!titleEl)return;const title=titleEl.textContent.trim();const slug=cmsSlug(title);const saved=cmsRows.find(r=>r.category===cat&&(r.slug===slug||r.title===title));if(saved){titleEl.textContent=saved.title;const p=art.querySelector("p");if(p)p.textContent=saved.body||"";if(saved.image_url){const img=document.createElement("img");img.src=saved.image_url;img.alt=saved.title;img.style.cssText="width:100%;max-height:190px;object-fit:cover;border-radius:10px";art.prepend(img);}if(saved.horsepower||saved.machine_brand||saved.machine_model){const specs=document.createElement("p");specs.textContent=[saved.machine_brand,saved.machine_model,saved.horsepower?`${saved.horsepower} CP`:"",saved.machine_speed?`${saved.machine_speed} km/h`:"",saved.machine_price].filter(Boolean).join(" · ");art.append(specs);}art.dataset.cmsId=saved.id;}
      if(cmsIsAdmin()){const edit=document.createElement("button");edit.type="button";edit.textContent="✏️ Editează";edit.style.cssText="margin-top:8px;padding:8px;background:#243d20;color:#a4f31c;border:1px solid #4b8d35;border-radius:8px";edit.onclick=e=>{e.stopPropagation();cmsModal(saved||{category:cat,title,body:art.querySelector("p")?.textContent||"",slug});};art.append(edit);}
    });
    cmsRows.filter(r=>r.category===cat&&!list.querySelector(`[data-cms-id="${r.id}"]`)).forEach(r=>{const art=document.createElement("article");art.dataset.cmsId=r.id;art.innerHTML=`${r.image_url?`<img src="${cmsEsc(r.image_url)}" alt="" style="width:100%;max-height:190px;object-fit:cover;border-radius:10px">`:""}<b>${cmsEsc(r.title)}</b><p>${cmsEsc(r.body||"")}</p>${r.horsepower?`<p><b>${cmsEsc(r.horsepower)} CP</b></p>`:""}${r.source_url?`<a href="${cmsEsc(r.source_url)}" target="_blank" rel="noopener">Sursă / detalii</a>`:""}`;if(cmsIsAdmin()){const e=document.createElement("button");e.textContent="✏️ Editează";e.onclick=()=>cmsModal(r);art.append(e);}list.append(art);});
    if(cmsIsAdmin()){const add=document.createElement("button");add.className="cta";add.textContent="＋ Adaugă articol";add.style="margin:12px 0;padding:12px;background:#a4f31c;color:#071008";add.onclick=()=>cmsModal({category:cat});list.append(add);}
  }
  // Integrare cu navigarea existentă fără să înlocuiască funcțiile originale.
  const oldGo=window.go;
  if(typeof oldGo==="function")window.go=function(id){oldGo(id);if(id!=="home"&&id!=="settings")cmsDecoratePage(id);};
  document.addEventListener("DOMContentLoaded",async()=>{await cmsLoad();cmsAddAdminButton();if(previousPage&&previousPage!=="home")cmsDecoratePage(previousPage);});
  if(window.fsSupabase)window.fsSupabase.auth.onAuthStateChange(()=>setTimeout(cmsRefresh,100));
})();
