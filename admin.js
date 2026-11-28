(() => {
  const sb = window.fsSupabase;
  if (!sb) return console.error("Supabase lipsește.");

  const ADMIN_EMAIL = "alexandrujoanta6@gmail.com";
  const CONTENT = "fs_public_content";
  const MSG = "fs_public_messages";
  let editingId = null;

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
    ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  async function admin() {
    const {data} = await sb.auth.getUser();
    const yes = data.user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
    window.fsIsAdmin = yes;
    document.body.classList.toggle("fs-is-admin", yes);
    return yes;
  }

  function styles() {
    if ($("fsProStyles")) return;
    const s = document.createElement("style");
    s.id = "fsProStyles";
    s.textContent = `
      #fsAdminOpen{position:fixed;right:15px;bottom:90px;z-index:9998}
      #fsAdminBox{position:fixed;inset:2%;z-index:10000;overflow:auto;
        background:#07120b;color:#f2f7f1;border:1px solid #9df21b;
        border-radius:22px;padding:18px;box-shadow:0 0 0 9999px #000b}
      #fsAdminBox *{box-sizing:border-box}
      #fsAdminBox input,#fsAdminBox textarea,#fsAdminBox select{
        width:100%;padding:12px;margin:7px 0;background:#142319;
        color:white;border:1px solid #456b34;border-radius:10px}
      #fsAdminBox button{padding:10px 13px;margin:4px;background:#19351d;
        color:#9df21b;border:1px solid #456b34;border-radius:10px;font-weight:bold}
      #fsAdminBox .primary{background:#9df21b;color:#14200a}
      #fsAdminBox .admin-item{padding:12px;border-bottom:1px solid #29472d}
      #fsAdminBox h2,#fsAdminBox h3{color:#9df21b}
      .messages-badge{position:absolute;top:-5px;right:-5px;background:#ff3535;
        color:white;border-radius:50%;min-width:17px;height:17px;font-size:10px;
        display:grid;place-items:center}
      #messagesButton{position:relative}
      #messagesBadge[hidden]{display:none}
      .video-edit{position:absolute;right:18px;bottom:18px;z-index:5;width:58px;height:58px;border:0;border-radius:50%;background:#9df21b;color:#111;font-size:25px;box-shadow:0 5px 20px #0008;cursor:pointer}\n      .fs-hero-video{position:relative}\n      #fsMessagesPage{max-width:850px;margin:auto;padding:18px 14px 110px}
      .fs-message{background:linear-gradient(145deg,#14251a,#0b160e);
        border:1px solid #355b30;border-radius:16px;padding:16px;margin:12px 0}
      .fs-message h3{color:#9df21b;margin:0 0 8px}
      .fs-message small{color:#9cae9f}
      .fs-message p{white-space:pre-wrap;line-height:1.5}
      .fs-message.unread{border-color:#9df21b;box-shadow:0 0 15px #9df21b18}
    `;
    document.head.append(s);
  }

  async function openAdmin() {
    if (!await admin()) return alert("Acces doar pentru Alex.");
    let box = $("fsAdminBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "fsAdminBox";
      document.body.append(box);
    }

    box.innerHTML = `
      <header style="display:flex;justify-content:space-between;align-items:center">
        <h2>🚜 ADMIN PANEL PRO</h2>
        <button id="apClose">✖ Închide</button>
      </header>
      <p>Administrator: Alex · Farming Simulator GUIDE PRO</p>

      <h3>🎬 Videoclip principal FS25</h3>
      <p>Configurează videoclipul comun tuturor vizitatorilor.</p>
      <button class="primary" id="heroVideoConfigure">✏️ Video fundal</button>
      <hr>

      <h3>📢 Publică mesaj</h3>
      <input id="msgTitle" placeholder="Titlu anunț">
      <textarea id="msgBody" rows="4" placeholder="Scrie mesajul pentru comunitate..."></textarea>
      <select id="msgType">
        <option value="normal">📣 Anunț</option>
        <option value="important">⚠️ Important</option>
        <option value="update">🚜 Update</option>
      </select>
      <button class="primary" id="msgSend">🚀 Publică mesajul</button>
      <p id="msgStatus"></p>
      <hr>
      <h3>📨 Mesaje publicate</h3>
      <div id="msgAdminList">Se încarcă...</div>
      <hr>
      <h3>📚 Conținut site</h3>
      <form id="contentForm">
        <select id="cCategory">
          <option value="games">Jocuri</option><option value="machines">Utilaje</option>
          <option value="crops">Culturi</option><option value="animals">Animale</option>
          <option value="guides">Ghiduri</option><option value="info">Info</option>
        </select>
        <input id="cSlug" placeholder="Slug / identificator">
        <input id="cTitle" required placeholder="Titlu">
        <textarea id="cBody" rows="4" required placeholder="Descriere"></textarea>
        <input id="cImage" type="url" placeholder="URL imagine">
        <button class="primary">💾 Salvează conținut</button>
        <button type="button" id="cReset">＋ Nou</button>
      </form>
      <p id="cStatus"></p>
      <div id="contentList">Se încarcă...</div>
    `;

    $("apClose").onclick = () => box.remove();
    $("msgSend").onclick = sendMessage;
    $("heroVideoSave").onclick = saveHeroVideo;
    $("heroVideoRemove").onclick = removeHeroVideo;
    $("cReset").onclick = resetContent;
    $("contentForm").onsubmit = saveContent;
    await loadMessagesAdmin();
    await loadContent();
  }

  function youtubeId(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtu.be")) return u.pathname.slice(1).split("/")[0];
      if (u.hostname.includes("youtube.com")) return u.searchParams.get("v") || u.pathname.split("/embed/")[1]?.split("/")[0] || "";
    } catch {}
    return "";
  }

  async function getHeroVideoRow() {
    const {data,error}=await sb.from(CONTENT).select("*").eq("slug","hero-video").maybeSingle();
    if(error) throw error;
    return data;
  }

  async function saveHeroVideo(config = {}) {
    if(!await admin())return;
    const status=$("heroVideoStatus") || $("videoModalStatus");
    if(status) status.textContent="Se publică...";
    let videoUrl=config.url || $("heroVideoUrl")?.value.trim() || "";
    const file=config.file || $("heroVideoFile")?.files?.[0];
    let videoType="youtube";
    if(file){
      if(!["video/mp4","video/webm","video/quicktime"].includes(file.type)) return status.textContent="Alege MP4, WebM sau MOV.";
      if(file.size>50*1024*1024) return status.textContent="Videoclipul trebuie să aibă maximum 50 MB.";
      const path=`hero/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
      const up=await sb.storage.from("fs-admin-videos").upload(path,file,{upsert:true,contentType:file.type});
      if(up.error)return status.textContent="Eroare upload: "+up.error.message;
      videoUrl=sb.storage.from("fs-admin-videos").getPublicUrl(path).data.publicUrl;
      videoType="file";
    } else if(!videoUrl.startsWith("http") || (videoType==="youtube" && !youtubeId(videoUrl))) {
      // Direct MP4 links are also accepted.
      if(!/\.(mp4|webm|mov)(\?|$)/i.test(videoUrl)) return status.textContent="Introdu un link YouTube valid sau încarcă un videoclip.";
      videoType="file";
    }
    const settings={autoplay:config.autoplay!==false,loop:config.loop!==false,muted:!!config.muted};
    const payload={category:"info",slug:"hero-video",title:"Videoclip principal FS25",body:videoUrl,image_url:JSON.stringify(settings),source_url:videoType,updated_at:new Date().toISOString()};
    let row; try{row=await getHeroVideoRow();}catch(e){return status.textContent="Eroare: "+e.message;}
    const result=row?await sb.from(CONTENT).update(payload).eq("id",row.id):await sb.from(CONTENT).insert(payload);
    if(result.error)return status.textContent="Eroare: "+result.error.message;
    if(status)status.textContent="✅ Videoclip publicat pentru toți utilizatorii.";
    await renderHeroVideo();
    $("videoConfigModal")?.remove();
  }

  function openVideoConfig(){
    if(!window.fsIsAdmin)return;
    getHeroVideoRow().then(row=>{
      let settings={autoplay:true,loop:true,muted:false};
      try{settings={...settings,...JSON.parse(row?.image_url||"{}")};}catch{}
      const oldUrl=row?.body||"";
      const modal=document.createElement("div");
      modal.id="videoConfigModal";
      modal.innerHTML=`
      <div class="vcm-backdrop"></div><section class="vcm-panel" role="dialog" aria-modal="true">
        <header><h2>✏️ Video fundal</h2><button type="button" class="vcm-close" aria-label="Închide">×</button></header>
        <div class="vcm-card"><h3>🎬 Video fundal</h3>
          <div class="vcm-preview" id="vcmPreview"><div class="vcm-thumb">🎬<br><b>Previzualizare video</b></div></div>
          <div class="vcm-actions"><label class="vcm-upload">📹 Încarcă MP4<input id="vcmFile" type="file" accept="video/mp4,video/webm,video/quicktime"></label>
          <button type="button" id="vcmRemove">Șterge video (revino la fundal normal)</button></div>
          <input id="vcmUrl" type="url" placeholder="Link YouTube" value="${esc(oldUrl)}">
          <div class="vcm-options">
            <label><input id="vcmAuto" type="checkbox" ${settings.autoplay?"checked":""}> Redare automată</label>
            <label><input id="vcmLoop" type="checkbox" ${settings.loop?"checked":""}> În buclă (loop)</label>
            <label><input id="vcmMuted" type="checkbox" ${settings.muted?"checked":""}> Fără sunet</label>
          </div><p id="videoModalStatus"></p>
        </div><footer><button class="vcm-save" id="vcmSave">Salvează</button><button class="vcm-cancel">Anulează</button></footer>
      </section>`;
      const css=document.createElement("style");
      css.textContent=`
      #videoConfigModal{position:fixed;inset:0;z-index:10020;color:#f4f7f2;font-family:inherit}
      #videoConfigModal .vcm-backdrop{position:absolute;inset:0;background:#000c}
      #videoConfigModal .vcm-panel{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(700px,96vw);max-height:92dvh;overflow:auto;background:#030904;border:1px solid #24452b;padding:24px 28px;border-radius:4px;box-shadow:0 20px 70px #000}
      #videoConfigModal header,#videoConfigModal footer{display:flex;align-items:center;justify-content:space-between;gap:12px}
      #videoConfigModal h2{font-size:24px;font-weight:600;margin:8px 0 24px}#videoConfigModal h3{margin:0 0 18px;font-size:20px}
      #videoConfigModal button,#videoConfigModal .vcm-upload{border:1px solid #24452b;border-radius:30px;background:#08170e;color:#eef6eb;padding:14px 18px;font-weight:600;cursor:pointer}
      #videoConfigModal .vcm-close{background:transparent;border:0;font-size:28px;padding:4px}
      #videoConfigModal .vcm-card{border:1px solid #24452b;border-radius:24px;padding:20px}
      #videoConfigModal .vcm-preview{height:clamp(170px,42vw,330px);overflow:hidden;border-radius:22px;background:#101b12;margin-bottom:18px}
      #videoConfigModal .vcm-preview iframe,#videoConfigModal .vcm-preview video{width:100%;height:100%;border:0;object-fit:cover}
      #videoConfigModal .vcm-thumb{height:100%;display:grid;place-content:center;text-align:center;font-size:38px;color:#9df21b}
      #videoConfigModal .vcm-actions{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
      #videoConfigModal .vcm-upload input{display:none}
      #videoConfigModal #vcmUrl{width:100%;box-sizing:border-box;padding:14px 18px;border:1px solid #24452b;border-radius:18px;background:#07130b;color:white;font-size:16px;margin:4px 0 16px}
      #videoConfigModal .vcm-options{display:flex;gap:18px;flex-wrap:wrap}
      #videoConfigModal .vcm-options label{display:flex;align-items:center;gap:8px}
      #videoConfigModal input[type=checkbox]{width:22px;height:22px;accent-color:#9df21b}
      #videoConfigModal footer{justify-content:flex-start;margin-top:18px}
      #videoConfigModal .vcm-save{background:#9df21b;color:#071006;border:0}
      @media(max-width:520px){#videoConfigModal .vcm-panel{padding:18px 14px;width:100vw;max-height:94dvh;border-radius:0}#videoConfigModal .vcm-card{padding:14px}#videoConfigModal .vcm-actions>*{flex:1;text-align:center;font-size:13px}}
      `;
      modal.append(css);document.body.append(modal);
      const preview=modal.querySelector("#vcmPreview");
      const showPreview=url=>{
        const id=youtubeId(url||"");
        if(id)preview.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=0&mute=1&playsinline=1" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
        else if(/\.(mp4|webm|mov)(\?|$)/i.test(url||""))preview.innerHTML=`<video src="${esc(url)}" controls muted playsinline></video>`;
        else preview.innerHTML='<div class="vcm-thumb">🎬<br><b>Previzualizare video</b></div>';
      };
      showPreview(oldUrl);
      modal.querySelector("#vcmUrl").addEventListener("input",e=>showPreview(e.target.value));
      modal.querySelector(".vcm-close").onclick=()=>modal.remove();
      modal.querySelector(".vcm-cancel").onclick=()=>modal.remove();
      modal.querySelector(".vcm-backdrop").onclick=()=>modal.remove();
      modal.querySelector("#vcmRemove").onclick=async()=>{if(confirm("Ștergi videoclipul pentru toți utilizatorii?")){await removeHeroVideo();modal.remove();}};
      modal.querySelector("#vcmSave").onclick=()=>saveHeroVideo({
        url:modal.querySelector("#vcmUrl").value.trim(),
        file:modal.querySelector("#vcmFile").files?.[0],
        autoplay:modal.querySelector("#vcmAuto").checked,
        loop:modal.querySelector("#vcmLoop").checked,
        muted:modal.querySelector("#vcmMuted").checked
      });
    });
  }
  async function removeHeroVideo(){
    if(!await admin()||!confirm("Elimini videoclipul pentru toți utilizatorii?"))return;
    const row=await getHeroVideoRow();
    if(row){const {error}=await sb.from(CONTENT).delete().eq("id",row.id);if(error)return $("heroVideoStatus").textContent=error.message;}
    $("heroVideoStatus").textContent="Videoclip eliminat."; await renderHeroVideo();
  }

  async function renderHeroVideo(){
    const area=$("fsHeroVideo"); if(!area)return;
    const {data,error}=await sb.from(CONTENT).select("title,body,source_url,image_url").eq("slug","hero-video").maybeSingle();
    if(error||!data?.body){area.innerHTML='<div class="video-placeholder"><span>🎬</span><b>Videoclipuri Farming Simulator</b><small>Adaugă un videoclip din panoul Admin</small></div>';return;}
    let settings={autoplay:true,loop:true,muted:false};try{settings={...settings,...JSON.parse(data.image_url||"{}")};}catch{}
    const isYoutube=!!youtubeId(data.body);
    const id=youtubeId(data.body);
    if(isYoutube){area.innerHTML=`<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=${settings.autoplay?1:0}&mute=${settings.muted?1:0}&loop=${settings.loop?1:0}&playlist=${encodeURIComponent(id)}&playsinline=1&rel=0" title="Farming Simulator video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><button class="video-sound" type="button" aria-label="Activează sau oprește sunetul">${settings.muted?"🔊 Activează sunetul":"🔇 Mut"}</button></div>`;
      const iframe=area.querySelector("iframe");area.querySelector(".video-sound").onclick=()=>{const u=new URL(iframe.src);u.searchParams.set("mute",u.searchParams.get("mute")==="1"?"0":"1");iframe.src=u.toString();area.querySelector(".video-sound").textContent=u.searchParams.get("mute")==="1"?"🔊 Activează sunetul":"🔇 Mut";};
    } else {area.innerHTML=`<div class="video-frame"><video src="${esc(data.body)}" ${settings.autoplay?"autoplay":""} ${settings.muted?"muted":""} ${settings.loop?"loop":""} playsinline controls></video><button class="video-sound" type="button">${settings.muted?"🔊 Activează sunetul":"🔇 Mut"}</button></div>`;const v=area.querySelector("video");area.querySelector(".video-sound").onclick=()=>{v.muted=!v.muted;area.querySelector(".video-sound").textContent=v.muted?"🔊 Activează sunetul":"🔇 Mut";};}
    if(window.fsIsAdmin&&!area.querySelector(".video-edit")){const b=document.createElement("button");b.className="video-edit";b.type="button";b.textContent="✏️";b.setAttribute("aria-label","Editează video fundal");b.onclick=openVideoConfig;area.append(b);}
  }

  async function sendMessage() {
    if (!await admin()) return;
    const title = $("msgTitle").value.trim();
    const body = $("msgBody").value.trim();
    const type = $("msgType").value;
    if (!title || !body) return $("msgStatus").textContent = "Completează titlul și mesajul.";

    $("msgStatus").textContent = "Se publică...";
    const {error} = await sb.from(MSG).insert({
      title, body, type, author:"Alex",
      created_at:new Date().toISOString()
    });
    if (error) return $("msgStatus").textContent = "Eroare: " + error.message;
    $("msgTitle").value = "";
    $("msgBody").value = "";
    $("msgStatus").textContent = "✅ Mesaj publicat!";
    await loadMessagesAdmin();
    await renderMessages();
  }

  async function loadMessagesAdmin() {
    const area = $("msgAdminList");
    if (!area) return;
    const {data,error} = await sb.from(MSG).select("*").order("created_at",{ascending:false});
    if (error) return area.textContent = error.message;
    area.innerHTML = (data||[]).map(m=>`
      <div class="admin-item">
        <b>${esc(m.title)}</b> · ${esc(m.type)}
        <p>${esc(m.body)}</p>
        <button data-medit="${esc(m.id)}">✏️ Editează</button>
        <button data-mdel="${esc(m.id)}">🗑 Șterge</button>
      </div>`).join("") || "Nu există mesaje.";

    area.querySelectorAll("[data-mdel]").forEach(b=>b.onclick=async()=>{
      if (!confirm("Ștergi mesajul?") || !await admin()) return;
      const {error}=await sb.from(MSG).delete().eq("id",b.dataset.mdel);
      if(error) alert(error.message);
      await loadMessagesAdmin(); await renderMessages();
    });

    area.querySelectorAll("[data-medit]").forEach(b=>b.onclick=async()=>{
      const m=data.find(x=>String(x.id)===b.dataset.medit);
      if(!m) return;
      const title=prompt("Titlu:",m.title);
      if(title===null)return;
      const body=prompt("Mesaj:",m.body);
      if(body===null)return;
      const {error}=await sb.from(MSG).update({title,body,updated_at:new Date().toISOString()}).eq("id",m.id);
      if(error)alert(error.message);
      await loadMessagesAdmin(); await renderMessages();
    });
  }

  async function saveContent(e) {
    e.preventDefault();
    if(!await admin())return;
    const payload={
      category:$("cCategory").value,
      slug:$("cSlug").value.trim()||null,
      title:$("cTitle").value.trim(),
      body:$("cBody").value.trim(),
      image_url:$("cImage").value.trim()||null,
      updated_at:new Date().toISOString()
    };
    const q=editingId
      ? sb.from(CONTENT).update(payload).eq("id",editingId)
      : sb.from(CONTENT).insert(payload);
    const {error}=await q;
    $("cStatus").textContent=error?"❌ "+error.message:"✅ Salvat!";
    if(!error){resetContent();await loadContent();await renderContent();}
  }

  function resetContent(){
    editingId=null;$("contentForm").reset();
    $("cStatus").textContent="Formular nou.";
  }

  async function loadContent(){
    const area=$("contentList");if(!area)return;
    const {data,error}=await sb.from(CONTENT).select("*").order("created_at",{ascending:false});
    if(error)return area.textContent=error.message;
    area.innerHTML=(data||[]).map(x=>`
      <div class="admin-item">
        <b>${esc(x.title)}</b> (${esc(x.category)})
        <button data-cedit="${esc(x.id)}">✏️</button>
        <button data-cdel="${esc(x.id)}">🗑</button>
      </div>`).join("");
    area.querySelectorAll("[data-cedit]").forEach(b=>b.onclick=()=>{
      const x=data.find(a=>String(a.id)===b.dataset.cedit);if(!x)return;
      editingId=x.id;$("cCategory").value=x.category;$("cSlug").value=x.slug||"";
      $("cTitle").value=x.title;$("cBody").value=x.body;$("cImage").value=x.image_url||"";
      $("cStatus").textContent="Editezi: "+x.title;
    });
    area.querySelectorAll("[data-cdel]").forEach(b=>b.onclick=async()=>{
      if(!confirm("Ștergi conținutul?")||!await admin())return;
      const {error}=await sb.from(CONTENT).delete().eq("id",b.dataset.cdel);
      if(error)alert(error.message);await loadContent();await renderContent();
    });
  }

  async function renderContent(){
    const {data,error}=await sb.from(CONTENT).select("*").order("created_at",{ascending:false});
    if(error)return;
    let area=$("fsCloudContent");
    if(!area){area=document.createElement("section");area.id="fsCloudContent";area.className="section";$("home")?.append(area);}
    if(!area)return;
    area.innerHTML=`<div class="section-head"><h2>📚 Conținut nou</h2></div>`+
      (data||[]).map(x=>`<article class="fs-message">
        ${x.image_url?`<img src="${esc(x.image_url)}" style="width:100%;max-height:240px;object-fit:cover;border-radius:12px">`:""}
        <small>${esc(x.category)}</small><h3>${esc(x.title)}</h3><p>${esc(x.body)}</p>
      </article>`).join("");
  }

  async function renderMessages(){
    const {data,error}=await sb.from(MSG).select("*").order("created_at",{ascending:false});
    if(error)return;
    const page=$("page");if(!page)return;
    page.hidden=false;$("home").hidden=true;
    page.innerHTML=`<section id="fsMessagesPage">
      <header class="settings-head"><h2>✉️ Mesaje</h2><button data-go="home">← Acasă</button></header>
      <p>📢 Anunțuri oficiale de la Alex · Doar citire</p>
      ${(data||[]).map(m=>`<article class="fs-message">
        <h3>${m.type==="important"?"⚠️":m.type==="update"?"🚜":"📣"} ${esc(m.title)}</h3>
        <small>Alex · ${new Date(m.created_at).toLocaleString("ro-RO")}</small>
        <p>${esc(m.body)}</p>
      </article>`).join("")||"<p>Nu există mesaje momentan.</p>"}
    </section>`;
    page.querySelector('[data-go="home"]').onclick=()=>{page.hidden=true;$("home").hidden=false;};
    localStorage.setItem("fsMessagesSeen",data?.[0]?.created_at||"");
    updateBadge(data||[]);
  }

  async function updateBadge(messages){
    const seen=localStorage.getItem("fsMessagesSeen")||"";
    const unread=messages.filter(m=>m.created_at>seen).length;
    const badge=$("messagesBadge");
    if(badge){badge.textContent=unread;badge.hidden=!unread;}
  }

  document.addEventListener("fs-open-messages",renderMessages);
  document.addEventListener("click",e=>{
    const go=e.target.closest("[data-go]")?.dataset.go;
    if(go==="messages")renderMessages();
  });

  async function init() {
    styles();

    const isAdmin = await admin();
    let b = $("fsAdminOpen");

    if (isAdmin) {
      // Creează butonul o singură dată și doar pentru administrator
      if (!b) {
        b = document.createElement("button");
        b.id = "fsAdminOpen";
        b.className = "cta";
        b.textContent = "🛠 Admin Panel";
        b.onclick = openAdmin;
        document.body.append(b);
      }
    } else {
      // Nu afișa panoul/butonul pentru ceilalți utilizatori
      b?.remove();
      $("fsAdminBox")?.remove();
    }

    await renderContent();
    await renderHeroVideo();

    const { data } = await sb
      .from(MSG)
      .select("*")
      .order("created_at", { ascending: false });

    updateBadge(data || []);
  }

  window.addEventListener("load",init);
  window.addEventListener("fs-admin-status",()=>admin());
  sb.auth.onAuthStateChange(()=>setTimeout(init,0));
})();