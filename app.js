
// ======================================================
// DENAYA BIRTHDAY WEBSITE — SUPABASE CLOUD EDITION
// ======================================================

const SUPABASE_URL = "https://hmjzxzfknhpmcsdqphxl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_kH6NM2ZmgkgiZbp9E59mDg_UlnyWBSn";
const BUCKET = "denaya-media";
const DB_KEY = "denayaBirthday_v1";

// 5 December 2026, 00:00 WIB
const birthdayMoment = new Date("2026-12-05T00:00:00+07:00").getTime();

let birthdayShown = false;
let supabaseClient = null;
let isAdmin = false;
let fireworksFrame = null;

// ======================================================
// DEFAULT DATA
// ======================================================

// PENTING: blankData harus dibuat sebelum loadLocal dipanggil.

const blankData = {
  settings: {
    welcome: "Some people make ordinary days feel a little more special. This little website is a place to keep the photos, stories, and moments worth remembering.",
    letter: "Happy birthday, Denaya!\n\nI hope this new chapter brings you happiness, laughter, and countless beautiful memories. Thank you for being part of so many little moments worth keeping.\n\nWith love ♡",
    cover: "",
    cover_path: "",
    aboutYouPath: "",
    tattooedHeartPath: ""
  },
  memories: [],
  ariana: [],
  stories: []
};

let data = loadLocal();

// ======================================================
// BIRTHDAY TIME SYSTEM
// ======================================================

function isBirthdayUnlocked() {
  return Date.now() >= birthdayMoment;
}

function getBirthdayTimeLeft() {
  const diff = Math.max(0, birthdayMoment - Date.now());

  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000)
  };
}

// ======================================================
// LETTER
// ======================================================

function openLetter() {
  if (!isBirthdayUnlocked()) {
    const time = getBirthdayTimeLeft();

    showModal(`
      <div style="text-align:center;padding:15px 5px">
        <div style="font-size:3.5rem;margin-bottom:10px">🔒</div>

        <h3 style="margin-bottom:12px">Still Sealed ♡</h3>

        <p>
          There's a little something waiting here for you.
          But this letter can only be opened when your special day begins.
        </p>

        <div style="
          display:flex;
          justify-content:center;
          gap:9px;
          flex-wrap:wrap;
          margin:22px 0;
        ">
          <div class="panel" style="padding:12px;min-width:58px">
            <strong style="font-size:1.5rem">${String(time.days).padStart(2, "0")}</strong>
            <div class="tiny">Days</div>
          </div>

          <div class="panel" style="padding:12px;min-width:58px">
            <strong style="font-size:1.5rem">${String(time.hours).padStart(2, "0")}</strong>
            <div class="tiny">Hours</div>
          </div>

          <div class="panel" style="padding:12px;min-width:58px">
            <strong style="font-size:1.5rem">${String(time.minutes).padStart(2, "0")}</strong>
            <div class="tiny">Minutes</div>
          </div>

          <div class="panel" style="padding:12px;min-width:58px">
            <strong style="font-size:1.5rem">${String(time.seconds).padStart(2, "0")}</strong>
            <div class="tiny">Seconds</div>
          </div>
        </div>

        <p style="color:#956a87;font-weight:bold">
          5 December 2026 · 00:00 WIB
        </p>

        <p class="tiny">
          Come back when the countdown reaches zero. ♡
        </p>
      </div>
    `);

    return;
  }

  showModal(`
    <h3>Dear Denaya ♡</h3>

    <p>${escapeHtml(data.settings.letter || "").replace(/\n/g, "<br>")}</p>

    <div style="text-align:right;color:#956a87">
      — with love ✧
    </div>
  `);
}

window.openLetter = openLetter;

// Prevent early clicks on letter buttons.
document.addEventListener("click", function(event) {
  if (!(event.target instanceof Element)) return;

  const trigger = event.target.closest('[onclick*="openLetter"]');

  if (!trigger || isBirthdayUnlocked()) return;

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();

  openLetter();
}, true);

