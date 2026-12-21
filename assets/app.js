/*
 * lyn-portfolio — the browser side.
 *
 * Everything you can see is rendered from one profile object. The profile is
 * checked by dist/portfolio_core.wasm before it is previewed, shared, or
 * downloaded, so the page never renders a link the engine would reject.
 */
(function () {
  "use strict";

  var THEME_KEY = "lyn-portfolio:theme";
  var LANG_KEY = "lyn-portfolio:lang";
  var FORM_LANG_KEY = "lyn-portfolio:form-lang";
  var MAX_SHARE = 32000;

  /* --------------------------------------------------------------- copy -- */

  var I18N = {
    en: {
      "a11y.skip": "Skip to content",
      "nav.about": "About",
      "nav.work": "Work",
      "nav.skills": "Skills",
      "nav.contact": "Contact",
      "nav.customize": "Customize",
      "nav.menu": "Menu",
      "hero.viewWork": "View projects",
      "hero.copy": "Copy",
      "hero.now": "Now",
      "about.kicker": "About",
      "about.title": "The short version",
      "about.role": "Role",
      "about.based": "Based in",
      "about.status": "Availability",
      "about.email": "Email",
      "about.how": "How I work",
      "about.note1": "Ship the smallest version that answers the question.",
      "about.note2": "Write down the decision, not just the result.",
      "about.note3": "Measure on the slowest device you can find.",
      "work.kicker": "Work",
      "work.title": "Selected projects",
      "work.all": "All",
      "work.systems": "Systems",
      "work.web": "Web",
      "work.tools": "Tools",
      "work.empty": "Nothing in this category yet.",
      "work.open": "Read the case study",
      "work.live": "Live",
      "work.repo": "Code",
      "skills.kicker": "Skills",
      "skills.title": "What I reach for",
      "skills.timeline": "Where I have worked",
      "contact.kicker": "Contact",
      "contact.title": "Tell me what you are building",
      "contact.body": "Email is the fastest way to reach me. I answer within two working days.",
      "contact.mail": "Open mail app",
      "footer.note": "Static files. No accounts, no tracking, no server.",
      "status.open": "Open to work",
      "status.limited": "Limited availability",
      "status.closed": "Not taking work",
      "modal.close": "Close",
      "editor.title": "Make it yours",
      "editor.sub": "Changes preview live. Nothing leaves this tab.",
      "editor.copyLang": "Copy language",
      "editor.share": "Copy shareable link",
      "editor.download": "Download HTML",
      "editor.reset": "Reset to the starter content",
      "editor.engineLoading": "Starting the Lyn engine…",
      "editor.engineReady": "Lyn 1.3.0 engine ready · contract checks pass",
      "editor.engineFailed": "The Lyn engine did not load. Editing is paused.",
      "editor.engineFailedHint": "Open the page over http:// or https://, or download the standalone file.",
      "editor.errors": "errors",
      "editor.warnings": "notes",
      "field.identity": "Identity",
      "field.copy": "Page copy",
      "field.availability": "Availability",
      "field.images": "Images",
      "field.links": "Links",
      "field.skills": "Skills",
      "field.projects": "Projects",
      "field.timeline": "Timeline",
      "field.name": "Name",
      "field.monogram": "Monogram (optional)",
      "field.email": "Email",
      "field.location": "Location",
      "field.role": "Role",
      "field.headline": "Headline",
      "field.bio": "Short bio",
      "field.status": "Status",
      "field.statusNote": "Note (for example Q1 2027)",
      "field.avatar": "Avatar URL",
      "field.hero": "Hero image URL",
      "field.label": "Label",
      "field.url": "URL",
      "field.skill": "Skill",
      "field.level": "Level",
      "field.title": "Title",
      "field.category": "Category",
      "field.year": "Year",
      "field.summary": "Summary",
      "field.detail": "Case study",
      "field.stack": "Stack (comma separated)",
      "field.live": "Live URL",
      "field.repo": "Repository URL",
      "field.period": "Period",
      "field.org": "Organisation",
      "field.addLink": "Add a link",
      "field.addSkill": "Add a skill",
      "field.addProject": "Add a project",
      "field.addEntry": "Add an entry",
      "field.remove": "Remove",
      "field.item": "Item",
      "toast.email": "Email copied",
      "toast.link": "Link copied",
      "toast.linkLong": "This profile is too large for a link. Download the HTML instead.",
      "toast.download": "Standalone file downloaded",
      "toast.downloadFail": "Could not build the file",
      "toast.engine": "Validation engine unavailable",
      "toast.reset": "Starter content restored",
      "toast.badLink": "That link could not be read, so the starter content is shown",
      "toast.cleaned": "A few links in that share were removed because they were not http or https.",
      "toast.copyFail": "Copy failed. Select the text manually.",
      "toast.linkManual": "The link is in the address bar. Copy it from there."
    },
    id: {
      "a11y.skip": "Lompat ke konten",
      "nav.about": "Tentang",
      "nav.work": "Karya",
      "nav.skills": "Keahlian",
      "nav.contact": "Kontak",
      "nav.customize": "Sesuaikan",
      "nav.menu": "Menu",
      "hero.viewWork": "Lihat proyek",
      "hero.copy": "Salin",
      "hero.now": "Sekarang",
      "about.kicker": "Tentang",
      "about.title": "Versi singkatnya",
      "about.role": "Peran",
      "about.based": "Domisili",
      "about.status": "Ketersediaan",
      "about.email": "Email",
      "about.how": "Cara saya bekerja",
      "about.note1": "Kirim versi terkecil yang menjawab pertanyaannya.",
      "about.note2": "Catat keputusannya, bukan hanya hasilnya.",
      "about.note3": "Uji di perangkat paling lambat yang ada.",
      "work.kicker": "Karya",
      "work.title": "Proyek pilihan",
      "work.all": "Semua",
      "work.systems": "Sistem",
      "work.web": "Web",
      "work.tools": "Perkakas",
      "work.empty": "Belum ada proyek di kategori ini.",
      "work.open": "Baca studi kasus",
      "work.live": "Situs",
      "work.repo": "Kode",
      "skills.kicker": "Keahlian",
      "skills.title": "Yang sering saya pakai",
      "skills.timeline": "Tempat saya bekerja",
      "contact.kicker": "Kontak",
      "contact.title": "Ceritakan yang sedang Anda bangun",
      "contact.body": "Email adalah cara tercepat. Saya membalas dalam dua hari kerja.",
      "contact.mail": "Buka aplikasi email",
      "footer.note": "Berkas statis. Tanpa akun, tanpa pelacakan, tanpa server.",
      "status.open": "Terbuka untuk kerja",
      "status.limited": "Ketersediaan terbatas",
      "status.closed": "Tidak menerima kerja",
      "modal.close": "Tutup",
      "editor.title": "Jadikan milik Anda",
      "editor.sub": "Perubahan langsung terlihat. Tidak ada data yang keluar dari tab ini.",
      "editor.copyLang": "Bahasa salinan",
      "editor.share": "Salin tautan",
      "editor.download": "Unduh HTML",
      "editor.reset": "Kembalikan konten awal",
      "editor.engineLoading": "Menyalakan mesin Lyn…",
      "editor.engineReady": "Mesin Lyn 1.3.0 siap · kontrak terpenuhi",
      "editor.engineFailed": "Mesin Lyn gagal dimuat. Penyuntingan dijeda.",
      "editor.engineFailedHint": "Buka halaman lewat http:// atau https://, atau unduh berkas mandiri.",
      "editor.errors": "kesalahan",
      "editor.warnings": "catatan",
      "field.identity": "Identitas",
      "field.copy": "Salinan halaman",
      "field.availability": "Ketersediaan",
      "field.images": "Gambar",
      "field.links": "Tautan",
      "field.skills": "Keahlian",
      "field.projects": "Proyek",
      "field.timeline": "Riwayat",
      "field.name": "Nama",
      "field.monogram": "Monogram (opsional)",
      "field.email": "Email",
      "field.location": "Domisili",
      "field.role": "Peran",
      "field.headline": "Judul",
      "field.bio": "Bio singkat",
      "field.status": "Status",
      "field.statusNote": "Catatan (misalnya Q1 2027)",
      "field.avatar": "URL avatar",
      "field.hero": "URL gambar utama",
      "field.label": "Label",
      "field.url": "URL",
      "field.skill": "Keahlian",
      "field.level": "Tingkat",
      "field.title": "Judul",
      "field.category": "Kategori",
      "field.year": "Tahun",
      "field.summary": "Ringkasan",
      "field.detail": "Studi kasus",
      "field.stack": "Teknologi (pisahkan dengan koma)",
      "field.live": "URL situs",
      "field.repo": "URL repositori",
      "field.period": "Periode",
      "field.org": "Organisasi",
      "field.addLink": "Tambah tautan",
      "field.addSkill": "Tambah keahlian",
      "field.addProject": "Tambah proyek",
      "field.addEntry": "Tambah entri",
      "field.remove": "Hapus",
      "field.item": "Entri",
      "toast.email": "Email disalin",
      "toast.link": "Tautan disalin",
      "toast.linkLong": "Profil ini terlalu besar untuk tautan. Unduh HTML saja.",
      "toast.download": "Berkas mandiri terunduh",
      "toast.downloadFail": "Berkas gagal dibuat",
      "toast.engine": "Mesin validasi tidak tersedia",
      "toast.reset": "Konten awal dipulihkan",
      "toast.badLink": "Tautan tidak bisa dibaca, konten awal ditampilkan",
      "toast.cleaned": "Beberapa tautan dalam kiriman itu dihapus karena bukan http atau https.",
      "toast.copyFail": "Gagal menyalin. Pilih teksnya secara manual.",
      "toast.linkManual": "Tautan ada di bilah alamat. Salin dari sana."
    }
  };

  var STATUS_KEYS = { open: "status.open", limited: "status.limited", closed: "status.closed" };
  var CATEGORY_KEYS = { systems: "work.systems", web: "work.web", tools: "work.tools" };

  /* ------------------------------------------------------------- starter -- */

  function starterProfile() {
    return {
      name: "Dara Prameswari",
      roleEn: "Frontend engineer",
      roleId: "Engineer frontend",
      availability: "open",
      availabilityNote: "Q1 2027",
      email: "dara@prameswari.dev",
      location: "Bandung, Indonesia",
      monogram: "",
      avatar: "",
      hero: "",
      headlineEn: "I build interfaces that hold up under real use.",
      headlineId: "Saya membangun antarmuka yang tetap rapi saat dipakai sehari-hari.",
      bioEn:
        "Frontend engineer, eight years on product teams. Most of my work is the part nobody photographs: form states, empty states, keyboard paths, and the slow query behind a spinner. I care about pages that stay quick on a mid-range phone.",
      bioId:
        "Engineer frontend, delapan tahun di tim produk. Sebagian besar kerja saya ada di bagian yang jarang difoto: status form, keadaan kosong, jalur keyboard, dan query lambat di balik spinner. Saya peduli pada halaman yang tetap cepat di ponsel kelas menengah.",
      links: [
        { label: "GitHub", url: "https://github.com/daraprameswari" },
        { label: "LinkedIn", url: "https://www.linkedin.com/in/daraprameswari" },
        { label: "Notes", url: "https://dara.prameswari.dev/notes" }
      ],
      skills: [
        { name: "TypeScript", level: 5 },
        { name: "CSS and layout", level: 5 },
        { name: "React", level: 4 },
        { name: "Accessibility", level: 4 },
        { name: "Node.js", level: 4 },
        { name: "Postgres", level: 3 },
        { name: "Rust", level: 3 },
        { name: "Figma", level: 3 }
      ],
      projects: [
        {
          title: "Koperasi Sync",
          category: "systems",
          year: "2025",
          summaryEn:
            "An offline-first stock ledger for a forty-store retail cooperative, with conflict rules the staff can explain to each other.",
          summaryId:
            "Buku besar stok offline-first untuk koperasi ritel empat puluh toko, dengan aturan konflik yang bisa dijelaskan staf ke sesama staf.",
          detailEn:
            "Each store keeps selling when the connection drops. When it returns, changes merge in the order they happened, and a disputed count is shown to both sides instead of being silently overwritten. The sync engine is a small Rust service; the store app is a single page that survives a browser restart.\n\nThe hard part was not the merge algorithm. It was writing an error message a shop clerk would read. We rewrote that screen eleven times.",
          detailId:
            "Setiap toko tetap bisa berjualan saat koneksi putus. Saat kembali, perubahan digabung sesuai urutan kejadian, dan hitungan yang berselisih ditampilkan ke kedua pihak, bukan ditimpa diam-diam. Mesin sinkronisasinya layanan Rust kecil; aplikasi tokonya satu halaman yang tetap jalan setelah peramban ditutup.\n\nBagian tersulitnya bukan algoritme penggabungan, melainkan menulis pesan galat yang mau dibaca petugas toko. Layar itu kami tulis ulang sebelas kali.",
          stack: ["Rust", "SQLite", "TypeScript", "IndexedDB"],
          live: "",
          repo: ""
        },
        {
          title: "Northwind Docs",
          category: "web",
          year: "2024",
          summaryEn:
            "A documentation site rebuilt around search: twelve hundred pages, static output, and a reading layout that works on a phone.",
          summaryId:
            "Situs dokumentasi yang dibangun ulang di sekitar pencarian: seribu dua ratus halaman, keluaran statis, dan tata baca yang nyaman di ponsel.",
          detailEn:
            "The old site loaded a JavaScript bundle before showing a single word. The new one ships HTML and a 9 kB search index, then hydrates only the parts you touch. Time to first readable paragraph dropped from 3.4 s to 0.6 s on a throttled connection.\n\nSearch results rank by section, not by page, so a query lands on the paragraph that answers it.",
          detailId:
            "Situs lama memuat bundel JavaScript sebelum menampilkan satu kata pun. Yang baru mengirim HTML dan indeks pencarian 9 kB, lalu hanya menghidrasi bagian yang disentuh. Waktu sampai paragraf pertama yang bisa dibaca turun dari 3,4 detik menjadi 0,6 detik pada koneksi yang dibatasi.\n\nHasil pencarian diperingkat per bagian, bukan per halaman, jadi kueri mendarat di paragraf yang menjawabnya.",
          stack: ["Eleventy", "TypeScript", "Pagefind"],
          live: "https://docs.northwind.example",
          repo: ""
        },
        {
          title: "Plot",
          category: "tools",
          year: "2024",
          summaryEn:
            "A command line tool that turns a CSV into an SVG chart without a browser or a headless Chrome install.",
          summaryId:
            "Perkakas baris perintah yang mengubah CSV menjadi grafik SVG tanpa peramban atau pemasangan Chrome headless.",
          detailEn:
            "Built for build logs and CI reports. One binary, no runtime, no network. It reads a CSV, guesses the columns, and writes a file you can drop into a README.\n\nThe axis code was the interesting part: choosing ticks that stay readable at 320 px and at 1600 px wide.",
          detailId:
            "Dibuat untuk log build dan laporan CI. Satu biner, tanpa runtime, tanpa jaringan. Ia membaca CSV, menebak kolom, lalu menulis berkas yang bisa langsung ditempel di README.\n\nBagian menariknya ada di kode sumbu: memilih tick yang tetap terbaca pada lebar 320 px maupun 1600 px.",
          stack: ["Rust", "SVG"],
          live: "",
          repo: "https://github.com/daraprameswari/plot"
        },
        {
          title: "Paper Trail",
          category: "systems",
          year: "2023",
          summaryEn:
            "An audit log that stores events in an append-only hash chain and answers who changed what in a single query.",
          summaryId:
            "Log audit yang menyimpan peristiwa dalam rantai hash hanya-tambah dan menjawab siapa mengubah apa dalam satu kueri.",
          detailEn:
            "Finance and support both needed the same history, but each wanted a different shape of answer. We stored one event stream and built two read models on top of it. Verification runs nightly and compares the chain against the snapshots.\n\nA deleted record is not deleted. It is followed by a tombstone event, which is what auditors actually wanted.",
          detailId:
            "Tim keuangan dan dukungan butuh riwayat yang sama, tetapi bentuk jawabannya berbeda. Kami menyimpan satu aliran peristiwa dan membangun dua model baca di atasnya. Verifikasi berjalan tiap malam dan membandingkan rantai dengan snapshot.\n\nCatatan yang dihapus tidak benar-benar hilang. Ia diikuti peristiwa batu nisan, dan itulah yang sebenarnya dibutuhkan auditor.",
          stack: ["Go", "Postgres", "OpenTelemetry"],
          live: "",
          repo: "https://github.com/daraprameswari/paper-trail"
        },
        {
          title: "Font Scale",
          category: "tools",
          year: "2022",
          summaryEn:
            "A one-page tool for checking a type scale against real copy instead of lorem ipsum.",
          summaryId:
            "Alat satu halaman untuk menguji skala tipografi dengan teks nyata, bukan lorem ipsum.",
          detailEn:
            "Paste your own text, pick a ratio, and see the scale at three viewport widths at once. It started as a Friday afternoon script and ended up in the design team's review checklist.",
          detailId:
            "Tempel teks Anda sendiri, pilih rasio, lalu lihat skalanya pada tiga lebar layar sekaligus. Awalnya skrip Jumat sore, akhirnya masuk daftar periksa tim desain.",
          stack: ["TypeScript", "Canvas"],
          live: "https://dara.prameswari.dev/font-scale",
          repo: ""
        }
      ],
      timeline: [
        {
          period: "2023 — now",
          titleEn: "Senior frontend engineer",
          titleId: "Engineer frontend senior",
          org: "Karsa Labs",
          detailEn:
            "Lead the web client for a scheduling product used by clinics. Cut the main bundle in half and moved the team to component-level visual tests.",
          detailId:
            "Memimpin klien web untuk produk penjadwalan yang dipakai klinik. Memotong bundel utama menjadi separuh dan memindahkan tim ke uji visual per komponen."
        },
        {
          period: "2020 — 2023",
          titleEn: "Frontend engineer",
          titleId: "Engineer frontend",
          org: "Northwind",
          detailEn:
            "Built the documentation platform and the design system that four product teams still use.",
          detailId:
            "Membangun platform dokumentasi dan sistem desain yang masih dipakai empat tim produk."
        },
        {
          period: "2018 — 2020",
          titleEn: "Product engineer",
          titleId: "Engineer produk",
          org: "Rimba Studio",
          detailEn:
            "Shipped client sites and internal dashboards, mostly alone, usually on a short deadline.",
          detailId:
            "Mengerjakan situs klien dan dasbor internal, sering sendirian, biasanya dengan tenggat pendek."
        },
        {
          period: "2017 — 2018",
          titleEn: "Independent contracts",
          titleId: "Kontrak lepas",
          org: "Various",
          detailEn:
            "Small builds for small teams: booking forms, price calculators, one very stubborn spreadsheet replacement.",
          detailId:
            "Pekerjaan kecil untuk tim kecil: formulir pemesanan, kalkulator harga, dan satu pengganti spreadsheet yang sangat keras kepala."
        }
      ]
    };
  }

  /* ---------------------------------------------------------------- util -- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function el(tag, props, children) {
    var node = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (key) {
        var value = props[key];
        if (value === null || value === undefined || value === false) return;
        if (key === "class") node.className = value;
        else if (key === "text") node.textContent = value;
        else if (key === "html") node.innerHTML = value;
        else if (key === "style") node.setAttribute("style", value);
        else if (key.slice(0, 2) === "on") node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? "" : value);
      });
    }
    (children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var args = arguments;
      var self = this;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(self, args); }, wait);
    };
  }

  function slug(text) {
    return String(text || "portfolio").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "portfolio";
  }

  function safeHref(url) {
    return /^https?:\/\/[^\s]+$/i.test(String(url || "").trim()) ? String(url).trim() : "";
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function b64url(bytes) {
    var binary = "";
    var step = 0x8000;
    for (var i = 0; i < bytes.length; i += step) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function unb64url(text) {
    var padded = text.replace(/-/g, "+").replace(/_/g, "/");
    while (padded.length % 4) padded += "=";
    var binary = atob(padded);
    var out = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  }

  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  var toastTimer = null;
  function toast(message) {
    var node = $("[data-toast]");
    if (!node) return;
    node.textContent = message;
    node.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.classList.remove("is-visible"); }, 2600);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  /* --------------------------------------------------------------- state -- */

  var state = {
    lang: "en",
    formLang: "en",
    theme: "dark",
    profile: starterProfile(),
    draft: starterProfile(),
    validation: null,
    engine: null,
    engineError: null,
    filter: "all",
    lastFocus: null,
    cssText: null,
    coreText: null,
    appText: null,
    wasmBytes: null
  };

  var standalone = Boolean(window.__LYN_STANDALONE__);
  if (standalone) document.documentElement.setAttribute("data-standalone", "");

  function t(key) {
    var table = I18N[state.lang] || I18N.en;
    return table[key] || I18N.en[key] || key;
  }

  function localized(profile, base) {
    var suffix = state.lang === "id" ? "Id" : "En";
    var primary = profile[base + suffix];
    if (primary) return primary;
    return profile[base + (suffix === "Id" ? "En" : "Id")] || "";
  }

  I18N.en["theme.toggle"] = "Toggle theme";
  I18N.id["theme.toggle"] = "Ganti tema";

  /* --------------------------------------------------------------- theme -- */

  function applyTheme(next, persist) {
    state.theme = next;
    document.documentElement.setAttribute("data-theme", next);
    var button = $("#theme-toggle");
    if (button) {
      button.setAttribute("aria-pressed", next === "light" ? "true" : "false");
      button.setAttribute("aria-label", t("theme.toggle"));
      button.title = t("theme.toggle");
    }
    $$('meta[name="theme-color"]').forEach(function (meta) {
      meta.setAttribute("content", next === "light" ? "#F4F4F6" : "#060608");
    });
    if (persist) {
      try { localStorage.setItem(THEME_KEY, next); } catch (err) { /* private mode */ }
    }
  }

  function toggleTheme(event) {
    var next = state.theme === "dark" ? "light" : "dark";
    var reduce = prefersReducedMotion();

    if (!document.startViewTransition || reduce) {
      document.documentElement.classList.add("theme-switching");
      applyTheme(next, true);
      setTimeout(function () {
        document.documentElement.classList.remove("theme-switching");
      }, 520);
      return;
    }

    var x = event && event.clientX ? event.clientX : window.innerWidth - 60;
    var y = event && event.clientY ? event.clientY : 40;
    var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    var transition = document.startViewTransition(function () { applyTheme(next, true); });
    transition.ready.then(function () {
      document.documentElement.animate(
        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
        { duration: 520, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(function () { /* older engines */ });
  }

  var specularFrame = 0;
  function trackSpecular(event) {
    if (specularFrame) return;
    specularFrame = requestAnimationFrame(function () {
      specularFrame = 0;
      var target = event.target && event.target.closest ? event.target.closest(".glass") : null;
      if (!target) return;
      var box = target.getBoundingClientRect();
      target.style.setProperty("--mx", (event.clientX - box.left).toFixed(0) + "px");
      target.style.setProperty("--my", (event.clientY - box.top).toFixed(0) + "px");
    });
  }

  /* ------------------------------------------------------------ language -- */

  function applyLanguage(next, persist) {
    state.lang = next === "id" ? "id" : "en";
    document.documentElement.setAttribute("lang", state.lang);
    $$("[data-i18n]").forEach(function (node) {
      var key = node.getAttribute("data-i18n");
      if (key) node.textContent = t(key);
    });
    $$("[data-lang]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-lang") === state.lang));
    });
    if (persist) {
      try { localStorage.setItem(LANG_KEY, state.lang); } catch (err) { /* ignore */ }
    }
    setEngineStatus(document.body.getAttribute("data-engine") || "loading");
    render(state.profile);
    if (state.validation) renderIssues(state.validation);
  }

  /* -------------------------------------------------------------- engine -- */

  function setEngineStatus(kind) {
    var box = $("[data-engine-status]");
    var label = $("[data-engine-label]");
    if (!box || !label) return;
    box.setAttribute("data-state", kind);
    if (kind === "ready") label.textContent = t("editor.engineReady");
    else if (kind === "failed") label.textContent = t("editor.engineFailed");
    else label.textContent = t("editor.engineLoading");
  }

  async function bootEngine() {
    setEngineStatus("loading");
    try {
      if (window.__LYN_WASM_B64__) {
        var bytes = LynCore.fromBase64(window.__LYN_WASM_B64__);
        state.wasmBytes = bytes;
        state.engine = await LynCore.load(bytes);
      } else {
        var response = await fetch("dist/portfolio_core.wasm");
        if (!response.ok) throw new Error("engine request failed");
        state.wasmBytes = await response.arrayBuffer();
        state.engine = await LynCore.load(state.wasmBytes);
      }
      state.engineError = null;
      setEngineStatus("ready");
      document.body.setAttribute("data-engine", "ready");
      await validateNow();
    } catch (err) {
      state.engine = null;
      state.engineError = err;
      setEngineStatus("failed");
      document.body.setAttribute("data-engine", "failed");
      updateShareState();
    }
  }

  /* ---------------------------------------------------------- wire format -- */

  function toWire(profile) {
    var pairs = [];
    function put(key, value) { pairs.push([key, value === null || value === undefined ? "" : String(value)]); }
    put("name", profile.name);
    put("role_en", profile.roleEn);
    put("role_id", profile.roleId);
    put("availability", profile.availability);
    put("availability_note", profile.availabilityNote);
    put("email", profile.email);
    put("location", profile.location);
    put("monogram", profile.monogram);
    put("avatar", profile.avatar);
    put("hero", profile.hero);
    put("headline_en", profile.headlineEn);
    put("headline_id", profile.headlineId);
    put("bio_en", profile.bioEn);
    put("bio_id", profile.bioId);
    put("links", JSON.stringify((profile.links || []).map(function (link) {
      return [link.label || "", link.url || ""];
    })));
    put("skills", JSON.stringify((profile.skills || []).map(function (skill) {
      return [skill.name || "", Number(skill.level) || 0];
    })));
    put("projects", JSON.stringify((profile.projects || []).map(function (project) {
      return [
        project.title || "", project.category || "", project.year || "",
        project.summaryEn || "", project.summaryId || "",
        project.detailEn || "", project.detailId || "",
        (project.stack || []).join(", "), project.live || "", project.repo || ""
      ];
    })));
    put("timeline", JSON.stringify((profile.timeline || []).map(function (entry) {
      return [entry.period || "", entry.titleEn || "", entry.titleId || "", entry.org || "", entry.detailEn || "", entry.detailId || ""];
    })));
    return pairs;
  }

  function normalizeClient(profile) {
    var out = clone(profile || {});
    ["name", "roleEn", "roleId", "availability", "availabilityNote", "email", "location",
      "monogram", "avatar", "hero", "headlineEn", "headlineId", "bioEn", "bioId"].forEach(function (key) {
      if (typeof out[key] !== "string") out[key] = "";
    });
    out.links = Array.isArray(out.links) ? out.links : [];
    out.skills = Array.isArray(out.skills) ? out.skills : [];
    out.projects = Array.isArray(out.projects) ? out.projects : [];
    out.timeline = Array.isArray(out.timeline) ? out.timeline : [];
    if (!STATUS_KEYS[out.availability]) out.availability = "open";
    return out;
  }

  var validationSeq = 0;
  async function validateNow() {
    if (!state.engine) return;
    var seq = ++validationSeq;
    try {
      var result = await state.engine.validate(toWire(state.draft));
      if (seq !== validationSeq) return;
      state.validation = result;
      state.profile = normalizeClient(result.profile);
      render(state.profile);
      renderIssues(result);
      updateShareState();
    } catch (err) {
      if (seq !== validationSeq) return;
      state.validation = null;
      renderIssues({ errors: [{ field: "engine", code: "engine_failed", message: String(err && err.message || err) }], warnings: [] });
      updateShareState();
    }
  }
  var validateSoon = debounce(validateNow, 150);

  /* -------------------------------------------------------------- render -- */

  function setText(selector, value) {
    $$(selector).forEach(function (node) { node.textContent = value || ""; });
  }

  function statusLabel(profile) {
    return t(STATUS_KEYS[profile.availability] || "status.open");
  }

  function render(profile) {
    profile = normalizeClient(profile);
    var name = profile.name || "Your name";
    var role = localized(profile, "role");
    var headline = localized(profile, "headline");
    var bio = localized(profile, "bio");
    var initials = profile.initials || profile.monogram || "";
    if (!initials) {
      initials = name.split(/\s+/).slice(0, 2).map(function (word) { return word.charAt(0); }).join("").toUpperCase();
    }
    var mono = (profile.monogram || initials || "LY").slice(0, 2).toUpperCase();

    document.title = name + (role ? " — " + role : "");
    var description = $('meta[name="description"]');
    if (description) description.setAttribute("content", bio.slice(0, 180) || "A personal portfolio built with Lyn.");
    var ogTitle = $('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", document.title);

    setText('[data-bind="name"]', name);
    setText('[data-bind="role"]', role);
    setText('[data-bind="headline"]', headline);
    setText('[data-bind="bio"]', bio);
    setText('[data-bind="bioLong"]', bio);
    setText('[data-bind="email"]', profile.email);
    setText('[data-bind="location"]', profile.location || "—");
    setText('[data-bind="status"]', statusLabel(profile));
    setText('[data-bind="statusNote"]', profile.availabilityNote);
    setText('[data-bind="initials"]', initials || "LY");
    setText('[data-bind="monogram"]', mono);

    $$('[data-bind-href="email"]').forEach(function (node) {
      node.setAttribute("href", profile.email ? "mailto:" + profile.email : "#contact");
    });

    var brandMark = $(".brand-mark");
    if (brandMark) {
      var avatar = safeHref(profile.avatar);
      if (avatar) {
        brandMark.classList.add("has-avatar");
        brandMark.style.backgroundImage = 'url("' + avatar.replace(/"/g, "%22") + '")';
        brandMark.textContent = "";
      } else {
        brandMark.classList.remove("has-avatar");
        brandMark.style.backgroundImage = "";
        brandMark.textContent = mono;
      }
    }

    var pill = $("[data-status-pill]");
    if (pill) pill.setAttribute("data-status", profile.availability);

    renderHeroImage(profile);
    renderLinks(profile);
    renderProjects(profile);
    renderSkills(profile);
    renderTimeline(profile);

    var nowChip = $(".frame-chip .chip-value");
    if (nowChip) nowChip.textContent = profile.availabilityNote || statusLabel(profile);
  }

  function renderHeroImage(profile) {
    var img = $("[data-bind-src='hero']");
    var media = img && img.closest(".frame-media");
    if (!img || !media) return;
    var src = safeHref(profile.hero);
    if (src) {
      if (img.getAttribute("src") !== src) {
        img.classList.remove("is-ready");
        img.setAttribute("src", src);
        img.addEventListener("load", function () { img.classList.add("is-ready"); }, { once: true });
        img.addEventListener("error", function () {
          img.removeAttribute("src");
          img.classList.remove("is-ready");
          media.classList.remove("has-image");
        }, { once: true });
      }
      media.classList.add("has-image");
      img.alt = profile.name ? "Portrait of " + profile.name : "Portrait";
    } else {
      img.removeAttribute("src");
      img.classList.remove("is-ready");
      media.classList.remove("has-image");
      img.alt = "";
    }
  }

  function renderLinks(profile) {
    $$('[data-list="links"]').forEach(function (list) {
      clear(list);
      (profile.links || []).forEach(function (link) {
        var href = safeHref(link.url);
        if (!href) return;
        list.appendChild(el("li", null, [
          el("a", { href: href, rel: "noopener noreferrer", target: "_blank" }, [link.label || href])
        ]));
      });
    });
  }

  function renderProjects(profile) {
    var grid = $('[data-list="projects"]');
    var empty = $("[data-empty]");
    if (!grid) return;
    clear(grid);
    var projects = (profile.projects || []).filter(function (project) {
      return state.filter === "all" || project.category === state.filter;
    });
    if (empty) empty.hidden = projects.length > 0;

    projects.forEach(function (project, index) {
      var card = el("article", { class: "project-card glass" + (state.renderedOnce ? "" : " reveal") });
      card.style.setProperty("--delay", index * 60 + "ms");
      card.appendChild(el("div", { class: "project-top" }, [
        el("span", { class: "project-cat" }, [t(CATEGORY_KEYS[project.category] || "work.web")]),
        el("span", null, [project.year || ""])
      ]));
      card.appendChild(el("h3", null, [
        el("button", {
          class: "card-hit",
          type: "button",
          "aria-haspopup": "dialog",
          onclick: function () { openProject(project); }
        }, [project.title || "Untitled"])
      ]));
      card.appendChild(el("p", { class: "project-summary" }, [localized(project, "summary")]));
      if (project.stack && project.stack.length) {
        card.appendChild(el("ul", { class: "chip-row" }, project.stack.map(function (item) {
          return el("li", { class: "chip" }, [item]);
        })));
      }
      var links = el("span", { class: "project-links" });
      if (safeHref(project.live)) {
        links.appendChild(el("a", { href: safeHref(project.live), target: "_blank", rel: "noopener noreferrer" }, [t("work.live")]));
      }
      if (safeHref(project.repo)) {
        links.appendChild(el("a", { href: safeHref(project.repo), target: "_blank", rel: "noopener noreferrer" }, [t("work.repo")]));
      }
      card.appendChild(el("div", { class: "project-foot" }, [
        el("span", { class: "project-open" }, [
          t("work.open"),
          el("svg", { class: "icon", viewBox: "0 0 24 24", "aria-hidden": "true" }, [
            svgPath("M5 12h13M13 6l6 6-6 6")
          ])
        ]),
        links
      ]));
      grid.appendChild(card);
    });
  }

  function svgPath(d) {
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    return path;
  }

  function renderSkills(profile) {
    var list = $('[data-list="skills"]');
    if (!list) return;
    clear(list);
    (profile.skills || []).forEach(function (skill) {
      var level = Math.max(1, Math.min(5, Number(skill.level) || 3));
      var bars = el("span", { class: "matrix-level", "aria-label": level + " of 5" });
      for (var i = 1; i <= 5; i++) bars.appendChild(el("i", { class: i <= level ? "on" : "" }));
      list.appendChild(el("li", null, [
        el("span", { class: "matrix-name" }, [skill.name || ""]),
        bars
      ]));
    });
  }

  function renderTimeline(profile) {
    var list = $('[data-list="timeline"]');
    if (!list) return;
    clear(list);
    (profile.timeline || []).forEach(function (entry) {
      var item = el("li", null, [
        el("span", { class: "timeline-period" }, [entry.period || ""]),
        el("p", { class: "timeline-role" }, [localized(entry, "title")]),
        el("p", { class: "timeline-org" }, [entry.org || ""])
      ]);
      var detail = localized(entry, "detail");
      if (detail) item.appendChild(el("p", { class: "timeline-detail" }, [detail]));
      list.appendChild(item);
    });
  }

  /* --------------------------------------------------------------- modal -- */

  function openProject(project) {
    var modal = $("#project-modal");
    if (!modal) return;
    state.lastFocus = document.activeElement;
    setText('[data-modal-title]', project.title || "");
    var cat = t(CATEGORY_KEYS[project.category] || "work.web");
    setText('[data-modal-cat]', project.year ? cat + " · " + project.year : cat);
    setText('[data-modal-summary]', localized(project, "summary"));
    setText('[data-modal-detail]', localized(project, "detail"));

    var stack = $('[data-modal-stack]');
    if (stack) {
      clear(stack);
      (project.stack || []).forEach(function (item) {
        stack.appendChild(el("li", { class: "chip" }, [item]));
      });
    }

    var links = $('[data-modal-links]');
    if (links) {
      clear(links);
      if (safeHref(project.live)) {
        links.appendChild(el("a", { class: "btn btn-primary", href: safeHref(project.live), target: "_blank", rel: "noopener noreferrer" }, [t("work.live")]));
      }
      if (safeHref(project.repo)) {
        links.appendChild(el("a", { class: "btn btn-quiet", href: safeHref(project.repo), target: "_blank", rel: "noopener noreferrer" }, [t("work.repo")]));
      }

    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    var panel = $(".modal-panel", modal);
    if (panel) panel.focus();
    document.addEventListener("keydown", modalKeys);
  }

  function closeProject() {
    var modal = $("#project-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    document.removeEventListener("keydown", modalKeys);
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  function modalKeys(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeProject();
      return;
    }
    if (event.key !== "Tab") return;
    var panel = $(".modal-panel");
    if (!panel) return;
    var focusable = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', panel);
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* -------------------------------------------------------------- issues -- */

  function renderIssues(result) {
    var errors = (result && result.errors) || [];
    var warnings = (result && result.warnings) || [];

    $$("[data-error-for]").forEach(function (node) {
      node.textContent = "";
      var field = node.closest(".field");
      if (field) field.classList.remove("has-error");
    });

    errors.forEach(function (issue) {
      var node = document.querySelector('[data-error-for="' + issue.field + '"]');
      if (node && !node.textContent) {
        node.textContent = issue.message;
        var field = node.closest(".field");
        if (field) field.classList.add("has-error");
      }
    });

    var box = $("[data-issues]");
    if (!box) return;
    clear(box);
    if (!errors.length && !warnings.length) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    errors.forEach(function (issue) {
      box.appendChild(el("p", null, [issue.message]));
    });
    warnings.forEach(function (issue) {
      box.appendChild(el("p", { class: "warn" }, [issue.message]));
    });
  }

  function updateShareState() {
    var ready = Boolean(state.engine) && Boolean(state.validation && state.validation.ok);
    var share = $("[data-share]");
    var download = $("[data-download]");
    if (share) share.disabled = !ready;
    if (download) download.disabled = !state.engine;
    var body = document.body;
    if (state.validation) {
      body.setAttribute("data-valid", state.validation.ok ? "true" : "false");
    }
  }

  /* ---------------------------------------------------------------- form -- */

  var TEXT_FIELDS = {
    name: { label: "field.name", type: "text", maxlength: 60 },
    role: { label: "field.role", type: "text", maxlength: 80 },
    headline: { label: "field.headline", type: "text", maxlength: 120 },
    bio: { label: "field.bio", type: "textarea", maxlength: 900 },
    monogram: { label: "field.monogram", type: "text", maxlength: 2 },
    email: { label: "field.email", type: "email", maxlength: 120 },
    location: { label: "field.location", type: "text", maxlength: 60 },
    availability_note: { label: "field.statusNote", type: "text", maxlength: 48 },
    avatar: { label: "field.avatar", type: "url", placeholder: "https://…" },
    hero: { label: "field.hero", type: "url", placeholder: "https://…" }
  };

  function langKey(base, lang) { return base + (lang === "id" ? "Id" : "En"); }

  function readValue(key, lang) {
    if (lang) return state.draft[langKey(key, lang)] || "";
    return state.draft[key] || "";
  }

  function writeValue(key, lang, value) {
    if (lang) state.draft[langKey(key, lang)] = value;
    else state.draft[key] = value;
    refreshPreview();
  }

  function refreshPreview() {
    state.profile = normalizeClient(state.draft);
    render(state.profile);
    validateSoon();
  }

  function makeTextInput(key, spec, lang) {
    var input = el(spec.type === "textarea" ? "textarea" : "input", {
      id: "f-" + key + (lang ? "-" + lang : ""),
      type: spec.type === "textarea" ? null : (spec.type || "text"),
      maxlength: spec.maxlength || null,
      placeholder: spec.placeholder || null,
      autocomplete: spec.type === "email" ? "email" : "off",
      spellcheck: spec.type === "url" ? "false" : "true"
    });
    input.value = readValue(key, lang);
    input.addEventListener("input", function () {
      writeValue(key, lang, input.value);
    });
    return input;
  }

  function textField(key, options, lang) {
    options = options || {};
    var spec = TEXT_FIELDS[key];
    var wrap = el("div", { class: "field" });
    wrap.appendChild(el("label", { for: "f-" + key + (lang ? "-" + lang : "") }, [t(options.label || spec.label)]));
    wrap.appendChild(makeTextInput(key, spec, lang));
    wrap.appendChild(el("span", { class: "field-error", "data-error-for": lang ? key + "_" + lang : key }));
    return wrap;
  }

  function selectField(key, choices, options) {
    var wrap = el("div", { class: "field" });
    wrap.appendChild(el("label", { for: "f-" + key }, [t(options.label)]));
    var select = el("select", { id: "f-" + key });
    choices.forEach(function (choice) {
      var option = el("option", { value: choice[0] }, [t(choice[1])]);
      if (state.draft[key] === choice[0]) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener("change", function () { writeValue(key, null, select.value); });
    wrap.appendChild(select);
    wrap.appendChild(el("span", { class: "field-error", "data-error-for": key }));
    return wrap;
  }

  function section(legendKey, children) {
    var set = el("fieldset", { class: "fieldset" });
    set.appendChild(el("legend", null, [t(legendKey)]));
    children.forEach(function (child) { set.appendChild(child); });
    return set;
  }

  function repeatItemField(item, spec, onInput) {
    var wrap = el("div", { class: "field" });
    var id = "r-" + spec.key + "-" + Math.random().toString(36).slice(2, 8);
    wrap.appendChild(el("label", { for: id }, [t(spec.label)]));
    var input;
    if (spec.choices) {
      input = el("select", { id: id });
      spec.choices.forEach(function (choice) {
        var option = el("option", { value: choice[0] }, [t(choice[1])]);
        if (String(item[spec.key]) === choice[0]) option.selected = true;
        input.appendChild(option);
      });
      input.addEventListener("change", function () {
        item[spec.key] = spec.numeric ? Number(input.value) : input.value;
        onInput();
      });
    } else {
      input = el(spec.type === "textarea" ? "textarea" : "input", {
        id: id,
        type: spec.type === "textarea" ? null : (spec.type || "text"),
        maxlength: spec.maxlength || null,
        placeholder: spec.placeholder || null,
        spellcheck: spec.type === "url" ? "false" : "true"
      });
      if (spec.key === "stackText") {
        input.value = Array.isArray(item.stack) ? item.stack.join(", ") : "";
        input.addEventListener("input", function () {
          item.stack = input.value.split(",").map(function (part) { return part.trim(); }).filter(Boolean);
          onInput();
        });
      } else {
        input.value = item[spec.key] === undefined || item[spec.key] === null ? "" : item[spec.key];
        input.addEventListener("input", function () {
          item[spec.key] = input.value;
          onInput();
        });
      }
    }
    wrap.appendChild(input);
    return wrap;
  }

  function repeatSection(config) {
    var set = el("fieldset", { class: "fieldset" });
    set.appendChild(el("legend", null, [t(config.legend)]));
    set.appendChild(el("span", { class: "field-error", "data-error-for": config.listKey }));
    var list = el("div", { class: "repeat" });

    function rebuild() {
      clear(list);
      var items = state.draft[config.listKey] || [];
      items.forEach(function (item, index) {
        var box = el("div", { class: "repeat-item" });
        box.appendChild(el("div", { class: "repeat-head" }, [
          el("span", null, [t("field.item") + " " + (index + 1)]),
          el("button", {
            class: "repeat-remove",
            type: "button",
            onclick: function () {
              state.draft[config.listKey].splice(index, 1);
              rebuild();
              refreshPreview();
            }
          }, [t("field.remove")])
        ]));
        config.fields.forEach(function (spec) {
          box.appendChild(repeatItemField(item, spec, refreshPreview));
        });
        list.appendChild(box);
      });
      var add = el("button", { class: "repeat-add", type: "button" }, [t(config.addLabel)]);
      add.addEventListener("click", function () {
        if (!Array.isArray(state.draft[config.listKey])) state.draft[config.listKey] = [];
        state.draft[config.listKey].push(clone(config.empty));
        rebuild();
        refreshPreview();
      });
      list.appendChild(add);
    }

    rebuild();
    set.appendChild(list);
    return set;
  }

  function buildForm() {
    var body = $("[data-form-body]");
    if (!body) return;
    clear(body);
    var lang = state.formLang;

    body.appendChild(section("field.identity", [
      textField("name"),
      textField("monogram"),
      textField("email"),
      textField("location")
    ]));

    body.appendChild(section("field.copy", [
      textField("role", { label: "field.role" }, lang),
      textField("headline", { label: "field.headline" }, lang),
      textField("bio", { label: "field.bio" }, lang)
    ]));

    body.appendChild(section("field.availability", [
      selectField("availability", [["open", "status.open"], ["limited", "status.limited"], ["closed", "status.closed"]], { label: "field.status" }),
      textField("availability_note")
    ]));

    body.appendChild(section("field.images", [
      textField("avatar"),
      textField("hero")
    ]));

    body.appendChild(repeatSection({
      legend: "field.links",
      listKey: "links",
      addLabel: "field.addLink",
      empty: { label: "", url: "" },
      fields: [
        { key: "label", label: "field.label", type: "text", maxlength: 32 },
        { key: "url", label: "field.url", type: "url", placeholder: "https://…" }
      ]
    }));

    body.appendChild(repeatSection({
      legend: "field.skills",
      listKey: "skills",
      addLabel: "field.addSkill",
      empty: { name: "", level: 3 },
      fields: [
        { key: "name", label: "field.skill", type: "text", maxlength: 40 },
        { key: "level", label: "field.level", choices: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]], numeric: true }
      ]
    }));

    body.appendChild(repeatSection({
      legend: "field.projects",
      listKey: "projects",
      addLabel: "field.addProject",
      empty: {
        title: "", category: "web", year: "", summaryEn: "", summaryId: "",
        detailEn: "", detailId: "", stack: [], live: "", repo: ""
      },
      fields: [
        { key: "title", label: "field.title", type: "text", maxlength: 80 },
        { key: "category", label: "field.category", choices: [["systems", "work.systems"], ["web", "work.web"], ["tools", "work.tools"]] },
        { key: "year", label: "field.year", type: "text", maxlength: 12 },
        { key: "summary" + (lang === "id" ? "Id" : "En"), label: "field.summary", type: "text", maxlength: 220 },
        { key: "detail" + (lang === "id" ? "Id" : "En"), label: "field.detail", type: "textarea", maxlength: 1200 },
        { key: "stackText", label: "field.stack", type: "text", maxlength: 200 },
        { key: "live", label: "field.live", type: "url", placeholder: "https://…" },
        { key: "repo", label: "field.repo", type: "url", placeholder: "https://…" }
      ]
    }));

    body.appendChild(repeatSection({
      legend: "field.timeline",
      listKey: "timeline",
      addLabel: "field.addEntry",
      empty: { period: "", titleEn: "", titleId: "", org: "", detailEn: "", detailId: "" },
      fields: [
        { key: "period", label: "field.period", type: "text", maxlength: 40 },
        { key: "title" + (lang === "id" ? "Id" : "En"), label: "field.title", type: "text", maxlength: 80 },
        { key: "org", label: "field.org", type: "text", maxlength: 80 },
        { key: "detail" + (lang === "id" ? "Id" : "En"), label: "field.detail", type: "textarea", maxlength: 300 }
      ]
    }));

    $$("[data-form-lang]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-form-lang") === lang));
    });
  }

  /* --------------------------------------------------------------- share -- */

  var FAVICON_DATA = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%23060608'/%3E%3Ctext x='16' y='21' font-family='monospace' font-size='12' fill='%23ffffff' text-anchor='middle'%3ELY%3C/text%3E%3C/svg%3E";

  function bytesToBase64(bytes) {
    var binary = "";
    var step = 0x8000;
    for (var i = 0; i < bytes.length; i += step) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    }
    return btoa(binary);
  }

  async function encodeProfile(profile) {
    var bytes = new TextEncoder().encode(JSON.stringify(profile));
    if (window.CompressionStream) {
      try {
        var stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
        var packed = new Uint8Array(await new Response(stream).arrayBuffer());
        return "1." + b64url(packed);
      } catch (err) { /* fall back to plain base64 */ }
    }
    return "0." + b64url(bytes);
  }

  async function decodeHash() {
    var match = /[#&]p=([01])\.([A-Za-z0-9\-_]+)/.exec(location.hash);
    if (!match) return null;
    var bytes = unb64url(match[2]);
    if (match[1] === "1") {
      if (!window.DecompressionStream) throw new Error("no decompression support");
      var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  async function share() {
    if (!state.validation || !state.validation.ok) return;
    var payload = await encodeProfile(state.profile);
    if (payload.length > MAX_SHARE) {
      toast(t("toast.linkLong"));
      return;
    }
    var url = location.origin + location.pathname + location.search + "#p=" + payload;
    try { history.replaceState(null, "", "#p=" + payload); } catch (err) { /* ignore */ }
    copyText(url).then(function () { toast(t("toast.link")); }).catch(function () { toast(t("toast.linkManual")); });
  }

  async function fetchText(path) {
    var response = await fetch(path, { cache: "force-cache" });
    if (!response.ok) throw new Error("cannot read " + path);
    return response.text();
  }

  async function buildStandalone() {
    if (!state.cssText) state.cssText = await fetchText("assets/app.css");
    if (!state.coreText) state.coreText = await fetchText("assets/lyn-core.js");
    if (!state.appText) state.appText = await fetchText("assets/app.js");
    if (!state.wasmBytes) throw new Error("engine bytes are not loaded");

    var root = document.documentElement.cloneNode(true);
    Array.prototype.forEach.call(
      root.querySelectorAll('link[rel="stylesheet"], link[rel="preload"], link[rel="icon"], meta[http-equiv="Content-Security-Policy"], script'),
      function (node) { node.remove(); }
    );
    Array.prototype.forEach.call(root.querySelectorAll("[data-editor-only], [data-open-customizer], .drawer-backdrop"), function (node) { node.remove(); });
    root.className = "";
    root.setAttribute("data-standalone", "");

    var head = root.querySelector("head");
    var style = document.createElement("style");
    style.textContent = state.cssText;
    head.appendChild(style);
    var icon = document.createElement("link");
    icon.setAttribute("rel", "icon");
    icon.setAttribute("type", "image/svg+xml");
    icon.setAttribute("href", FAVICON_DATA);
    head.appendChild(icon);

    var seed = JSON.stringify(state.profile).replace(/</g, "\\u003c");
    var boot = document.createElement("script");
    boot.textContent = "window.__LYN_STANDALONE__=true;window.__LYN_SEED__=" + seed +
      ';window.__LYN_WASM_B64__="' + bytesToBase64(new Uint8Array(state.wasmBytes)) + '";';
    var core = document.createElement("script");
    core.textContent = state.coreText;
    var app = document.createElement("script");
    app.textContent = state.appText;

    var body = root.querySelector("body");
    body.appendChild(boot);
    body.appendChild(core);
    body.appendChild(app);

    return "<!doctype html>\n" + root.outerHTML;
  }

  async function download() {
    try {
      var html = await buildStandalone();
      var blob = new Blob([html], { type: "text/html;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = slug(state.profile.name) + "-portfolio.html";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      toast(t("toast.download"));
    } catch (err) {
      toast(t("toast.downloadFail"));
    }
  }

  function resetToStarter(announce) {
    state.draft = starterProfile();
    state.profile = normalizeClient(state.draft);
    state.fromHash = false;
    buildForm();
    render(state.profile);
    validateNow();
    if (announce !== false) toast(t("toast.reset"));
  }

  /* --------------------------------------------------------------- drawer -- */

  function openDrawer() {
    var drawer = $("#customizer");
    var backdrop = $(".drawer-backdrop");
    if (!drawer || !backdrop) return;
    state.lastFocus = document.activeElement;
    backdrop.hidden = false;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var first = drawer.querySelector("input, textarea, select, button");
    if (first) setTimeout(function () { first.focus(); }, 140);
    document.addEventListener("keydown", drawerKeys);
  }

  function closeDrawer() {
    var drawer = $("#customizer");
    var backdrop = $(".drawer-backdrop");
    if (!drawer || !drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (backdrop) backdrop.hidden = true;
    document.body.style.overflow = "";
    document.removeEventListener("keydown", drawerKeys);
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  function drawerKeys(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDrawer();
    }
  }

  /* --------------------------------------------------------------- reveal -- */

  var revealObserver = null;

  function observeReveals() {
    var nodes = $$(".reveal:not(.is-in)");
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      nodes.forEach(function (node) { node.classList.add("is-in"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    }
    nodes.forEach(function (node) { revealObserver.observe(node); });
  }

  function markReveals() {
    $$(".section-head, .card, .contact-card, .footer .attribution").forEach(function (node) {
      if (!node.classList.contains("reveal")) node.classList.add("reveal");
    });
  }

  /* ----------------------------------------------------------------- init -- */

  function readStored(key) {
    try { return localStorage.getItem(key); } catch (err) { return null; }
  }

  function bindEvents() {
    var themeButton = $("#theme-toggle");
    if (themeButton) themeButton.addEventListener("click", toggleTheme);

    $$("[data-lang]").forEach(function (button) {
      button.addEventListener("click", function () {
        state.formLang = button.getAttribute("data-lang") === "id" ? "id" : "en";
        try { localStorage.setItem(FORM_LANG_KEY, state.formLang); } catch (err) { /* ignore */ }
        applyLanguage(state.formLang, true);
        buildForm();
      });
    });

    $$("[data-form-lang]").forEach(function (button) {
      button.addEventListener("click", function () {
        state.formLang = button.getAttribute("data-form-lang") === "id" ? "id" : "en";
        try { localStorage.setItem(FORM_LANG_KEY, state.formLang); } catch (err) { /* ignore */ }
        if (state.lang !== state.formLang) applyLanguage(state.formLang, true);
        buildForm();
      });
    });

    var menu = $("#nav-menu");
    var links = $("#nav-links");
    if (menu && links) {
      menu.addEventListener("click", function () {
        var open = links.classList.toggle("is-open");
        menu.setAttribute("aria-expanded", String(open));
      });
      links.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
          links.classList.remove("is-open");
          menu.setAttribute("aria-expanded", "false");
        }
      });
    }

    $$("[data-open-customizer]").forEach(function (button) {
      button.addEventListener("click", openDrawer);
    });
    $$("[data-close-drawer]").forEach(function (button) {
      button.addEventListener("click", closeDrawer);
    });
    $$("[data-close-modal]").forEach(function (button) {
      button.addEventListener("click", closeProject);
    });
    $$("[data-copy-email]").forEach(function (button) {
      button.addEventListener("click", function () {
        var email = state.profile.email;
        if (!email) return;
        copyText(email).then(function () { toast(t("toast.email")); }).catch(function () { toast(t("toast.copyFail")); });
      });
    });

    $$("[data-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        state.filter = button.getAttribute("data-filter");
        $$("[data-filter]").forEach(function (other) {
          other.classList.toggle("is-active", other === button);
        });
        renderProjects(state.profile);
        observeReveals();
      });
    });

    var shareButton = $("[data-share]");
    if (shareButton) shareButton.addEventListener("click", share);
    var downloadButton = $("[data-download]");
    if (downloadButton) downloadButton.addEventListener("click", download);
    var resetButton = $("[data-reset]");
    if (resetButton) resetButton.addEventListener("click", resetToStarter);

    document.addEventListener("pointermove", trackSpecular, { passive: true });

    window.addEventListener("hashchange", async function () {
      if (standalone || !state.engine) return;
      try {
        var incoming = await decodeHash();
        if (!incoming) return;
        state.draft = normalizeClient(incoming);
        var result = await state.engine.validate(toWire(state.draft));
        if (!result.ok) {
          toast(t("toast.badLink"));
          return;
        }
        state.validation = result;
        state.profile = normalizeClient(result.profile);
        buildForm();
        render(state.profile);
        renderIssues(result);
        updateShareState();
      } catch (err) {
        toast(t("toast.badLink"));
      }
    });
  }

  async function init() {
    var storedTheme = readStored(THEME_KEY);
    if (!storedTheme) {
      storedTheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    applyTheme(storedTheme, false);

    var storedLang = readStored(LANG_KEY);
    if (!storedLang) {
      storedLang = (navigator.language || "en").toLowerCase().indexOf("id") === 0 ? "id" : "en";
    }
    state.lang = storedLang === "id" ? "id" : "en";
    var storedFormLang = readStored(FORM_LANG_KEY);
    state.formLang = storedFormLang === "id" || storedFormLang === "en" ? storedFormLang : state.lang;

    if (window.__LYN_SEED__) {
      state.draft = normalizeClient(window.__LYN_SEED__);
      state.profile = state.draft;
    } else {
      try {
        var incoming = await decodeHash();
        if (incoming) {
          state.draft = normalizeClient(incoming);
          state.profile = state.draft;
          state.fromHash = true;
        }
      } catch (err) {
        toast(t("toast.badLink"));
      }
    }

    applyLanguage(state.lang, false);
    buildForm();
    markReveals();
    render(state.profile);
    observeReveals();
    bindEvents();

    await bootEngine();

    if (state.fromHash && state.validation) {
      var issues = state.validation.errors || [];
      var unusable = issues.some(function (issue) { return issue.code === "required"; });
      if (unusable) {
        resetToStarter(false);
        toast(t("toast.badLink"));
      } else if (issues.length) {
        toast(t("toast.cleaned"));
      }
    }
    state.renderedOnce = true;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