// ======================================================
// LOCAL DATA
// ======================================================

function loadLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem(DB_KEY) || "{}");

    return {
      ...structuredClone(blankData),
      ...saved,
      settings: {
        ...blankData.settings,
        ...(saved.settings || {})
      },
      memories: saved.memories || [],
      ariana: saved.ariana || [],
      stories: saved.stories || []
    };
  } catch (error) {
    console.warn("Local data could not be loaded:", error);
    return structuredClone(blankData);
  }
}

function persistLocal() {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}

// ======================================================
// GENERAL HELPERS
// ======================================================

function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function showModal(html) {
  const body = document.getElementById("modalBody");
  const modal = document.getElementById("modal");

  if (!body || !modal) {
    console.error("Modal elements were not found.");
    return;
  }

  body.innerHTML = html;
  modal.classList.add("show");
}

function closeModal() {
  document.getElementById("modal")?.classList.remove("show");
}

function imageMarkup(src, alt) {
  return src
    ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">`
    : "<div class='placeholder'>✧<br><br>Photo memory</div>";
}

function status(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

// ======================================================
// ADMIN UI
// ======================================================

function setAdminUI(user) {
  isAdmin = !!user;

  const loginPanel = document.getElementById("adminLoginPanel");
  const controls = document.getElementById("adminControls");

  if (loginPanel) loginPanel.hidden = isAdmin;
  if (controls) controls.hidden = !isAdmin;

  document.querySelectorAll(".admin-only").forEach(el => {
    el.hidden = !isAdmin;
  });

  document.querySelectorAll(".card-actions").forEach(el => {
    el.hidden = !isAdmin;
  });

  status(
    "cloudStatus",
    isAdmin
      ? `Login sebagai ${user.email}. Konten tersimpan online.`
      : "Mode pengunjung — konten online hanya dapat dilihat."
  );
}

// ======================================================
// SUPABASE STORAGE
// ======================================================

function publicUrl(path) {
  if (!path || !supabaseClient) return "";

  return supabaseClient.storage
    .from(BUCKET)
    .getPublicUrl(path).data.publicUrl;
}

async function uploadImage(file, prefix) {
  if (!file) return "";

  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Ukuran gambar maksimal 8 MB.");
  }

  const ext = (file.name.split(".").pop() || "jpg")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "") || "jpg";

  const path = `${prefix}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabaseClient.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false
    });

  if (error) throw error;

  return path;
}

async function removeImage(path) {
  if (!path || !supabaseClient) return;

  const { error } = await supabaseClient.storage
    .from(BUCKET)
    .remove([path]);

  if (error) {
    console.warn("Storage cleanup:", error.message);
  }
}

// ======================================================
// LOAD CLOUD DATA
// ======================================================

async function loadCloud() {
  const [
    { data: rows, error: e1 },
    { data: settings, error: e2 }
  ] = await Promise.all([
    supabaseClient
      .from("scrapbook_items")
      .select("id,section,title,caption,event_date,image_path,sort_order")
      .order("sort_order"),

    supabaseClient
      .from("site_settings")
      .select("id,welcome_text,letter_text,cover_image_path,about_you_path,tattooed_heart_path")
      .eq("id", 1)
      .maybeSingle()
  ]);

  if (e1) throw e1;
  if (e2) throw e2;

  const next = {
    ...structuredClone(blankData),
    settings: { ...blankData.settings }
  };

  for (const row of (rows || [])) {
    const item = {
      id: row.id,
      title: row.title || "",
      caption: row.caption || "",
      date: row.event_date || "",
      text: row.caption || "",
      image: publicUrl(row.image_path),
      image_path: row.image_path || ""
    };

    if (row.section === "memory") next.memories.push(item);
    if (row.section === "ariana") next.ariana.push(item);
    if (row.section === "story") next.stories.push(item);
  }

  if (settings) {
    next.settings.welcome =
      settings.welcome_text || blankData.settings.welcome;

    next.settings.letter =
      settings.letter_text || blankData.settings.letter;

    next.settings.cover = settings.cover_image_path
      ? publicUrl(settings.cover_image_path)
      : "";

    next.settings.cover_path = settings.cover_image_path || "";
    next.settings.aboutYouPath = settings.about_you_path || "";
    next.settings.tattooedHeartPath = settings.tattooed_heart_path || "";
  }

  data = next;

  persistLocal();
  render();
}

async function ensureSettingsRow() {
  const { error } = await supabaseClient
    .from("site_settings")
    .upsert({
      id: 1,
      welcome_text: data.settings.welcome,
      letter_text: data.settings.letter
    }, { onConflict: "id" });

  if (error) throw error;
}

// ======================================================
// ADMIN LOGIN
// ======================================================

async function adminLogin() {
  const email = document.getElementById("adminEmail")?.value.trim();
  const password = document.getElementById("adminPassword")?.value;

  if (!email || !password) {
    status("loginStatus", "Masukkan email dan password admin.");
    return;
  }

  if (!supabaseClient) {
    status("loginStatus", "Supabase belum terhubung. Coba refresh halaman.");
    return;
  }

  status("loginStatus", "Sedang login...");

  const { data: result, error } = await supabaseClient.auth
    .signInWithPassword({ email, password });

  if (error) {
    status("loginStatus", "Login gagal: " + error.message);
    return;
  }

  setAdminUI(result.user);
  status("loginStatus", "Login berhasil.");

  try {
    await loadCloud();
  } catch (e) {
    status("cloudStatus", "Gagal memuat data: " + e.message);
  }
}

async function adminLogout() {
  if (!supabaseClient) return;

  await supabaseClient.auth.signOut();
  setAdminUI(null);
}

async function initCloud() {
  if (!window.supabase) {
    status("cloudStatus", "Library Supabase gagal dimuat. Periksa koneksi internet.");
    return;
  }

  supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
  );

  try {
    await loadCloud();

    const {
      data: { session }
    } = await supabaseClient.auth.getSession();

    setAdminUI(session?.user || null);

    if (session?.user) {
      await loadCloud();
    }

    supabaseClient.auth.onAuthStateChange((_event, session) => {
      setAdminUI(session?.user || null);
    });

    status(
      "cloudStatus",
      "Terhubung. Data galeri dan pengaturan dibaca dari cloud."
    );
  } catch (e) {
    status(
      "cloudStatus",
      "Koneksi gagal: " + e.message + ". Periksa policy SELECT dan bucket."
    );

    console.error(e);
  }
}

// ======================================================
// RENDER WEBSITE
// ======================================================

function render() {
  const welcomeText = document.getElementById("welcomeText");
  const welcomeInput = document.getElementById("welcomeInput");
  const letterInput = document.getElementById("letterInput");
  const coverPreview = document.getElementById("coverPreview");

  if (welcomeText) {
    welcomeText.textContent = data.settings.welcome || "";
  }

  if (welcomeInput) {
    welcomeInput.value = data.settings.welcome || "";
  }

  if (letterInput) {
    letterInput.value = data.settings.letter || "";
  }

  if (coverPreview) {
    coverPreview.innerHTML = data.settings.cover
      ? imageMarkup(data.settings.cover, "Cover photo")
      : "<div class='placeholder'>♡<br><br>Your favourite photo goes here<br><span class='tiny'>Add it in Edit My Website</span></div>";
  }

  renderGallery("memories", "memoryGallery");
  renderGallery("ariana", "arianaGallery");
  renderTimeline();

  document.querySelectorAll(".card-actions").forEach(el => {
    el.hidden = !isAdmin;
  });

  document.querySelectorAll(".admin-only").forEach(el => {
    el.hidden = !isAdmin;
  });
}

function renderGallery(type, id) {
  const key = type === "memory" ? "memories" : type;
  const items = data[key] || [];
  const root = document.getElementById(id);

  if (!root) return;

  root.innerHTML = items.length
    ? items.map((x, i) => `
      <article class="panel photo-card">
        ${imageMarkup(x.image, x.title)}

        <div class="photo-info">
          <h3>${escapeHtml(x.title || "A little moment")}</h3>
          <p>${escapeHtml(x.caption || "")}</p>

          <div class="card-actions" ${isAdmin ? "" : "hidden"}>
            <button class="small-btn" onclick="editPhoto('${type}',${i})">Edit</button>
            <button class="small-btn" onclick="deletePhoto('${type}',${i})">Delete</button>
          </div>
        </div>
      </article>
    `).join("")
    : `<div class="empty">No photos yet. ♡</div>`;
}

function renderTimeline() {
  const root = document.getElementById("timeline");
  if (!root) return;

  const items = data.stories || [];

  root.innerHTML = items.length
    ? items.map((x, i) => `
      <article class="event">
        <div class="panel">
          <time>${escapeHtml(x.date || "A special day")}</time>
          <h3>${escapeHtml(x.title)}</h3>
          <p>${escapeHtml(x.text || x.caption || "")}</p>

          ${x.image ? imageMarkup(x.image, x.title) : ""}

          <div class="card-actions" ${isAdmin ? "" : "hidden"}>
            <button class="small-btn" onclick="editStory(${i})">Edit</button>
            <button class="small-btn" onclick="deleteStory(${i})">Delete</button>
          </div>
        </div>
      </article>
    `).join("")
    : `<div class="empty">Your story starts here. ♡</div>`;
}

// ======================================================
// PHOTO MANAGEMENT
// ======================================================

function openPhotoForm(type, index = null) {
  if (!isAdmin) return;

  const key = type === "memory" ? "memories" : type;

  const old = index === null
    ? { title: "", caption: "", image: "" }
    : data[key][index];

  if (!old) return;

  showModal(`
    <h3>${index === null ? "Add a photo" : "Edit photo"}</h3>

    <div class="field">
      <label>Photo</label>
      <input id="photoFile" type="file" accept="image/*">
    </div>

    <div class="field">
      <label>Title</label>
      <input id="photoTitle" value="${escapeHtml(old.title)}" placeholder="A lovely day">
    </div>

    <div class="field">
      <label>Caption / story</label>
      <textarea id="photoCaption">${escapeHtml(old.caption)}</textarea>
    </div>

    <p class="tiny">Pilih gambar baru atau pertahankan gambar lama.</p>

    <button class="btn primary" onclick="savePhoto('${type}',${index === null ? "null" : index})">
      Save photo
    </button>
  `);
}

async function savePhoto(type, index) {
  try {
    const key = type === "memory" ? "memories" : type;

    if (!Array.isArray(data[key])) {
      throw new Error("Bagian foto tidak ditemukan: " + type);
    }

    const file = document.getElementById("photoFile").files[0];
    const old = index === null ? {} : data[key][index];

    if (index !== null && !old) {
      throw new Error("Foto yang ingin diedit tidak ditemukan.");
    }

    let image_path = old.image_path || "";

    if (file) {
      image_path = await uploadImage(
        file,
        key === "memories" ? "memory" : key
      );
    }

    const title = document.getElementById("photoTitle").value;
    const caption = document.getElementById("photoCaption").value;

    const row = {
      section: key === "memories" ? "memory" : key,
      title,
      caption,
      event_date: null,
      image_path,
      sort_order: index === null ? data[key].length : index
    };

    if (index === null) {
      const { error } = await supabaseClient
        .from("scrapbook_items")
        .insert(row);

      if (error) throw error;
    } else {
      const { error } = await supabaseClient
        .from("scrapbook_items")
        .update(row)
        .eq("id", old.id);

      if (error) throw error;
    }

    await loadCloud();
    closeModal();

  } catch (e) {
    alert("Gagal menyimpan foto: " + e.message);
  }
}

function editPhoto(type, i) {
  openPhotoForm(type, i);
}

async function deletePhoto(type, i) {
  if (!isAdmin || !confirm("Hapus foto ini?")) return;

  const key = type === "memory" ? "memories" : type;
  const old = data[key]?.[i];

  if (!old) return;

  const { error } = await supabaseClient
    .from("scrapbook_items")
    .delete()
    .eq("id", old.id);

  if (error) {
    alert(error.message);
    return;
  }

  await removeImage(old.image_path);
  await loadCloud();
}

// ======================================================
// STORY MANAGEMENT
// ======================================================

function openStoryForm(index = null) {
  if (!isAdmin) return;

  const old = index === null
    ? { date: "", title: "", text: "", image: "" }
    : data.stories[index];

  if (!old) return;

  showModal(`
    <h3>${index === null ? "Add a chapter" : "Edit chapter"}</h3>

    <div class="field">
      <label>Date</label>
      <input id="storyDate" type="date" value="${escapeHtml(old.date)}">
    </div>

    <div class="field">
      <label>Title</label>
      <input id="storyTitle" value="${escapeHtml(old.title)}">
    </div>

    <div class="field">
      <label>Story</label>
      <textarea id="storyText">${escapeHtml(old.text || old.caption || "")}</textarea>
    </div>

    <div class="field">
      <label>Optional photo</label>
      <input id="storyFile" type="file" accept="image/*">
    </div>

    <button class="btn primary" onclick="saveStory(${index === null ? "null" : index})">
      Save memory
    </button>
  `);
}

async function saveStory(index) {
  try {
    const old = index === null ? {} : data.stories[index];
    const file = document.getElementById("storyFile").files[0];

    let image_path = old.image_path || "";

    if (file) {
      image_path = await uploadImage(file, "story");
    }

    const date = document.getElementById("storyDate").value;
    const title = document.getElementById("storyTitle").value;
    const textValue = document.getElementById("storyText").value;

    const row = {
      section: "story",
      title,
      caption: textValue,
      event_date: date || null,
      image_path,
      sort_order: index === null ? data.stories.length : index
    };

    if (index === null) {
      const { error } = await supabaseClient
        .from("scrapbook_items")
        .insert(row);

      if (error) throw error;
    } else {
      const { error } = await supabaseClient
        .from("scrapbook_items")
        .update(row)
        .eq("id", old.id);

      if (error) throw error;
    }

    await loadCloud();
    closeModal();

  } catch (e) {
    alert("Gagal menyimpan cerita: " + e.message);
  }
}

function editStory(i) {
  openStoryForm(i);
}

async function deleteStory(i) {
  if (!isAdmin || !confirm("Hapus cerita ini?")) return;

  const old = data.stories[i];
  if (!old) return;

  const { error } = await supabaseClient
    .from("scrapbook_items")
    .delete()
    .eq("id", old.id);

  if (error) {
    alert(error.message);
    return;
  }

  await removeImage(old.image_path);
  await loadCloud();
}

// ======================================================
// WEBSITE SETTINGS
// ======================================================

async function saveSettings() {
  if (!isAdmin || !supabaseClient) return;

  try {
    let cover_path = data.settings.cover_path || "";
    let about_you_path = data.settings.aboutYouPath || "";
    let tattooed_heart_path = data.settings.tattooedHeartPath || "";

    const cover = document.getElementById("coverInput")?.files[0];
    const aboutFile = document.getElementById("aboutYouInput")?.files[0];
    const tattooFile = document.getElementById("tattooedHeartInput")?.files[0];

    if (cover) {
      cover_path = await uploadImage(cover, "cover");
    }

    if (aboutFile) {
      about_you_path = await uploadAudio(aboutFile, "music/about-you");
    }

    if (tattooFile) {
      tattooed_heart_path = await uploadAudio(tattooFile, "music/tattooed-heart");
    }

    const welcome = document.getElementById("welcomeInput").value;
    const letter = document.getElementById("letterInput").value;

    const { error } = await supabaseClient
      .from("site_settings")
      .upsert({
        id: 1,
        welcome_text: welcome,
        letter_text: letter,
        cover_image_path: cover_path,
        about_you_path,
        tattooed_heart_path
      }, { onConflict: "id" });

    if (error) throw error;

    await loadCloud();

    status("settingsStatus", "Settings dan lagu berhasil tersimpan online.");

    configureTracks();

  } catch (e) {
    status("settingsStatus", "Gagal menyimpan: " + e.message);
  }
}

// ======================================================
// BACKUP
// ======================================================

function exportBackup() {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json"
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "denaya-website-backup.json";
  a.click();

  URL.revokeObjectURL(url);
}

function importBackup() {
  alert("Import backup belum tersedia pada mode cloud. Tambahkan konten melalui akun admin agar tersimpan online.");
}

// ======================================================
// AUDIO UPLOAD
// ======================================================

async function uploadAudio(file, prefix) {
  if (!file) return "";

  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Ukuran MP3 maksimal 15 MB per lagu.");
  }

  const path = `${prefix}/${crypto.randomUUID()}.mp3`;

  const { error } = await supabaseClient.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: "audio/mpeg"
    });

  if (error) throw error;

  return path;
}

// ======================================================
// MUSIC PLAYER
// ======================================================

const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const trackSelect = document.getElementById("trackSelect");

let trackUrls = {
  about: "",
  tattoo: ""
};

function configureTracks() {
  if (!trackSelect || !audio || !playBtn) return;

  trackUrls.about = data.settings.aboutYouPath
    ? publicUrl(data.settings.aboutYouPath)
    : "";

  trackUrls.tattoo = data.settings.tattooedHeartPath
    ? publicUrl(data.settings.tattooedHeartPath)
    : "";

  setTrack(trackSelect.value, false);
}

function setTrack(which, autoplay = false) {
  if (!audio || !playBtn) return;

  const url = trackUrls[which] || "";

  const label = which === "about"
    ? "About You · The 1975"
    : "Tattooed Heart · Ariana Grande";

  const musicLabel = document.getElementById("musicLabel");

  if (musicLabel) {
    musicLabel.textContent =
      url ? label : label + " · not uploaded";
  }

  if (audio.src !== url) {
    audio.pause();
    audio.src = url;
    audio.load();

    playBtn.textContent = "▶";
  }

  if (autoplay && url) {
    audio.play()
      .then(() => playBtn.textContent = "Ⅱ")
      .catch(() => {});
  }
}

if (trackSelect) {
  trackSelect.addEventListener("change", e => {
    setTrack(e.target.value, false);
  });
}

if (playBtn && audio) {
  playBtn.addEventListener("click", async () => {
    if (!audio.src) {
      alert("Lagu ini belum diunggah. Login sebagai admin, lalu unggah MP3 di Edit My Website.");
      return;
    }

    if (audio.paused) {
      try {
        await audio.play();
        playBtn.textContent = "Ⅱ";
      } catch {
        alert("Browser tidak dapat memutar lagu ini.");
      }
    } else {
      audio.pause();
      playBtn.textContent = "▶";
    }
  });
}

document.getElementById("volume")?.addEventListener("input", e => {
  if (audio) audio.volume = Number(e.target.value);
});

if (audio) {
  audio.addEventListener("ended", () => {
    if (playBtn) playBtn.textContent = "▶";
  });
}

// ======================================================
// COUNTDOWN
// ======================================================

function updateCountdown() {
  const diff = birthdayMoment - Date.now();

  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minutesEl = document.getElementById("cdMinutes");
  const secondsEl = document.getElementById("cdSeconds");
  const label = document.getElementById("countdownLabel");

  // If countdown elements are missing, report it without
  // stopping the rest of the website.
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
    console.warn("Countdown elements are missing. Check the IDs in index.html.");
  }

  if (diff <= 0) {
    if (daysEl) daysEl.textContent = "00";
    if (hoursEl) hoursEl.textContent = "00";
    if (minutesEl) minutesEl.textContent = "00";
    if (secondsEl) secondsEl.textContent = "00";

    if (label) {
      label.textContent = "Today is your day ♡";
    }

    if (!birthdayShown) {
      birthdayShown = true;
      launchBirthdayReveal();
    }

    return;
  }

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
  if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
  if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, "0");
  if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, "0");

  if (label) {
    label.textContent = "Counting down to your special day ♡";
  }
}

// ======================================================
// BIRTHDAY REVEAL & FIREWORKS
// ======================================================

function launchBirthdayReveal() {
  if (!isBirthdayUnlocked()) return;

  const overlay = document.getElementById("birthdayOverlay");

  if (!overlay) {
    console.warn("Birthday overlay element was not found.");
    return;
  }

  overlay.classList.add("show");
  startFireworks();
}

function closeBirthdayReveal() {
  document.getElementById("birthdayOverlay")?.classList.remove("show");

  if (fireworksFrame) {
    cancelAnimationFrame(fireworksFrame);
    fireworksFrame = null;
  }
}

function startFireworks() {
  const canvas = document.getElementById("fireworksCanvas");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (fireworksFrame) {
    cancelAnimationFrame(fireworksFrame);
    fireworksFrame = null;
  }

  let w = canvas.width = window.innerWidth;
  let h = canvas.height = window.innerHeight;

  let particles = [];

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };

  window.addEventListener("resize", resize);

  function burst() {
    const x = Math.random() * w;
    const y = Math.random() * h * 0.58;

    const colors = [
      "#f5a9cf",
      "#d9caff",
      "#fff0b8",
      "#ffffff",
      "#c7e8ff"
    ];

    for (let i = 0; i < 55; i++) {
      const a = Math.PI * 2 * i / 55 + Math.random() * 0.08;
      const s = 1.2 + Math.random() * 4;

      particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 65 + Math.random() * 35,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 1 + Math.random() * 2.4
      });
    }
  }

  let tick = 0;

  function frame() {
    if (!document.getElementById("birthdayOverlay")?.classList.contains("show")) {
      fireworksFrame = null;
      return;
    }

    ctx.clearRect(0, 0, w, h);

    if (tick % 32 === 0) burst();
    if (tick % 53 === 0) burst();

    particles = particles.filter(p => p.life > 0);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.025;
      p.vx *= 0.99;
      p.life--;

      ctx.globalAlpha = Math.min(1, p.life / 24);
      ctx.fillStyle = p.color;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;

    tick++;
    fireworksFrame = requestAnimationFrame(frame);
  }

  frame();
}

// ======================================================
// GLOBAL FUNCTIONS FOR HTML ONCLICK
// ======================================================

window.adminLogin = adminLogin;
window.adminLogout = adminLogout;
window.openPhotoForm = openPhotoForm;
window.savePhoto = savePhoto;
window.editPhoto = editPhoto;
window.deletePhoto = deletePhoto;
window.openStoryForm = openStoryForm;
window.saveStory = saveStory;
window.editStory = editStory;
window.deleteStory = deleteStory;
window.saveSettings = saveSettings;
window.exportBackup = exportBackup;
window.importBackup = importBackup;
window.closeModal = closeModal;
window.closeBirthdayReveal = closeBirthdayReveal;
window.setTrack = setTrack;

// ======================================================
// START WEBSITE
// ======================================================

function startWebsite() {
  render();

  // Countdown starts immediately, without waiting for Supabase.
  updateCountdown();

  // Keep countdown updated every second.
  setInterval(updateCountdown, 1000);

  // Load cloud data separately.
  initCloud()
    .then(() => {
      configureTracks();
    })
    .catch(error => {
      console.error("Cloud initialization error:", error);
      status("cloudStatus", "Gagal menghubungkan ke cloud: " + error.message);
    });
}

// Wait until HTML is ready before accessing its elements.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startWebsite, { once: true });
} else {
  startWebsite();
}


setInterval(updateCountdown, 1000);
