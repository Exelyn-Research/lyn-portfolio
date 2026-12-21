/*
 * app.js — boot, state, render, and the public controller used by the editor.
 *
 * The draft is the source of truth. Every change renders immediately, then
 * goes through dist/portfolio_core.wasm for contract checks and normalisation.
 */
(function (root) {
  "use strict";

  var UI = root.LynUI;
  var Templates = root.LynTemplates;
  var Share = root.LynShare;

  var THEME_KEY = "lyn-portfolio:theme";
  var LANG_KEY = "lyn-portfolio:lang";
  var FORM_LANG_KEY = "lyn-portfolio:form-lang";
  var DRAFT_KEY = "lyn-portfolio:draft:v3";
  var CONFIG_KEY = "lyn-portfolio:publish:v1";

  var I18N = {
    en: {
      "a11y.skip": "Skip to content",
      "a11y.home": "Home",
      "a11y.primary": "Primary",
      "a11y.close": "Close",
      "a11y.menu": "Menu",
      "a11y.photoViewer": "Photo viewer",
      "a11y.previous": "Previous",
      "a11y.next": "Next",
      "nav.about": "About",
      "nav.work": "Work",
      "nav.skills": "Skills",
      "nav.timeline": "History",
      "nav.contact": "Contact",
      "nav.customize": "Customize",
      "nav.share": "Share",
      "nav.menu": "Menu",
      "nav.templates": "Templates",
      "nav.sections": "Sections",
      "hero.viewWork": "View work",
      "hero.copy": "Copy",
      "hero.now": "Now",
      "hero.contact": "Contact",
      "status.open": "Open to work",
      "status.limited": "Limited availability",
      "status.closed": "Not taking work",
      "cat.design": "Design",
      "cat.photo": "Photography",
      "cat.writing": "Writing",
      "cat.product": "Product",
      "cat.code": "Code",
      "cat.other": "Other",
      "section.about": "About",
      "section.work": "Work",
      "section.skills": "Skills",
      "section.timeline": "History",
      "section.contact": "Contact",
      "about.kicker": "About",
      "about.title": "The short version",
      "about.role": "Role",
      "about.based": "Based in",
      "about.status": "Availability",
      "about.email": "Email",
      "about.links": "Elsewhere",
      "about.atGlance": "At a glance",
      "work.kicker": "Work",
      "work.title": "Selected work",
      "work.sub": "A few pieces, with the thinking left in.",
      "work.open": "Read the case study",
      "work.live": "Live",
      "work.repo": "Code",
      "work.photos": "photos",
      "work.empty": "Nothing here yet.",
      "skills.kicker": "Skills",
      "skills.title": "What I work with",
      "skills.timeline": "Where I have worked",
      "timeline.kicker": "History",
      "timeline.title": "Where I have worked",
      "contact.kicker": "Contact",
      "contact.title": "Tell me what you are making",
      "contact.body": "Email is the fastest way to reach me. I answer within two working days.",
      "contact.mail": "Open mail app",
      "gallery.kicker": "Portfolio",
      "editorial.issue": "Portfolio issue",
      "swiss.name": "Name",
      "swiss.stack": "Tools",
      "showcase.prev": "Previous work",
      "showcase.next": "Next work",
      "showcase.hint": "Scroll sideways",
      "terminal.title": "portfolio",
      "terminal.path": "~/portfolio",
      "terminal.prompt.whoami": "whoami",
      "terminal.prompt.about": "cat about.txt",
      "terminal.prompt.work": "ls work/",
      "terminal.prompt.skills": "skills --list",
      "terminal.prompt.history": "history",
      "terminal.prompt.contact": "contact --all",
      "footer.built": "Built with Lyn · Exelyn Research",
      "modal.close": "Close",
      "modal.photos": "Photos",
      "modal.details": "Details",
      "theme.toggle": "Toggle theme",
      "editor.title": "Make it yours",
      "editor.sub": "Changes preview live. Autosaved in this browser.",
      "editor.tab.template": "Template",
      "editor.tab.content": "Content",
      "editor.tab.share": "Share",
      "editor.templateHint": "Ten layouts, one profile. Pick the bones that fit your work.",
      "editor.theme": "Theme",
      "editor.dark": "Dark",
      "editor.light": "Light",
      "editor.sections": "Sections",
      "editor.sectionHint": "Hide anything you do not need. The layout closes the gap.",
      "editor.language": "Interface language",
      "editor.copyLang": "Copy language",
      "editor.english": "English",
      "editor.indonesian": "Bahasa Indonesia",
      "editor.identity": "Identity",
      "editor.copy": "Page copy",
      "editor.availability": "Availability",
      "editor.images": "Images",
      "editor.avatar": "Portrait",
      "editor.hero": "Cover photo",
      "editor.links": "Links",
      "editor.skills": "Skills",
      "editor.projects": "Projects",
      "editor.timeline": "History",
      "editor.labels": "Page labels",
      "editor.navLabel": "Navigation",
      "editor.labelsHint": "Button, navigation, and small UI text. Headings and body copy can also be clicked directly on the page.",
      "editor.addLink": "Add a link",
      "editor.addSkill": "Add a skill",
      "editor.addProject": "Add a project",
      "editor.addEntry": "Add an entry",
      "editor.item": "Item",
      "editor.remove": "Remove",
      "editor.upload": "Choose photos",
      "editor.drop": "or drop them here",
      "editor.uploadHint": "No photo yet. Upload one, or leave it and the layout draws a placeholder.",
      "editor.imageUrl": "Or paste an image URL",
      "editor.useUrl": "Use URL",
      "editor.optimizing": "Optimizing",
      "editor.reset": "Reset to the starter content",
      "editor.resetConfirm": "Click again to reset",
      "editor.autosave.saved": "Draft saved in this browser.",
      "editor.autosave.saving": "Saving draft…",
      "editor.autosave.full": "Browser storage is full. Export a backup.",
      "editor.autosave.off": "Autosave is off in this browser.",
      "inline.edit": "Click to edit",
      "inline.save": "Save",
      "inline.cancel": "Cancel",
      "inline.hint": "Enter to save · Esc to cancel",
      "inline.hintMultiline": "Ctrl+Enter to save · Esc to cancel",
      "editor.engineLoading": "Starting the Lyn engine…",
      "editor.engineReady": "Lyn 1.3.0 engine ready · contract checks pass",
      "editor.engineFailed": "The Lyn engine did not load. Editing is paused.",
      "editor.engineFailedHint": "Open the page over http:// or https://, or use the exported file.",
      "editor.errors": "errors",
      "editor.warnings": "notes",
      "field.name": "Name",
      "field.monogram": "Monogram (optional)",
      "field.email": "Email",
      "field.location": "Location",
      "field.role": "Role",
      "field.headline": "Headline",
      "field.bio": "Short bio",
      "field.status": "Status",
      "field.statusNote": "Note (for example: two slots open)",
      "field.label": "Label",
      "field.url": "URL",
      "field.skill": "Skill",
      "field.level": "Level",
      "field.title": "Title",
      "field.category": "Category",
      "field.year": "Year",
      "field.summary": "Summary",
      "field.detail": "Case study",
      "field.stack": "Tools (comma separated)",
      "field.tool": "Tool",
      "field.live": "Live URL",
      "field.repo": "Repository URL",
      "field.period": "Period",
      "field.org": "Organisation",
      "field.photos": "Project photos",
      "share.studioTitle": "Studio link",
      "share.studioBody": "Opens the editor on this browser. Use the public link below to share.",
      "share.linksTitle": "Public and owner links",
      "share.linksBody": "The public link opens the portfolio without studio controls. The owner link reopens the editor.",
      "share.generateLinks": "Generate links",
      "share.publicLabel": "Public portfolio link",
      "share.publicNote": "For bio, CV, and clients (clean read-only view, no editor buttons)",
      "share.ownerLabel": "Owner edit link",
      "share.ownerNote": "Private link to re-open and edit this portfolio later",
      "share.copy": "Copy",
      "share.copied": "Copied",
      "share.publishTitle": "Publish a short link",
      "share.publishBody": "The profile is stored on the provider you choose. The public link is read-only; the owner link reopens the editor.",
      "share.provider": "Provider",
      "share.provider.paste": "Quick paste (365 days, no setup)",
      "share.provider.supabase": "Supabase Storage",
      "share.provider.gist": "GitHub Gist",
      "share.provider.custom": "Custom endpoint",
      "share.pasteNote": "Best for a text-only profile. Photos make the payload too large for this service.",
      "share.supabaseNote": "Create a public bucket that allows inserts with the anon key. The link reads the public object.",
      "share.supabaseUrl": "Project URL",
      "share.supabaseKey": "Anon key",
      "share.bucket": "Bucket",
      "share.gistNote": "Use a token with the gist scope. The gist is secret; the raw file is readable by anyone with the link.",
      "share.gistToken": "GitHub token",
      "share.customNote": "POST the profile as JSON and return {\"id\":\"…\"} or {\"url\":\"…\"}.",
      "share.customEndpoint": "Endpoint URL",
      "share.publish": "Publish",
      "share.publishing": "Publishing…",
      "share.published": "Published. Public and owner links:",
      "share.expires": "Link expires in",
      "share.days": "days.",
      "share.notReady": "Finish the required fields before publishing.",
      "share.failed": "Publishing failed.",
      "share.tooBig": "Photos make this profile too large for the quick paste. Use Supabase, a Gist, or export the HTML file.",
      "share.notConfigured": "Add the provider settings first.",
      "share.hashTitle": "Offline link",
      "share.hashBody": "A compressed link keeps everything in the URL. It works without a server, but it is long and some apps truncate it.",
      "share.hashPublic": "Copy offline public link",
      "share.hashOwner": "Copy offline owner link",
      "share.hashTooBig": "This profile is too large for a URL. Use a published link or the HTML file.",
      "share.htmlTitle": "One-file HTML",
      "share.htmlBody": "Download a single portfolio.html with the photos, layout, theme, and engine inside. Drop it on Netlify, GitHub Pages, or any static host.",
      "share.htmlDownload": "Download portfolio.html",
      "share.backupTitle": "Backup",
      "share.backupBody": "Export a JSON copy, or import one to move the profile to another browser.",
      "share.exportJson": "Export JSON",
      "share.importJson": "Import JSON",
      "toast.email": "Email copied",
      "toast.link": "Link copied",
      "toast.download": "File downloaded",
      "toast.downloadFail": "Could not build the file",
      "toast.engine": "Validation engine unavailable",
      "toast.reset": "Starter content restored",
      "toast.badLink": "That link could not be read, so the starter content is shown",
      "toast.cleaned": "A few links were removed because they were not http or https.",
      "toast.copyFail": "Copy failed. Select the text manually.",
      "toast.published": "Published",
      "toast.publishFail": "Could not publish",
      "toast.imported": "Profile imported",
      "toast.importFail": "That file could not be imported",
      "toast.photoAdded": "Photo added",
      "toast.photoFail": "That photo could not be read",
      "toast.maxPhotos": "That project already has the maximum number of photos",
      "toast.storageFull": "Browser storage is full. Export a backup.",
      "toast.opening": "Opening the shared portfolio…",
      "toast.openFail": "The shared portfolio could not be opened"
    },
    id: {
      "a11y.skip": "Lompat ke konten",
      "a11y.home": "Beranda",
      "a11y.primary": "Navigasi utama",
      "a11y.close": "Tutup",
      "a11y.menu": "Menu",
      "a11y.photoViewer": "Penampil foto",
      "a11y.previous": "Sebelumnya",
      "a11y.next": "Berikutnya",
      "nav.about": "Tentang",
      "nav.work": "Karya",
      "nav.skills": "Keahlian",
      "nav.timeline": "Riwayat",
      "nav.contact": "Kontak",
      "nav.customize": "Sesuaikan",
      "nav.share": "Bagikan",
      "nav.menu": "Menu",
      "nav.templates": "Templat",
      "nav.sections": "Bagian",
      "hero.viewWork": "Lihat karya",
      "hero.copy": "Salin",
      "hero.now": "Sekarang",
      "hero.contact": "Kontak",
      "status.open": "Terbuka untuk kerja",
      "status.limited": "Ketersediaan terbatas",
      "status.closed": "Tidak menerima kerja",
      "cat.design": "Desain",
      "cat.photo": "Fotografi",
      "cat.writing": "Tulisan",
      "cat.product": "Produk",
      "cat.code": "Kode",
      "cat.other": "Lainnya",
      "section.about": "Tentang",
      "section.work": "Karya",
      "section.skills": "Keahlian",
      "section.timeline": "Riwayat",
      "section.contact": "Kontak",
      "about.kicker": "Tentang",
      "about.title": "Versi singkatnya",
      "about.role": "Peran",
      "about.based": "Domisili",
      "about.status": "Ketersediaan",
      "about.email": "Email",
      "about.links": "Di tempat lain",
      "about.atGlance": "Sekilas",
      "work.kicker": "Karya",
      "work.title": "Karya pilihan",
      "work.sub": "Beberapa karya, lengkap dengan alasan di baliknya.",
      "work.open": "Baca studi kasus",
      "work.live": "Situs",
      "work.repo": "Kode",
      "work.photos": "foto",
      "work.empty": "Belum ada karya.",
      "skills.kicker": "Keahlian",
      "skills.title": "Yang saya pakai",
      "skills.timeline": "Tempat saya bekerja",
      "timeline.kicker": "Riwayat",
      "timeline.title": "Tempat saya bekerja",
      "contact.kicker": "Kontak",
      "contact.title": "Ceritakan yang sedang Anda buat",
      "contact.body": "Email adalah cara tercepat. Saya membalas dalam dua hari kerja.",
      "contact.mail": "Buka aplikasi email",
      "gallery.kicker": "Portofolio",
      "editorial.issue": "Edisi portofolio",
      "swiss.name": "Nama",
      "swiss.stack": "Alat",
      "showcase.prev": "Karya sebelumnya",
      "showcase.next": "Karya berikutnya",
      "showcase.hint": "Geser ke samping",
      "terminal.title": "portofolio",
      "terminal.path": "~/portofolio",
      "terminal.prompt.whoami": "whoami",
      "terminal.prompt.about": "cat tentang.txt",
      "terminal.prompt.work": "ls karya/",
      "terminal.prompt.skills": "skills --list",
      "terminal.prompt.history": "riwayat",
      "terminal.prompt.contact": "kontak --all",
      "footer.built": "Dibuat dengan Lyn · Exelyn Research",
      "modal.close": "Tutup",
      "modal.photos": "Foto",
      "modal.details": "Detail",
      "theme.toggle": "Ganti tema",
      "editor.title": "Jadikan milik Anda",
      "editor.sub": "Perubahan tampil langsung. Tersimpan otomatis di peramban ini.",
      "editor.tab.template": "Templat",
      "editor.tab.content": "Konten",
      "editor.tab.share": "Bagikan",
      "editor.templateHint": "Sepuluh tata letak, satu profil. Pilih yang paling cocok dengan karya Anda.",
      "editor.theme": "Tema",
      "editor.dark": "Gelap",
      "editor.light": "Terang",
      "editor.sections": "Bagian",
      "editor.sectionHint": "Sembunyikan yang tidak perlu. Tata letak menutup celahnya.",
      "editor.language": "Bahasa antarmuka",
      "editor.copyLang": "Bahasa salinan",
      "editor.english": "English",
      "editor.indonesian": "Bahasa Indonesia",
      "editor.identity": "Identitas",
      "editor.copy": "Salinan halaman",
      "editor.availability": "Ketersediaan",
      "editor.images": "Gambar",
      "editor.avatar": "Potret",
      "editor.hero": "Foto sampul",
      "editor.links": "Tautan",
      "editor.skills": "Keahlian",
      "editor.projects": "Proyek",
      "editor.timeline": "Riwayat",
      "editor.labels": "Label halaman",
      "editor.navLabel": "Navigasi",
      "editor.labelsHint": "Teks tombol, navigasi, dan antarmuka kecil. Judul dan isi juga bisa diklik langsung di halaman.",
      "editor.addLink": "Tambah tautan",
      "editor.addSkill": "Tambah keahlian",
      "editor.addProject": "Tambah proyek",
      "editor.addEntry": "Tambah entri",
      "editor.item": "Entri",
      "editor.remove": "Hapus",
      "editor.upload": "Pilih foto",
      "editor.drop": "atau lepas di sini",
      "editor.uploadHint": "Belum ada foto. Unggah satu, atau biarkan tata letak menggambar penggantinya.",
      "editor.imageUrl": "Atau tempel URL gambar",
      "editor.useUrl": "Pakai URL",
      "editor.optimizing": "Mengoptimalkan",
      "editor.reset": "Kembalikan konten awal",
      "editor.resetConfirm": "Klik lagi untuk mengembalikan",
      "editor.autosave.saved": "Draf tersimpan di peramban ini.",
      "editor.autosave.saving": "Menyimpan draf…",
      "editor.autosave.full": "Penyimpanan peramban penuh. Ekspor cadangan.",
      "editor.autosave.off": "Simpan otomatis mati di peramban ini.",
      "inline.edit": "Klik untuk mengubah",
      "inline.save": "Simpan",
      "inline.cancel": "Batal",
      "inline.hint": "Enter untuk simpan · Esc untuk batal",
      "inline.hintMultiline": "Ctrl+Enter untuk simpan · Esc untuk batal",
      "editor.engineLoading": "Menyalakan mesin Lyn…",
      "editor.engineReady": "Mesin Lyn 1.3.0 siap · kontrak terpenuhi",
      "editor.engineFailed": "Mesin Lyn gagal dimuat. Penyuntingan dijeda.",
      "editor.engineFailedHint": "Buka halaman lewat http:// atau https://, atau gunakan berkas ekspor.",
      "editor.errors": "kesalahan",
      "editor.warnings": "catatan",
      "field.name": "Nama",
      "field.monogram": "Monogram (opsional)",
      "field.email": "Email",
      "field.location": "Domisili",
      "field.role": "Peran",
      "field.headline": "Judul",
      "field.bio": "Bio singkat",
      "field.status": "Status",
      "field.statusNote": "Catatan (misalnya: dua slot terbuka)",
      "field.label": "Label",
      "field.url": "URL",
      "field.skill": "Keahlian",
      "field.level": "Tingkat",
      "field.title": "Judul",
      "field.category": "Kategori",
      "field.year": "Tahun",
      "field.summary": "Ringkasan",
      "field.detail": "Studi kasus",
      "field.stack": "Perkakas (pisahkan dengan koma)",
      "field.tool": "Alat",
      "field.live": "URL situs",
      "field.repo": "URL repositori",
      "field.period": "Periode",
      "field.org": "Organisasi",
      "field.photos": "Foto proyek",
      "share.studioTitle": "Tautan studio",
      "share.studioBody": "Membuka editor di peramban ini. Gunakan tautan publik di bawah untuk membagikan.",
      "share.linksTitle": "Tautan publik dan pemilik",
      "share.linksBody": "Tautan publik membuka portofolio tanpa kontrol studio. Tautan pemilik membuka kembali editor.",
      "share.generateLinks": "Buat tautan",
      "share.publicLabel": "Tautan portofolio publik",
      "share.publicNote": "Untuk bio, CV, dan klien (tampilan baca bersih, tanpa tombol editor)",
      "share.ownerLabel": "Tautan edit pemilik",
      "share.ownerNote": "Tautan privat untuk membuka dan mengedit portofolio ini lagi",
      "share.copy": "Salin",
      "share.copied": "Disalin",
      "share.publishTitle": "Terbitkan tautan pendek",
      "share.publishBody": "Profil disimpan di penyedia yang Anda pilih. Tautan publik bersifat baca saja; tautan pemilik membuka kembali editor.",
      "share.provider": "Penyedia",
      "share.provider.paste": "Tempel cepat (365 hari, tanpa penyiapan)",
      "share.provider.supabase": "Supabase Storage",
      "share.provider.gist": "GitHub Gist",
      "share.provider.custom": "Endpoint khusus",
      "share.pasteNote": "Paling cocok untuk profil teks. Foto membuat muatannya terlalu besar untuk layanan ini.",
      "share.supabaseNote": "Buat bucket publik yang mengizinkan insert dengan anon key. Tautan membaca objek publiknya.",
      "share.supabaseUrl": "URL proyek",
      "share.supabaseKey": "Anon key",
      "share.bucket": "Bucket",
      "share.gistNote": "Gunakan token dengan cakupan gist. Gist-nya rahasia; berkas mentahnya bisa dibaca siapa pun yang punya tautan.",
      "share.gistToken": "Token GitHub",
      "share.customNote": "Kirim profil sebagai JSON lewat POST dan kembalikan {\"id\":\"…\"} atau {\"url\":\"…\"}.",
      "share.customEndpoint": "URL endpoint",
      "share.publish": "Terbitkan",
      "share.publishing": "Menerbitkan…",
      "share.published": "Terbit. Tautan publik dan pemilik:",
      "share.expires": "Tautan kedaluwarsa dalam",
      "share.days": "hari.",
      "share.notReady": "Lengkapi kolom wajib sebelum menerbitkan.",
      "share.failed": "Penerbitan gagal.",
      "share.tooBig": "Foto membuat profil ini terlalu besar untuk tempel cepat. Gunakan Supabase, Gist, atau ekspor berkas HTML.",
      "share.notConfigured": "Isi pengaturan penyedia dulu.",
      "share.hashTitle": "Tautan offline",
      "share.hashBody": "Tautan terkompresi menyimpan semuanya di URL. Bisa dipakai tanpa server, tetapi panjang dan sebagian aplikasi memotongnya.",
      "share.hashPublic": "Salin tautan publik offline",
      "share.hashOwner": "Salin tautan pemilik offline",
      "share.hashTooBig": "Profil ini terlalu besar untuk URL. Gunakan tautan terbit atau berkas HTML.",
      "share.htmlTitle": "HTML satu berkas",
      "share.htmlBody": "Unduh satu portfolio.html berisi foto, tata letak, tema, dan mesin di dalamnya. Taruh di Netlify, GitHub Pages, atau host statis mana pun.",
      "share.htmlDownload": "Unduh portfolio.html",
      "share.backupTitle": "Cadangan",
      "share.backupBody": "Ekspor salinan JSON, atau impor untuk memindahkan profil ke peramban lain.",
      "share.exportJson": "Ekspor JSON",
      "share.importJson": "Impor JSON",
      "toast.email": "Email disalin",
      "toast.link": "Tautan disalin",
      "toast.download": "Berkas terunduh",
      "toast.downloadFail": "Berkas gagal dibuat",
      "toast.engine": "Mesin validasi tidak tersedia",
      "toast.reset": "Konten awal dipulihkan",
      "toast.badLink": "Tautan tidak bisa dibaca, konten awal ditampilkan",
      "toast.cleaned": "Beberapa tautan dihapus karena bukan http atau https.",
      "toast.copyFail": "Gagal menyalin. Pilih teksnya secara manual.",
      "toast.published": "Terbit",
      "toast.publishFail": "Gagal menerbitkan",
      "toast.imported": "Profil diimpor",
      "toast.importFail": "Berkas itu tidak bisa diimpor",
      "toast.photoAdded": "Foto ditambahkan",
      "toast.photoFail": "Foto itu tidak bisa dibaca",
      "toast.maxPhotos": "Proyek itu sudah mencapai jumlah foto maksimum",
      "toast.storageFull": "Penyimpanan peramban penuh. Ekspor cadangan.",
      "toast.opening": "Membuka portofolio yang dibagikan…",
      "toast.openFail": "Portofolio yang dibagikan tidak bisa dibuka"
    }
  };

  /* ------------------------------------------------------------- starter -- */

  function starterProfile() {
    return {
      template: "glass",
      name: "Ayla Nurhaliza",
      roleEn: "Independent maker",
      roleId: "Pembuat independen",
      email: "hello@example.com",
      location: "Yogyakarta, Indonesia",
      monogram: "",
      avatar: "",
      hero: "",
      headlineEn: "I turn small ideas into things people can use.",
      headlineId: "Saya mengubah ide kecil menjadi hal yang bisa dipakai.",
      bioEn:
        "I work across a few disciplines: research, writing, visual design, and simple code. Most of my days go to small decisions — a sentence, a layout, a prototype, the order of two steps — that decide whether something feels clear. I like work that is useful, made with care, and easy to hand over.",
      bioId:
        "Saya bekerja di beberapa bidang: riset, tulisan, desain visual, dan kode sederhana. Sebagian besar hari saya habis untuk keputusan kecil — satu kalimat, tata letak, prototipe, urutan dua langkah — yang menentukan apakah sesuatu terasa jelas. Saya suka karya yang berguna, dibuat dengan hati-hati, dan mudah diserahkan.",
      sections: { about: true, work: true, skills: true, timeline: true, contact: true },
      links: [
        { label: "Instagram", url: "https://example.com/instagram" },
        { label: "LinkedIn", url: "https://example.com/linkedin" },
        { label: "Notes", url: "https://example.com/notes" }
      ],
      skills: [
        { name: "Research", level: 5 },
        { name: "Writing", level: 5 },
        { name: "Visual design", level: 5 },
        { name: "Prototyping", level: 4 },
        { name: "Web basics", level: 4 },
        { name: "Photography", level: 4 },
        { name: "Editing", level: 4 },
        { name: "Project planning", level: 3 }
      ],
      projects: [
        {
          title: "Common Ground",
          category: "design",
          year: "2025",
          summaryEn: "A shared identity for a neighbourhood workspace.",
          summaryId: "Identitas bersama untuk ruang kerja lingkungan.",
          detailEn:
            "The workspace had a name, a lease, and a spreadsheet of members, but nothing that helped people recognise each other. We started with the noticeboard by the door: what people pinned there, what they needed to find, and what they ignored.\n\nThe result is a simple wordmark, a set of signs, and a one-page guide the team can update without calling a designer. The best compliment so far is that nobody asks what the logo means.",
          detailId:
            "Ruang kerja itu punya nama, kontrak, dan daftar anggota, tetapi belum ada yang membantu orang saling mengenali. Kami mulai dari papan pengumuman di dekat pintu: apa yang orang tempel di sana, apa yang perlu mereka temukan, dan apa yang mereka abaikan.\n\nHasilnya adalah wordmark sederhana, satu set tanda, dan panduan satu halaman yang bisa diperbarui tim tanpa memanggil desainer. Pujian terbaik sejauh ini: tidak ada yang bertanya apa arti logonya.",
          stack: ["Research", "Identity", "Signage"],
          images: [],
          live: "",
          repo: ""
        },
        {
          title: "Field Notes",
          category: "writing",
          year: "2024",
          summaryEn: "A small publication about how people make things.",
          summaryId: "Publikasi kecil tentang bagaimana orang membuat sesuatu.",
          detailEn:
            "Each issue follows one person through a single decision: a chair that needed to be comfortable, a garden that needed less water, a class that needed fewer slides. The interviews are long, the edits are short.\n\nIt is printed in batches of two hundred and mailed in plain envelopes. The digital version is the same text, set to fit a phone, with no tracking and no pop-ups.",
          detailId:
            "Tiap edisi mengikuti satu orang melalui satu keputusan: kursi yang harus nyaman, taman yang butuh lebih sedikit air, kelas yang butuh lebih sedikit slide. Wawancaranya panjang, editannya pendek.\n\nDicetak dua ratus eksemplar dan dikirim dalam amplop polos. Versi digitalnya teks yang sama, ditata untuk ponsel, tanpa pelacakan dan tanpa pop-up.",
          stack: ["Writing", "Editing", "Print"],
          images: [],
          live: "",
          repo: ""
        },
        {
          title: "Signal Kit",
          category: "product",
          year: "2023",
          summaryEn: "A lightweight toolkit for teams that need a clear starting point.",
          summaryId: "Perangkat ringan untuk tim yang butuh titik mulai yang jelas.",
          detailEn:
            "Most small teams do not need another dashboard. They need a shared place to write down what they are doing, who it is for, and what happens next. Signal Kit is a set of plain HTML pages and a short guide.\n\nIt runs from a folder, works offline, and can be handed over without a training session. The first version was built for a community radio station; the current one is used by a few studios and a student group.",
          detailId:
            "Kebanyakan tim kecil tidak butuh dasbor lain. Mereka butuh tempat bersama untuk menuliskan apa yang sedang dikerjakan, untuk siapa, dan apa berikutnya. Signal Kit adalah satu set halaman HTML sederhana dan panduan singkat.\n\nBerjalan dari folder, bisa dipakai offline, dan bisa diserahkan tanpa sesi pelatihan. Versi pertama dibuat untuk radio komunitas; versi sekarang dipakai beberapa studio dan satu kelompok mahasiswa.",
          stack: ["HTML", "CSS", "Docs"],
          images: [],
          live: "",
          repo: ""
        },
        {
          title: "Open Studio",
          category: "photo",
          year: "2023",
          summaryEn: "A photo series about the rooms where people work.",
          summaryId: "Seri foto tentang ruang tempat orang bekerja.",
          detailEn:
            "I asked a carpenter, a baker, a teacher, and a programmer to let me photograph their workspaces before anyone tidied up. The series is about the things people keep within reach: a mug, a notebook, a worn handle, a cable that has been repaired twice.\n\nTwelve photographs, printed at the same size, with captions written by the people in them. It was shown once in a borrowed room and then packed into a box.",
          detailId:
            "Saya meminta seorang tukang kayu, pembuat roti, guru, dan programmer untuk memotret ruang kerja mereka sebelum dibereskan. Seri ini tentang benda yang disimpan dalam jangkauan: cangkir, buku catatan, gagang yang aus, kabel yang sudah dua kali diperbaiki.\n\nDua belas foto, dicetak dengan ukuran sama, dengan keterangan yang ditulis oleh orang di dalamnya. Pernah dipamerkan sekali di ruangan pinjaman, lalu dimasukkan ke kotak.",
          stack: ["35mm", "Editing", "Print"],
          images: [],
          live: "",
          repo: ""
        },
        {
          title: "Wayfinding Notes",
          category: "code",
          year: "2022",
          summaryEn: "A map of small landmarks, with stories from the people who use them.",
          summaryId: "Peta penanda kecil, dengan cerita dari orang yang memakainya.",
          detailEn:
            "The map started as a list of places I used to find my way: a blue door, a tree that leans over a wall, a shop that opens at four. Each entry has a photo, a short note, and a forty-second recording.\n\nIt is one page with a plain map library and no build step. I wanted it to work on a cheap phone while walking. It does, if you keep the screen out of the sun.",
          detailId:
            "Peta ini dimulai dari daftar tempat yang saya pakai untuk mencari jalan: pintu biru, pohon yang miring di atas tembok, toko yang buka pukul empat. Tiap entri punya foto, catatan singkat, dan rekaman empat puluh detik.\n\nSemuanya satu halaman dengan pustaka peta biasa dan tanpa langkah build. Saya ingin ini jalan di ponsel murah sambil berjalan. Berhasil, asal layarnya tidak terkena matahari.",
          stack: ["JavaScript", "Maps", "Audio"],
          images: [],
          live: "",
          repo: ""
        }
      ],
      timeline: [
        {
          period: "2022 — now",
          titleEn: "Independent practice",
          titleId: "Praktik mandiri",
          org: "Ayla Nurhaliza Studio",
          detailEn: "Research, writing, design, and small builds for people with a clear problem and a short timeline. Two projects at a time.",
          detailId: "Riset, tulisan, desain, dan bangunan kecil untuk orang dengan masalah yang jelas dan tenggat pendek. Dua proyek dalam satu waktu."
        },
        {
          period: "2019 — 2022",
          titleEn: "Lead maker",
          titleId: "Pembuat utama",
          org: "Ruang Reka",
          detailEn: "Led cross-disciplinary projects for cultural and community clients. Built the studio's first proper archive.",
          detailId: "Memimpin proyek lintas bidang untuk klien budaya dan komunitas. Membangun arsip studio yang pertama."
        },
        {
          period: "2017 — 2019",
          titleEn: "Designer and researcher",
          titleId: "Desainer dan peneliti",
          org: "Studio Tandus",
          detailEn: "Research, identities, publications, and exhibition graphics. Learned to love a good proof.",
          detailId: "Riset, identitas, publikasi, dan grafis pameran. Belajar mencintai bukti cetak yang baik."
        },
        {
          period: "2016 — 2017",
          titleEn: "Editorial assistant",
          titleId: "Asisten editorial",
          org: "Majalah Kertas",
          detailEn: "Fact-checking, layout, and the archive. Mostly the archive.",
          detailId: "Pemeriksaan fakta, tata letak, dan arsip. Kebanyakan arsip."
        }
      ]
    };
  }

  /* --------------------------------------------------------------- state -- */

  var STATUS_KEYS = { open: "status.open", limited: "status.limited", closed: "status.closed" };
  var CATEGORY_KEYS = {
    design: "cat.design",
    photo: "cat.photo",
    writing: "cat.writing",
    product: "cat.product",
    code: "cat.code",
    other: "cat.other"
  };
  var LEGACY_CATEGORY = { systems: "code", web: "product", tools: "code", photo: "photo", design: "design", writing: "writing", product: "product", code: "code", other: "other" };

  var state = {
    lang: "en",
    formLang: "en",
    theme: "dark",
    draft: starterProfile(),
    profile: starterProfile(),
    validation: null,
    engine: null,
    engineError: null,
    wasmBytes: null,
    lastFocus: null,
    fromUrl: false,
    publicView: false,
    hashPayload: false,
    publishedUrl: "",
    autosave: "saved",
    renderedOnce: false,
    lightbox: null
  };

  var standalone = Boolean(root.__LYN_STANDALONE__);
  if (standalone) document.documentElement.setAttribute("data-standalone", "");

  function setMode(mode) {
    document.documentElement.setAttribute("data-mode", mode);
    document.body.setAttribute("data-mode", mode);
  }

  function stripStudioUi() {
    [
      "[data-template-open]",
      "[data-open-customizer]",
      "[data-share-open]",
      "[data-share-only]",
      "#template-pop",
      "#customizer",
      ".drawer-backdrop"
    ].forEach(function (selector) {
      Array.prototype.forEach.call(document.querySelectorAll(selector), function (node) {
        if (node.parentNode) node.parentNode.removeChild(node);
      });
    });
  }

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

  function labelOverride(key) {
    var labels = state.profile && state.profile.labels;
    var value = labels && Object.prototype.hasOwnProperty.call(labels, key) ? labels[key] : "";
    return typeof value === "string" && value ? value : "";
  }

  function labelText(key) {
    return labelOverride(key) || t(key);
  }

  function categoryLabel(category) {
    return t(CATEGORY_KEYS[category] || "cat.other");
  }

  function initialsOf(profile) {
    return profile.monogram || profile.initials || UI.initialsOf(profile.name);
  }

  function normalizeProfile(profile) {
    var out = UI.clone(profile || {});
    [
      "name", "roleEn", "roleId", "availability", "availabilityNote", "email", "location",
      "monogram", "avatar", "hero", "headlineEn", "headlineId", "bioEn", "bioId", "template"
    ].forEach(function (key) {
      if (typeof out[key] !== "string") out[key] = "";
    });
    if (!Templates.meta(out.template) || Templates.meta(out.template).id !== out.template) out.template = "glass";
    if (!STATUS_KEYS[out.availability]) out.availability = "open";
    out.avatar = UI.safeImage(out.avatar);
    out.hero = UI.safeImage(out.hero);

    var labels = out.labels && typeof out.labels === "object" ? out.labels : {};
    out.labels = {};
    Object.keys(labels).forEach(function (key) {
      var value = typeof labels[key] === "string" ? labels[key].trim() : "";
      if (value) out.labels[key] = value;
    });

    var sections = out.sections && typeof out.sections === "object" ? out.sections : {};
    out.sections = {
      about: sections.about !== false,
      work: sections.work !== false,
      skills: sections.skills !== false,
      timeline: sections.timeline !== false,
      contact: sections.contact !== false
    };

    out.links = (Array.isArray(out.links) ? out.links : []).map(function (link) {
      return link && typeof link === "object"
        ? { label: String(link.label || ""), url: String(link.url || "") }
        : null;
    }).filter(Boolean);

    out.skills = (Array.isArray(out.skills) ? out.skills : []).map(function (skill) {
      if (!skill || typeof skill !== "object") return null;
      var level = Math.max(1, Math.min(5, Number(skill.level) || 3));
      return { name: String(skill.name || ""), level: level };
    }).filter(function (skill) { return skill && skill.name; });

    out.projects = (Array.isArray(out.projects) ? out.projects : []).map(function (project) {
      if (!project || typeof project !== "object") return null;
      var category = LEGACY_CATEGORY[String(project.category || "").toLowerCase()] || "other";
      return {
        title: String(project.title || ""),
        category: category,
        year: String(project.year || ""),
        summaryEn: String(project.summaryEn || ""),
        summaryId: String(project.summaryId || ""),
        detailEn: String(project.detailEn || ""),
        detailId: String(project.detailId || ""),
        stack: (Array.isArray(project.stack) ? project.stack : []).map(function (item) { return String(item || ""); }).filter(Boolean),
        images: (Array.isArray(project.images) ? project.images : []).map(UI.safeImage).filter(Boolean),
        live: UI.safeHref(project.live),
        repo: UI.safeHref(project.repo)
      };
    }).filter(function (project) { return project && project.title; });

    out.timeline = (Array.isArray(out.timeline) ? out.timeline : []).map(function (entry) {
      if (!entry || typeof entry !== "object") return null;
      return {
        period: String(entry.period || ""),
        titleEn: String(entry.titleEn || ""),
        titleId: String(entry.titleId || ""),
        org: String(entry.org || ""),
        detailEn: String(entry.detailEn || ""),
        detailId: String(entry.detailId || "")
      };
    }).filter(Boolean);

    return out;
  }

  function toWire(profile) {
    var pairs = [];
    function put(key, value) {
      pairs.push([key, value === null || value === undefined ? "" : String(value)]);
    }
    put("name", profile.name);
    put("role_en", profile.roleEn);
    put("role_id", profile.roleId);
    put("availability", profile.availability);
    put("availability_note", profile.availabilityNote);
    put("email", profile.email);
    put("location", profile.location);
    put("monogram", profile.monogram);
    put("template", profile.template);
    put("sections", Object.keys(profile.sections || {}).filter(function (key) { return profile.sections[key]; }).join(",") || "none");
    put("avatar", UI.imageDescriptor(profile.avatar));
    put("hero", UI.imageDescriptor(profile.hero));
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
        (project.stack || []).join(", "), project.live || "", project.repo || "",
        JSON.stringify((project.images || []).map(UI.imageDescriptor))
      ];
    })));
    put("timeline", JSON.stringify((profile.timeline || []).map(function (entry) {
      return [entry.period || "", entry.titleEn || "", entry.titleId || "", entry.org || "", entry.detailEn || "", entry.detailId || ""];
    })));
    return pairs;
  }

  /* -------------------------------------------------------------- theme -- */

  function applyTheme(next, persist, event) {
    var value = next === "light" ? "light" : "dark";
    function change() {
      state.theme = value;
      document.documentElement.setAttribute("data-theme", value);
      var button = document.querySelector("[data-theme-toggle]");
      if (button) {
        button.setAttribute("aria-pressed", value === "light" ? "true" : "false");
        button.setAttribute("aria-label", t("theme.toggle"));
        button.title = t("theme.toggle");
      }
      Array.prototype.forEach.call(document.querySelectorAll('meta[name="theme-color"]'), function (meta) {
        meta.setAttribute("content", value === "light" ? "#F4F1EA" : "#08080A");
      });
      if (persist) UI.writeStored(THEME_KEY, value);
    }
    if (event && !UI.prefersReducedMotion() && document.startViewTransition) {
      var x = event.clientX || window.innerWidth - 60;
      var y = event.clientY || 40;
      var radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      var applied = false;
      var apply = function () {
        if (applied) return;
        applied = true;
        change();
      };
      try {
        var transition = document.startViewTransition(apply);
        transition.ready.then(function () {
          document.documentElement.animate(
            { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
            { duration: 480, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        }).catch(function () { /* older engines */ });
        // A skipped transition must not leave the theme half-applied.
        setTimeout(apply, 80);
      } catch (err) {
        apply();
      }
    } else {
      change();
    }
  }

  function toggleTheme(event) {
    applyTheme(state.theme === "dark" ? "light" : "dark", true, event);
  }

  function applyLanguage(next, persist, syncForm) {
    state.lang = next === "id" ? "id" : "en";
    if (inlineEditor && !inlineEditor.hidden) closeInlineEditor();
    document.documentElement.setAttribute("lang", state.lang);
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (node) {
      var key = node.getAttribute("data-i18n");
      if (key) node.textContent = labelText(key);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (node) {
      var key = node.getAttribute("data-i18n-aria");
      if (key) node.setAttribute("aria-label", labelText(key));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-lang") === state.lang));
    });
    if (syncForm) {
      state.formLang = state.lang;
      UI.writeStored(FORM_LANG_KEY, state.formLang);
    }
    if (persist) UI.writeStored(LANG_KEY, state.lang);
    setEngineStatus(document.body.getAttribute("data-engine") || "loading");
    buildTemplatePop();
    render(state.profile);
    if (root.LynEditor) root.LynEditor.refreshAll();
  }

  function setEngineStatus(kind) {
    var box = document.querySelector("[data-engine-status]");
    var label = document.querySelector("[data-engine-label]");
    var hint = document.querySelector("[data-engine-hint]");
    if (box) box.setAttribute("data-state", kind);
    if (label) {
      if (kind === "ready") label.textContent = t("editor.engineReady");
      else if (kind === "failed") label.textContent = t("editor.engineFailed");
      else label.textContent = t("editor.engineLoading");
    }
    if (hint) hint.hidden = kind !== "failed";
  }

  async function bootEngine() {
    setEngineStatus("loading");
    try {
      if (root.__LYN_WASM_B64__) {
        state.wasmBytes = root.LynCore.fromBase64(root.__LYN_WASM_B64__);
        state.engine = await root.LynCore.load(state.wasmBytes);
      } else {
        var response = await fetch("dist/portfolio_core.wasm");
        if (!response.ok) throw new Error("engine request failed");
        state.wasmBytes = await response.arrayBuffer();
        state.engine = await root.LynCore.load(state.wasmBytes);
      }
      state.engineError = null;
      document.body.setAttribute("data-engine", "ready");
      setEngineStatus("ready");
      await validateNow();
    } catch (err) {
      state.engine = null;
      state.engineError = err;
      document.body.setAttribute("data-engine", "failed");
      setEngineStatus("failed");
      updateValidity();
    }
  }

  var validationSeq = 0;
  async function validateNow() {
    if (!state.engine) {
      updateValidity();
      return;
    }
    var seq = ++validationSeq;
    try {
      var result = await state.engine.validate(toWire(state.draft));
      if (seq !== validationSeq) return;
      state.validation = result;
      state.profile = normalizeProfile(UI.attachImages(result.profile, state.draft));
      state.profile.labels = state.draft.labels || {};
      render(state.profile);
      renderIssues(result);
    } catch (err) {
      if (seq !== validationSeq) return;
      state.validation = null;
      renderIssues({ errors: [{ field: "engine", code: "engine_failed", message: String(err && err.message || err) }], warnings: [] });
      updateValidity();
    }
  }
  var validateSoon = UI.debounce(validateNow, 170);

  /* -------------------------------------------------------------- toast -- */

  var toastTimer = null;
  function toast(message) {
    var node = document.querySelector("[data-toast]");
    if (!node) return;
    node.textContent = message;
    node.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.classList.remove("is-visible"); }, 2800);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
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

  function copyEmail() {
    if (!state.profile.email) return;
    copyText(state.profile.email).then(function () { toast(t("toast.email")); }).catch(function () { toast(t("toast.copyFail")); });
  }

  /* ---------------------------------------------------------- autosave -- */

  function saveDraft() {
    if (standalone || state.publicView) return;
    state.autosave = "saving";
    var ok = UI.writeStored(DRAFT_KEY, JSON.stringify({ v: 1, savedAt: Date.now(), profile: state.draft }));
    state.autosave = ok ? "saved" : "full";
    if (!ok) toast(t("toast.storageFull"));
  }
  var saveSoon = UI.debounce(saveDraft, 550);

  function loadStoredDraft() {
    var raw = UI.readStored(DRAFT_KEY, "");
    if (!raw) return null;
    try {
      var data = JSON.parse(raw);
      return normalizeProfile(data && data.profile ? data.profile : data);
    } catch (err) {
      return null;
    }
  }


  /* --------------------------------------------------------- inline edit -- */

  var inlineEditor = null;
  var inlineEditState = { path: "", kind: "text", origin: null, input: null, label: null, field: null, hint: null, save: null, cancel: null, close: null };
  var STAGE_LABEL_KEYS = [
    ["about.kicker", "about"], ["about.title", "about"], ["about.role", ""],
    ["about.based", ""], ["about.email", ""], ["about.links", "about"],
    ["about.atGlance", "about"],
    ["work.kicker", "work"], ["work.title", "work"], ["work.sub", "work"],
    ["skills.kicker", "skills"], ["skills.title", "skills"], ["skills.timeline", "skills"],
    ["timeline.kicker", "timeline"], ["timeline.title", "timeline"],
    ["contact.kicker", "contact"], ["contact.title", "contact"], ["contact.body", "contact"],
    ["gallery.kicker", "top", true], ["editorial.issue", "top", true], ["swiss.name", ""],
    ["swiss.stack", ""], ["showcase.hint", ""], ["terminal.title", "top", true],
    ["terminal.path", "top"], ["terminal.prompt.whoami", "top"], ["terminal.prompt.about", "top"],
    ["terminal.prompt.work", "top"], ["terminal.prompt.skills", "top"], ["terminal.prompt.history", "top"],
    ["terminal.prompt.contact", "top"]
  ];

  function readPath(source, path) {
    var parts = String(path || "").split(".");
    var cur = source;
    for (var i = 0; i < parts.length; i++) {
      if (cur === null || cur === undefined) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function writePath(source, path, value) {
    var parts = String(path || "").split(".");
    var cur = source;
    for (var i = 0; i < parts.length - 1; i++) {
      var key = parts[i];
      if (cur[key] === null || cur[key] === undefined) cur[key] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      cur = cur[key];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function textParts(value) {
    return String(value || "").split(/\n\n+/).map(function (part) { return part.trim(); }).filter(Boolean);
  }

  function addEditEntry(list, seen, path, matchValue, kind, labelKey, options) {
    var text = String(matchValue === null || matchValue === undefined ? "" : matchValue);
    if (!text) return;
    var scope = options && options.scope ? options.scope : "";
    var index = options && options.index !== undefined ? options.index : "";
    var key = path + "|" + text + "|" + scope + "|" + index;
    if (seen[key]) return;
    seen[key] = true;
    list.push({
      path: path,
      matchValue: text,
      kind: kind || "text",
      labelKey: labelKey || "inline.edit",
      allowSubstring: Boolean(options && options.allowSubstring),
      scope: scope,
      index: options && options.index,
      unique: Boolean(options && options.unique),
      editValue: options && options.editValue,
      section: options && options.section,
      noControl: Boolean(options && options.noControl),
      fallback: options && options.fallback,
      isLabel: Boolean(options && options.isLabel)
    });
  }

  function buildEditEntries(profile) {
    var suffix = state.lang === "id" ? "Id" : "En";
    var entries = [];
    var seen = {};
    var bio = localized(profile, "bio");

    addEditEntry(entries, seen, "name", profile.name, "text", "field.name", { allowSubstring: true });
    addEditEntry(entries, seen, "role" + suffix, localized(profile, "role"), "text", "field.role", { allowSubstring: true });
    addEditEntry(entries, seen, "headline" + suffix, localized(profile, "headline"), "text", "field.headline");
    addEditEntry(entries, seen, "bio" + suffix, bio, "textarea", "field.bio");
    textParts(bio).forEach(function (part) {
      addEditEntry(entries, seen, "bio" + suffix, part, "textarea", "field.bio");
    });
    addEditEntry(entries, seen, "location", profile.location, "text", "field.location", { allowSubstring: true });
    addEditEntry(entries, seen, "email", profile.email, "email", "field.email");

    (profile.links || []).forEach(function (link, i) {
      if (link.label) addEditEntry(entries, seen, "links." + i + ".label", link.label, "text", "field.label");
      else addEditEntry(entries, seen, "links." + i + ".url", link.url, "url", "field.url");
    });

    (profile.skills || []).forEach(function (skill, i) {
      var same = (profile.skills || []).filter(function (item) { return item.name === skill.name; }).length;
      addEditEntry(entries, seen, "skills." + i + ".name", skill.name, "text", "field.skill", {
        scope: "skill", index: i, allowSubstring: true, unique: same === 1
      });
    });

    (profile.projects || []).forEach(function (project, i) {
      var base = "projects." + i;
      var summary = localized(project, "summary");
      var detail = localized(project, "detail");
      addEditEntry(entries, seen, base + ".title", project.title, "text", "field.title", { scope: "project", index: i });
      addEditEntry(entries, seen, base + ".category", categoryLabel(project.category), "category", "field.category", {
        scope: "project", index: i, allowSubstring: true, editValue: project.category
      });
      addEditEntry(entries, seen, base + ".year", project.year, "text", "field.year", { scope: "project", index: i, allowSubstring: true });
      addEditEntry(entries, seen, base + ".summary" + suffix, summary, "textarea", "field.summary", { scope: "project", index: i });
      textParts(summary).forEach(function (part) {
        addEditEntry(entries, seen, base + ".summary" + suffix, part, "textarea", "field.summary", { scope: "project", index: i });
      });
      addEditEntry(entries, seen, base + ".detail" + suffix, detail, "textarea", "field.detail", { scope: "project", index: i });
      textParts(detail).forEach(function (part) {
        addEditEntry(entries, seen, base + ".detail" + suffix, part, "textarea", "field.detail", { scope: "project", index: i });
      });
      (project.stack || []).forEach(function (item, j) {
        addEditEntry(entries, seen, base + ".stack." + j, item, "text", "field.tool", { scope: "project", index: i, allowSubstring: true });
      });
    });

    (profile.timeline || []).forEach(function (entry, i) {
      var base = "timeline." + i;
      var detail = localized(entry, "detail");
      addEditEntry(entries, seen, base + ".period", entry.period, "text", "field.period", { scope: "timeline", index: i, allowSubstring: true });
      addEditEntry(entries, seen, base + ".title" + suffix, localized(entry, "title"), "text", "field.title", { scope: "timeline", index: i });
      addEditEntry(entries, seen, base + ".org", entry.org, "text", "field.org", { scope: "timeline", index: i, allowSubstring: true });
      addEditEntry(entries, seen, base + ".detail" + suffix, detail, "textarea", "field.detail", { scope: "timeline", index: i });
      textParts(detail).forEach(function (part) {
        addEditEntry(entries, seen, base + ".detail" + suffix, part, "textarea", "field.detail", { scope: "timeline", index: i });
      });
    });

    STAGE_LABEL_KEYS.forEach(function (pair) {
      var key = pair[0];
      var fallback = t(key);
      var value = profile.labels && Object.prototype.hasOwnProperty.call(profile.labels, key) ? profile.labels[key] : fallback;
      addEditEntry(entries, seen, "labels." + key, value, "text", "field.label", {
        section: pair[1], noControl: true, fallback: fallback, isLabel: true, allowSubstring: Boolean(pair[2])
      });
    });

    return entries;
  }

  function findContext(node, values) {
    var cur = node.parentElement;
    while (cur) {
      var found = -1;
      for (var i = 0; i < values.length; i++) {
        if (!values[i]) continue;
        if (cur.textContent.indexOf(values[i]) !== -1) {
          if (found === -1) found = i;
          else if (found !== i) { found = -2; break; }
        }
      }
      if (found >= 0) return found;
      if (found === -2) return null;
      cur = cur.parentElement;
    }
    return null;
  }

  function sectionOf(node) {
    var cur = node.parentElement;
    while (cur) {
      if (cur.id && ["top", "about", "work", "skills", "timeline", "contact"].indexOf(cur.id) !== -1) return cur.id;
      cur = cur.parentElement;
    }
    return "";
  }

  function contextFor(node, profile) {
    return {
      project: findContext(node, (profile.projects || []).map(function (project) { return project.title; })),
      timeline: findContext(node, (profile.timeline || []).map(function (entry) { return entry.title || entry.org || entry.period; })),
      skill: findContext(node, (profile.skills || []).map(function (skill) { return skill.name; })),
      section: sectionOf(node),
      control: Boolean(node.parentElement && node.parentElement.closest("a, button"))
    };
  }

  function entryAllowed(entry, context) {
    if (entry.isLabel) {
      if (entry.section && context.section !== entry.section) return false;
      if (entry.noControl && context.control) return false;
      return true;
    }
    if (context.control) {
      var path = entry.path || "";
      var controlContent = path === "email" || path.indexOf("links.") === 0 || (entry.scope === "project" && /\.title$/.test(path));
      if (!controlContent) return false;
    }
    if (entry.scope === "project") return context.project === entry.index;
    if (entry.scope === "timeline") return context.timeline === entry.index;
    if (entry.scope === "skill") {
      if (context.skill !== null) return context.skill === entry.index;
      if (context.project !== null || context.timeline !== null) return false;
      return entry.unique;
    }
    return true;
  }

  function scopeBonus(entry, context) {
    if (entry.scope === "project") {
      if (entry.path.indexOf(".stack.") !== -1) return context.stack && context.project !== null ? 950 : 0;
      return context.project !== null ? 900 : 0;
    }
    if (entry.scope === "timeline") return context.timeline !== null ? 900 : 0;
    if (entry.scope === "skill") return context.skill !== null ? 600 : 500;
    return 0;
  }

  function chooseMatches(text, entries, context) {
    var candidates = [];
    entries.forEach(function (entry) {
      if (!entryAllowed(entry, context)) return;
      var value = entry.matchValue;
      var at = text.indexOf(value);
      if (at === -1) return;
      if (text === value) {
        candidates.push({ start: 0, end: text.length, entry: entry, score: 10000 + value.length + scopeBonus(entry, context) });
      } else if (entry.allowSubstring) {
        while (at !== -1) {
          candidates.push({ start: at, end: at + value.length, entry: entry, score: 100 + value.length + scopeBonus(entry, context) });
          at = text.indexOf(value, at + 1);
        }
      }
    });
    candidates.sort(function (a, b) {
      return (b.score - a.score) || ((b.end - b.start) - (a.end - a.start)) || (a.start - b.start);
    });
    var picked = [];
    candidates.forEach(function (candidate) {
      var overlaps = picked.some(function (other) {
        return candidate.start < other.end && candidate.end > other.start;
      });
      if (!overlaps) picked.push(candidate);
    });
    picked.sort(function (a, b) { return a.start - b.start; });
    return picked;
  }

  function replaceTextNode(node, matches) {
    var raw = node.nodeValue;
    var text = raw.trim();
    var offset = raw.indexOf(text);
    var fragment = document.createDocumentFragment();
    var cursor = 0;
    matches.forEach(function (match) {
      var start = match.start + offset;
      var end = match.end + offset;
      if (start > cursor) fragment.appendChild(document.createTextNode(raw.slice(cursor, start)));
      var span = document.createElement("span");
      span.className = "edit-target";
      span.setAttribute("data-edit-path", match.entry.path);
      span.setAttribute("data-edit-kind", match.entry.kind);
      span.setAttribute("data-edit-label", t(match.entry.labelKey));
      span.setAttribute("title", t("inline.edit") + " · " + t(match.entry.labelKey));
      if (match.entry.editValue !== undefined) span.setAttribute("data-edit-value", String(match.entry.editValue));
      if (match.entry.fallback !== undefined) span.setAttribute("data-edit-fallback", match.entry.fallback);
      span.textContent = raw.slice(start, end);
      fragment.appendChild(span);
      cursor = end;
    });
    if (cursor < raw.length) fragment.appendChild(document.createTextNode(raw.slice(cursor)));
    node.parentNode.replaceChild(fragment, node);
  }

  function annotateEditable(root, profile) {
    if (!root || state.publicView || standalone) return;
    var entries = buildEditEntries(profile);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      var parent = node.parentElement;
      if (!parent || parent.closest("script, style, textarea, input, select, [data-no-edit]")) continue;
      nodes.push(node);
    }
    nodes.forEach(function (textNode) {
      var text = textNode.nodeValue.trim();
      var matches = chooseMatches(text, entries, contextFor(textNode, profile));
      if (matches.length) replaceTextNode(textNode, matches);
    });
  }

  function ensureInlineEditor() {
    if (inlineEditor) return inlineEditor;
    inlineEditState.label = UI.el("span", { class: "inline-editor-label" });
    inlineEditState.field = UI.el("div", { class: "inline-editor-field" });
    inlineEditState.hint = UI.el("p", { class: "inline-editor-hint" });
    inlineEditState.cancel = UI.el("button", { class: "btn btn-quiet", type: "button" }, [t("inline.cancel")]);
    inlineEditState.save = UI.el("button", { class: "btn btn-primary", type: "button" }, [t("inline.save")]);
    inlineEditState.close = UI.el("button", { class: "inline-editor-close", type: "button", "aria-label": t("inline.cancel") }, ["×"]);
    inlineEditor = UI.el("div", {
      class: "inline-editor",
      hidden: true,
      "data-no-edit": "",
      role: "dialog",
      "aria-label": t("inline.edit")
    }, [
      UI.el("div", { class: "inline-editor-head" }, [inlineEditState.label, inlineEditState.close]),
      inlineEditState.field,
      inlineEditState.hint,
      UI.el("div", { class: "inline-editor-actions" }, [inlineEditState.cancel, inlineEditState.save])
    ]);
    document.body.appendChild(inlineEditor);
    inlineEditState.close.addEventListener("click", closeInlineEditor);
    inlineEditState.cancel.addEventListener("click", closeInlineEditor);
    inlineEditState.save.addEventListener("click", commitInlineEditor);
    inlineEditor.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeInlineEditor();
      }
    });
    return inlineEditor;
  }

  function positionInlineEditor(target) {
    if (!inlineEditor || inlineEditor.hidden) return;
    var vv = window.visualViewport;
    var viewportWidth = vv ? vv.width : window.innerWidth;
    if (viewportWidth <= 640) {
      var viewportHeight = vv ? vv.height : window.innerHeight;
      var viewportOffset = vv ? vv.offsetTop : 0;
      inlineEditor.classList.add("is-sheet");
      inlineEditor.style.width = Math.max(280, viewportWidth - 24) + "px";
      inlineEditor.style.right = "auto";
      inlineEditor.style.maxHeight = Math.max(240, viewportHeight - 24) + "px";
      inlineEditor.style.overflowY = "auto";
      inlineEditor.style.bottom = Math.max(12, window.innerHeight - (viewportOffset + viewportHeight) + 12) + "px";
      return;
    }
    inlineEditor.classList.remove("is-sheet");
    inlineEditor.style.width = "";
    inlineEditor.style.right = "";
    inlineEditor.style.maxHeight = "";
    inlineEditor.style.overflowY = "";
    inlineEditor.style.bottom = "";
    var rect = target.getBoundingClientRect();
    var box = inlineEditor.getBoundingClientRect();
    var margin = 12;
    var width = box.width || 340;
    var height = box.height || 180;
    var left = Math.min(Math.max(margin, rect.left), window.innerWidth - width - margin);
    var top = rect.bottom + 8;
    if (top + height > window.innerHeight - margin) top = rect.top - height - 8;
    if (top < margin) top = Math.max(margin, (window.innerHeight - height) / 2);
    inlineEditor.style.left = left + "px";
    inlineEditor.style.top = top + "px";
  }

  function openInlineEditor(target) {
    var path = target.getAttribute("data-edit-path");
    if (!path) return;
    if (inlineEditor && !inlineEditor.hidden && inlineEditState.path && inlineEditState.path !== path) {
      commitInlineEditor();
      var candidates = document.querySelectorAll("[data-edit-path]");
      var nextTarget = null;
      for (var i = 0; i < candidates.length; i++) {
        if (candidates[i].getAttribute("data-edit-path") === path) { nextTarget = candidates[i]; break; }
      }
      if (!nextTarget) return;
      target = nextTarget;
    } else if (inlineEditor && !inlineEditor.hidden && inlineEditState.path === path) {
      if (inlineEditState.input) inlineEditState.input.focus();
      return;
    }
    ensureInlineEditor();
    var kind = target.getAttribute("data-edit-kind") || "text";
    var editorLabel = target.getAttribute("data-edit-label") || t("inline.edit");
    var current = readPath(state.draft, path);
    if ((current === undefined || current === null) && target.hasAttribute("data-edit-fallback")) {
      current = target.getAttribute("data-edit-fallback");
    }
    if (current === undefined || current === null) return;
    inlineEditState.path = path;
    inlineEditState.kind = kind;
    inlineEditState.origin = target;
    inlineEditState.label.textContent = editorLabel;
    inlineEditor.setAttribute("aria-label", t("inline.edit"));
    inlineEditState.save.textContent = t("inline.save");
    inlineEditState.cancel.textContent = t("inline.cancel");
    inlineEditState.close.setAttribute("aria-label", t("inline.cancel"));
    UI.clear(inlineEditState.field);
    var input;
    if (kind === "category") {
      input = document.createElement("select");
      Object.keys(CATEGORY_KEYS).forEach(function (key) {
        var option = document.createElement("option");
        option.value = key;
        option.textContent = categoryLabel(key);
        if (key === String(current)) option.selected = true;
        input.appendChild(option);
      });
      input.addEventListener("change", commitInlineEditor);
    } else if (kind === "textarea") {
      input = document.createElement("textarea");
      input.rows = 5;
      input.value = String(current);
    } else {
      input = document.createElement("input");
      input.type = kind === "email" ? "email" : kind === "url" ? "url" : "text";
      input.value = String(current);
      input.autocomplete = "off";
    }
    input.className = "inline-editor-input";
    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeInlineEditor();
      } else if (event.key === "Enter" && (kind !== "textarea" || event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        event.stopPropagation();
        commitInlineEditor();
      }
    });
    inlineEditState.field.appendChild(input);
    inlineEditState.input = input;
    inlineEditState.hint.textContent = kind === "textarea" ? t("inline.hintMultiline") : t("inline.hint");
    inlineEditor.hidden = false;
    positionInlineEditor(target);
    requestAnimationFrame(function () {
      positionInlineEditor(target);
      input.focus();
      if (kind === "textarea") {
        input.setSelectionRange(0, 0);
        input.scrollTop = 0;
      } else if (kind !== "category") {
        input.select();
      }
    });
  }

  function closeInlineEditor() {
    if (!inlineEditor) return;
    inlineEditor.hidden = true;
    inlineEditor.classList.remove("is-sheet");
    UI.clear(inlineEditState.field);
    inlineEditState.path = "";
    inlineEditState.kind = "text";
    inlineEditState.origin = null;
    inlineEditState.input = null;
  }

  function commitInlineEditor() {
    if (!inlineEditor || inlineEditor.hidden || !inlineEditState.path) return;
    var input = inlineEditState.input;
    if (!input) { closeInlineEditor(); return; }
    var value = input.value;
    value = inlineEditState.kind === "textarea" ? value.replace(/^\s+|\s+$/g, "") : value.trim();
    var current = readPath(state.draft, inlineEditState.path);
    if (String(current === undefined || current === null ? "" : current) === value) {
      closeInlineEditor();
      return;
    }
    if (inlineEditState.path.indexOf("labels.") === 0) {
      var labelKey = inlineEditState.path.slice(7);
      state.draft.labels = state.draft.labels || {};
      if (!value || value === t(labelKey)) delete state.draft.labels[labelKey];
      else state.draft.labels[labelKey] = value;
    } else {
      writePath(state.draft, inlineEditState.path, value);
    }
    var origin = inlineEditState.origin;
    closeInlineEditor();
    refresh();
    if (origin && origin.closest && origin.closest("#project-modal")) closeProject();
  }

  function markBoundEditors() {
    if (state.publicView || standalone) {
      Array.prototype.forEach.call(document.querySelectorAll("[data-edit-path]"), function (node) {
        node.removeAttribute("data-edit-path");
        node.removeAttribute("data-edit-kind");
        node.removeAttribute("data-edit-label");
        node.removeAttribute("data-edit-fallback");
        node.removeAttribute("data-edit-value");
      });
      return;
    }
    var suffix = state.lang === "id" ? "Id" : "En";
    [
      ["name", "name", "field.name"],
      ["role", "role" + suffix, "field.role"],
      ["email", "email", "field.email"]
    ].forEach(function (pair) {
      Array.prototype.forEach.call(document.querySelectorAll("[data-bind='" + pair[0] + "']"), function (node) {
        node.setAttribute("data-edit-path", pair[1]);
        node.setAttribute("data-edit-kind", pair[0] === "email" ? "email" : "text");
        node.setAttribute("data-edit-label", t(pair[2]));
        node.setAttribute("title", t("inline.edit") + " · " + t(pair[2]));
      });
    });
  }

  function bindInlineEditing() {
    document.addEventListener("pointerdown", function (event) {
      if (!inlineEditor || inlineEditor.hidden) return;
      if (inlineEditor.contains(event.target)) return;
      if (event.target && event.target.closest && event.target.closest("[data-edit-path]")) return;
      commitInlineEditor();
    }, true);
    document.addEventListener("click", function (event) {
      if (state.publicView || standalone) return;
      var target = event.target && event.target.closest ? event.target.closest("[data-edit-path]") : null;
      if (!target) return;
      if (target.closest("#customizer, .inline-editor")) return;
      event.preventDefault();
      event.stopPropagation();
      openInlineEditor(target);
    }, true);
    window.addEventListener("resize", function () {
      if (inlineEditor && !inlineEditor.hidden && inlineEditState.origin) positionInlineEditor(inlineEditState.origin);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", function () {
        if (inlineEditor && !inlineEditor.hidden && inlineEditState.origin) positionInlineEditor(inlineEditState.origin);
      });
    }
    window.addEventListener("scroll", function (event) {
      if (event.target !== document && event.target !== window) return;
      if (inlineEditor && !inlineEditor.hidden && inlineEditState.origin) positionInlineEditor(inlineEditState.origin);
    }, true);
  }

  /* ------------------------------------------------------------- render -- */

  function render(profile, options) {
    options = options || {};
    profile = normalizeProfile(profile);
    state.profile = profile;
    state.draft.template = profile.template;

    document.documentElement.setAttribute("data-template", profile.template);
    document.body.setAttribute("data-template", profile.template);

    var role = localized(profile, "role");
    document.title = profile.name + (role ? " — " + role : "");
    var description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", localized(profile, "bio").slice(0, 180) || "A personal portfolio built with Lyn.");
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", document.title);

    Array.prototype.forEach.call(document.querySelectorAll("[data-bind='name']"), function (node) { node.textContent = profile.name; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-bind='role']"), function (node) { node.textContent = role; });
    Array.prototype.forEach.call(document.querySelectorAll("[data-bind='email']"), function (node) { node.textContent = profile.email; });
    markBoundEditors();

    var brandMark = document.querySelector("[data-brand-mark]");
    if (brandMark) {
      if (profile.avatar) {
        brandMark.classList.add("has-avatar");
        brandMark.style.backgroundImage = 'url("' + profile.avatar.replace(/"/g, "%22") + '")';
        brandMark.textContent = "";
      } else {
        brandMark.classList.remove("has-avatar");
        brandMark.style.backgroundImage = "";
        brandMark.textContent = initialsOf(profile);
      }
    }

    var meta = Templates.meta(profile.template);
    Array.prototype.forEach.call(document.querySelectorAll("[data-template-label]"), function (node) {
      node.textContent = meta.num + " · " + Templates.label(meta, state.lang, "name");
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-template-open]"), function (node) {
      node.setAttribute("aria-label", t("nav.templates") + ": " + Templates.label(meta, state.lang, "name"));
    });

    var stage = document.querySelector("#stage");
    var ctx = {
      t: labelText,
      localized: localized,
      categoryLabel: categoryLabel,
      el: UI.el,
      safeHref: UI.safeHref,
      openProject: openProject,
      openLightbox: openLightbox
    };
    var next = Templates.render(profile.template, profile, ctx);
    annotateEditable(next, profile);

    var swap = function () {
      UI.clear(stage);
      stage.appendChild(next);
      if (inlineEditor && !inlineEditor.hidden && inlineEditState.path) {
        var fresh = next.querySelectorAll("[data-edit-path]");
        for (var i = 0; i < fresh.length; i++) {
          if (fresh[i].getAttribute("data-edit-path") === inlineEditState.path) {
            inlineEditState.origin = fresh[i];
            positionInlineEditor(fresh[i]);
            break;
          }
        }
      }
      updateNav(profile);
      markReveals();
      observeReveals();
    };
    if (options.animate && stage && document.startViewTransition && !UI.prefersReducedMotion()) {
      var applied = false;
      var apply = function () {
        if (applied) return;
        applied = true;
        swap();
      };
      try {
        var transition = document.startViewTransition(apply);
        // A skipped transition must still put the new template on screen.
        transition.finished.then(apply, apply);
      } catch (err) {
        apply();
      }
    } else if (stage) {
      swap();
    }

    updateValidity();
    state.renderedOnce = true;
  }

  function updateNav(profile) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-nav-section]"), function (link) {
      var key = link.getAttribute("data-nav-section");
      var exists = document.querySelector("#" + key);
      var visible = !profile.sections || profile.sections[key] !== false;
      var sectionLabel = key === "timeline" ? "timeline.kicker" : key + ".kicker";
      link.hidden = !visible || !exists;
      link.textContent = labelOverride("nav." + key) || labelText(sectionLabel);
    });
    var menu = document.querySelector("[data-nav]");
    if (menu) menu.setAttribute("data-has-links", String(Array.prototype.some.call(menu.children, function (child) { return !child.hidden; })));
  }

  var revealObserver = null;
  function markReveals() {
    Array.prototype.forEach.call(document.querySelectorAll("#stage .tpl > *, #stage .work-card, #stage .bento-tile, #stage .rs-block, #stage .gal-tile, #stage .sp-case, #stage .sh-slide, #stage .term-window"), function (node) {
      if (!node.classList.contains("reveal")) node.classList.add("reveal");
    });
  }

  function observeReveals() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".reveal:not(.is-in)"));
    if (UI.prefersReducedMotion() || !("IntersectionObserver" in window)) {
      nodes.forEach(function (node) { node.classList.add("is-in"); });
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -5% 0px", threshold: 0.05 });
    }
    nodes.forEach(function (node) { revealObserver.observe(node); });
  }

  function coreFieldKey(name) {
    return {
      role_en: "roleEn",
      role_id: "roleId",
      headline_en: "headlineEn",
      headline_id: "headlineId",
      bio_en: "bioEn",
      bio_id: "bioId",
      availability_note: "availabilityNote"
    }[name] || name;
  }

  function renderIssues(result) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-error-for]"), function (node) {
      node.textContent = "";
      var field = node.closest(".field");
      if (field) field.classList.remove("has-error");
    });
    var errors = (result && result.errors) || [];
    var warnings = (result && result.warnings) || [];
    errors.forEach(function (issue) {
      var key = coreFieldKey(issue.field || "");
      Array.prototype.forEach.call(document.querySelectorAll('[data-error-for="' + key + '"]'), function (node) {
        node.textContent = issue.message || issue.code || "";
        var field = node.closest(".field");
        if (field) field.classList.add("has-error");
      });
    });
    var box = document.querySelector("[data-issues]");
    if (box) {
      UI.clear(box);
      box.hidden = !(errors.length || warnings.length);
      errors.forEach(function (issue) {
        box.appendChild(UI.el("p", null, [(issue.field ? issue.field + ": " : "") + (issue.message || issue.code)]));
      });
      warnings.forEach(function (issue) {
        box.appendChild(UI.el("p", { class: "warn" }, [(issue.field ? issue.field + ": " : "") + (issue.message || issue.code)]));
      });
    }
    updateValidity();
  }

  function updateValidity() {
    var ok = Boolean(state.validation && state.validation.ok);
    document.body.setAttribute("data-valid", ok ? "true" : "false");
  }

  function refresh() {
    state.publishedUrl = "";
    state.profile = normalizeProfile(state.draft);
    render(state.profile);
    validateSoon();
    saveSoon();
  }

  /* ------------------------------------------------------------- drawer -- */

  function openDrawer(tab) {
    var drawer = document.querySelector("#customizer");
    var backdrop = document.querySelector(".drawer-backdrop");
    if (!drawer || !backdrop) return;
    state.lastFocus = document.activeElement;
    backdrop.hidden = false;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    if (root.LynEditor) root.LynEditor.showTab(tab || "template");
    var first = drawer.querySelector("input, textarea, select, button");
    if (first) setTimeout(function () { first.focus(); }, 140);
    document.addEventListener("keydown", drawerKeys);
  }

  function closeDrawer() {
    var drawer = document.querySelector("#customizer");
    var backdrop = document.querySelector(".drawer-backdrop");
    if (!drawer || !drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (backdrop) backdrop.hidden = true;
    document.body.classList.remove("is-locked");
    document.removeEventListener("keydown", drawerKeys);
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  function drawerKeys(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDrawer();
    }
  }

  /* ------------------------------------------------------- template pop -- */

  function buildTemplatePop() {
    var pop = document.querySelector("#template-pop");
    if (!pop) return;
    var grid = pop.querySelector("[data-template-grid]");
    if (!grid) return;
    UI.clear(grid);
    Templates.list.forEach(function (entry) {
      var button = UI.el("button", {
        class: "pop-item",
        type: "button",
        "data-pop-template": entry.id
      }, [
        UI.el("span", { class: "pop-num" }, [entry.num]),
        UI.el("span", { class: "pop-name" }, [Templates.label(entry, state.lang, "name")]),
        UI.el("span", { class: "pop-blurb" }, [Templates.label(entry, state.lang, "blurb")])
      ]);
      button.addEventListener("click", function () {
        setTemplate(entry.id);
        toggleTemplatePop(false);
      });
      grid.appendChild(button);
    });
  }

  function toggleTemplatePop(force) {
    var pop = document.querySelector("#template-pop");
    var trigger = document.querySelector("[data-template-open]");
    if (!pop) return;
    var open = typeof force === "boolean" ? force : pop.hidden;
    pop.hidden = !open;
    if (trigger) trigger.setAttribute("aria-expanded", String(open));
    Array.prototype.forEach.call(pop.querySelectorAll("[data-pop-template]"), function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-pop-template") === state.draft.template));
    });
  }

  function setTemplate(id) {
    var entry = Templates.meta(id);
    if (!entry || entry.id !== id) return;
    state.publishedUrl = "";
    state.draft.template = id;
    state.profile.template = id;
    updateUrl();
    render(state.profile, { animate: true });
    validateSoon();
    saveSoon();
    if (root.LynEditor) root.LynEditor.refreshAll();
    var pop = document.querySelector("#template-pop");
    if (pop) toggleTemplatePop(false);
  }

  /* -------------------------------------------------------------- modal -- */

  function fillParagraphs(node, text) {
    UI.clear(node);
    String(text || "").split(/\n\n+/).filter(Boolean).forEach(function (part) {
      node.appendChild(UI.el("p", null, [part]));
    });
  }

  function openProject(project) {
    var modal = document.querySelector("#project-modal");
    if (!modal) return;
    state.lastFocus = document.activeElement;
    var category = categoryLabel(project.category) + (project.year ? " · " + project.year : "");
    var catNode = modal.querySelector("[data-modal-cat]");
    var titleNode = modal.querySelector("[data-modal-title]");
    var summaryNode = modal.querySelector("[data-modal-summary]");
    var detailNode = modal.querySelector("[data-modal-detail]");
    var stackNode = modal.querySelector("[data-modal-stack]");
    var linksNode = modal.querySelector("[data-modal-links]");
    var gallery = modal.querySelector("[data-modal-gallery]");
    var countNode = modal.querySelector("[data-modal-count]");
    if (catNode) catNode.textContent = category;
    if (titleNode) titleNode.textContent = project.title || "";
    if (summaryNode) summaryNode.textContent = localized(project, "summary");
    if (detailNode) fillParagraphs(detailNode, localized(project, "detail"));
    if (stackNode) {
      UI.clear(stackNode);
      (project.stack || []).forEach(function (item) { stackNode.appendChild(UI.el("li", { class: "chip" }, [item])); });
    }
    if (linksNode) {
      UI.clear(linksNode);
      if (UI.safeHref(project.live)) {
        linksNode.appendChild(UI.el("a", { class: "btn btn-primary", href: UI.safeHref(project.live), target: "_blank", rel: "noopener noreferrer" }, [labelText("work.live")]));
      }
      if (UI.safeHref(project.repo)) {
        linksNode.appendChild(UI.el("a", { class: "btn btn-quiet", href: UI.safeHref(project.repo), target: "_blank", rel: "noopener noreferrer" }, [labelText("work.repo")]));
      }
    }
    var images = (project.images || []).map(UI.safeImage).filter(Boolean);
    if (countNode) countNode.textContent = images.length ? images.length + " " + labelText("work.photos") : "";
    if (gallery) {
      UI.clear(gallery);
      if (images.length) {
        images.forEach(function (src, index) {
          var button = UI.el("button", { class: "modal-shot", type: "button", "aria-label": project.title + " " + (index + 1) }, [
            UI.el("img", { src: src, alt: project.title, loading: "lazy", decoding: "async" })
          ]);
          button.addEventListener("click", function () { openLightbox(images, index, project.title); });
          gallery.appendChild(button);
        });
      } else {
        gallery.appendChild(UI.el("div", { class: "modal-shot modal-shot-empty", "aria-hidden": "true" }, [
          UI.el("span", null, [UI.initialsOf(project.title)])
        ]));
      }
    }
    Array.prototype.forEach.call(modal.querySelectorAll("[data-i18n]"), function (node) {
      node.textContent = labelText(node.getAttribute("data-i18n"));
    });
    annotateEditable(modal, state.profile);
    modal.hidden = false;
    document.body.classList.add("is-locked");
    var panel = modal.querySelector(".modal-panel");
    if (panel) panel.focus();
    document.addEventListener("keydown", modalKeys);
  }

  function closeProject() {
    var modal = document.querySelector("#project-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("is-locked");
    document.removeEventListener("keydown", modalKeys);
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }

  function modalKeys(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (state.lightbox) closeLightbox();
      else closeProject();
      return;
    }
    if (event.key === "Tab") trapFocus(document.querySelector("#project-modal .modal-panel"), event);
  }

  function trapFocus(container, event) {
    if (!container) return;
    var focusable = Array.prototype.slice.call(container.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"));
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

  /* ------------------------------------------------------------ lightbox -- */

  function openLightbox(images, index, title) {
    var box = document.querySelector("#lightbox");
    if (!box || !images || !images.length) return;
    if (!state.lightbox) state.lastFocus = document.activeElement;
    state.lightbox = { images: images.map(UI.safeImage).filter(Boolean), index: index || 0, title: title || "" };
    if (!state.lightbox.images.length) return;
    box.hidden = false;
    document.body.classList.add("is-locked");
    updateLightbox();
    var close = box.querySelector("[data-lb-close]");
    if (close) close.focus();
    document.addEventListener("keydown", lightboxKeys);
  }

  function updateLightbox() {
    var data = state.lightbox;
    var box = document.querySelector("#lightbox");
    if (!data || !box) return;
    var image = box.querySelector("[data-lb-img]");
    var caption = box.querySelector("[data-lb-caption]");
    var counter = box.querySelector("[data-lb-counter]");
    var thumbs = box.querySelector("[data-lb-thumbs]");
    var prev = box.querySelector("[data-lb-prev]");
    var next = box.querySelector("[data-lb-next]");
    if (image) {
      image.setAttribute("src", data.images[data.index]);
      image.setAttribute("alt", data.title);
    }
    if (caption) caption.textContent = data.title;
    if (counter) counter.textContent = (data.index + 1) + " / " + data.images.length;
    if (prev) prev.disabled = data.images.length < 2;
    if (next) next.disabled = data.images.length < 2;
    if (thumbs) {
      UI.clear(thumbs);
      if (data.images.length > 1) {
        data.images.forEach(function (src, index) {
          var button = UI.el("button", {
            class: "lb-thumb" + (index === data.index ? " is-active" : ""),
            type: "button",
            "aria-label": (index + 1) + " / " + data.images.length
          }, [UI.el("img", { src: src, alt: "", loading: "lazy" })]);
          button.addEventListener("click", function () {
            state.lightbox.index = index;
            updateLightbox();
          });
          thumbs.appendChild(button);
        });
      }
    }
  }

  function stepLightbox(delta) {
    var data = state.lightbox;
    if (!data) return;
    data.index = (data.index + delta + data.images.length) % data.images.length;
    updateLightbox();
  }

  function closeLightbox() {
    var box = document.querySelector("#lightbox");
    if (!box || box.hidden) return;
    box.hidden = true;
    state.lightbox = null;
    if (!document.querySelector("#project-modal:not([hidden])")) {
      document.body.classList.remove("is-locked");
      if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
    }
    document.removeEventListener("keydown", lightboxKeys);
  }

  function lightboxKeys(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepLightbox(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepLightbox(1);
    }
  }


  /* ------------------------------------------------------------- urls -- */

  function updateUrl() {
    if (state.publicView) return;
    var template = state.draft.template;
    var next = location.pathname + (template && template !== "glass" ? "?t=" + encodeURIComponent(template) : "");
    try { history.replaceState(null, "", next); } catch (err) { /* file:// */ }
  }

  function cleanLink() {
    var template = state.draft.template;
    return Share.baseUrl() + (template && template !== "glass" ? "?t=" + encodeURIComponent(template) : "");
  }

  function config() {
    var stored = UI.readStored(CONFIG_KEY, "");
    var value = Share.DEFAULT_CONFIG;
    if (stored) {
      try {
        value = Object.assign({}, Share.DEFAULT_CONFIG, JSON.parse(stored));
      } catch (err) { /* keep defaults */ }
    }
    return Object.assign({}, value);
  }

  function setConfig(next) {
    UI.writeStored(CONFIG_KEY, JSON.stringify(Object.assign({}, Share.DEFAULT_CONFIG, next || {})));
  }

  /* --------------------------------------------------------- controller -- */

  function loadProfile(profile, announce) {
    state.publishedUrl = "";
    state.draft = normalizeProfile(profile);
    state.profile = normalizeProfile(state.draft);
    updateUrl();
    render(state.profile, { animate: true });
    if (root.LynEditor) root.LynEditor.refreshAll();
    validateNow();
    saveSoon();
    if (announce) toast(announce);
  }

  function reset() {
    var template = state.draft.template;
    state.draft = starterProfile();
    state.draft.template = template;
    loadProfile(state.draft, t("toast.reset"));
  }

  function exportHTML() {
    if (!state.wasmBytes && !root.__LYN_WASM_B64__) {
      toast(t("toast.engine"));
      return;
    }
    Share.buildStandalone(state.profile, {
      wasmBytes: state.wasmBytes,
      theme: state.theme,
      lang: state.lang
    }).then(function (html) {
      Share.downloadText(UI.slug(state.profile.name) + "-portfolio.html", html, "text/html;charset=utf-8");
      toast(t("toast.download"));
    }).catch(function (err) {
      toast(err && err.message ? err.message : t("toast.downloadFail"));
    });
  }

  function exportJSON() {
    var data = {
      v: 1,
      app: "lyn-portfolio",
      exportedAt: new Date().toISOString(),
      profile: state.profile
    };
    Share.downloadText(UI.slug(state.profile.name) + "-portfolio.json", JSON.stringify(data, null, 2), "application/json");
    toast(t("toast.download"));
  }

  function importJSON(file) {
    Share.readFile(file).then(function (text) {
      var profile = Share.normalizeImport(text);
      loadProfile(profile, t("toast.imported"));
    }).catch(function () {
      toast(t("toast.importFail"));
    });
  }

  function publish(provider) {
    var settings = config();
    settings.provider = provider || settings.provider;
    return Share.publish(state.profile, settings).then(function (result) {
      if (result && result.url) state.publishedUrl = result.url;
      return result;
    });
  }

  function hashLink() {
    return Share.hashLink(state.profile);
  }

  function publicLink() {
    if (state.publishedUrl) return Promise.resolve(state.publishedUrl);
    return Share.hashLink(state.profile);
  }

  function editLink() {
    return publicLink().then(function (url) {
      return url ? Share.withEdit(url) : "";
    });
  }

  function withEdit(url) {
    return Share.withEdit(url);
  }

  var api = {
    t: t,
    localized: localized,
    draft: function () { return state.draft; },
    profile: function () { return state.profile; },
    template: function () { return state.draft.template; },
    setTemplate: setTemplate,
    language: function () { return state.lang; },
    setLanguage: function (lang) { applyLanguage(lang, true, true); },
    formLang: function () { return state.formLang; },
    setFormLang: function (lang) {
      state.formLang = lang === "id" ? "id" : "en";
      UI.writeStored(FORM_LANG_KEY, state.formLang);
    },
    theme: function () { return state.theme; },
    setTheme: function (theme) { applyTheme(theme, true); },
    sections: function () { return state.draft.sections; },
    setSection: function (key, on) {
      state.draft.sections[key] = Boolean(on);
      refresh();
    },
    refresh: refresh,
    toast: toast,
    publish: publish,
    config: config,
    setConfig: setConfig,
    copy: copyText,
    cleanLink: cleanLink,
    hashLink: hashLink,
    publicLink: publicLink,
    editLink: editLink,
    withEdit: withEdit,
    isPublic: function () { return state.publicView; },
    autosaveStatus: function () { return state.autosave; },
    validation: function () { return state.validation; },
    engineReady: function () { return Boolean(state.engine); },
    exportHTML: exportHTML,
    exportJSON: exportJSON,
    importJSON: importJSON,
    reset: reset,
    standalone: standalone
  };

  /* -------------------------------------------------------------- bind -- */

  function bindEvents() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-theme-toggle]"), function (button) {
      button.addEventListener("click", toggleTheme);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (button) {
      button.addEventListener("click", function () {
        applyLanguage(button.getAttribute("data-lang"), true, true);
      });
    });
    var templateTrigger = document.querySelector("[data-template-open]");
    if (templateTrigger) {
      templateTrigger.addEventListener("click", function (event) {
        event.stopPropagation();
        toggleTemplatePop();
      });
    }
    document.addEventListener("click", function (event) {
      var pop = document.querySelector("#template-pop");
      if (!pop || pop.hidden) return;
      if (pop.contains(event.target) || event.target.closest("[data-template-open]")) return;
      toggleTemplatePop(false);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-close-pop]"), function (button) {
      button.addEventListener("click", function () { toggleTemplatePop(false); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-open-customizer]"), function (button) {
      button.addEventListener("click", function () { openDrawer("template"); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-share-open]"), function (button) {
      button.addEventListener("click", function () { openDrawer("share"); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-close-drawer]"), function (button) {
      button.addEventListener("click", closeDrawer);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-close-modal]"), function (button) {
      button.addEventListener("click", closeProject);
    });
    var lbClose = document.querySelector("[data-lb-close]");
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    var lbPrev = document.querySelector("[data-lb-prev]");
    if (lbPrev) lbPrev.addEventListener("click", function () { stepLightbox(-1); });
    var lbNext = document.querySelector("[data-lb-next]");
    if (lbNext) lbNext.addEventListener("click", function () { stepLightbox(1); });

    document.addEventListener("click", function (event) {
      var button = event.target.closest("[data-copy-email]");
      if (button) {
        event.preventDefault();
        copyEmail();
      }
    });

    var menu = document.querySelector("[data-nav-menu]");
    var nav = document.querySelector("[data-nav]");
    if (menu && nav) {
      menu.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        menu.setAttribute("aria-expanded", String(open));
      });
      nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
          nav.classList.remove("is-open");
          menu.setAttribute("aria-expanded", "false");
        }
      });
    }

    document.addEventListener("click", function (event) {
      if (!state.publicView || !state.hashPayload) return;
      var link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var href = link.getAttribute("href");
      if (!href || href === "#") return;
      event.preventDefault();
      var id = href.slice(1);
      var target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      else if (id === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.addEventListener("pointermove", function (event) {
      var target = event.target && event.target.closest ? event.target.closest(".glassy") : null;
      if (!target) return;
      if (target.__specularFrame) return;
      target.__specularFrame = requestAnimationFrame(function () {
        target.__specularFrame = 0;
        var box = target.getBoundingClientRect();
        target.style.setProperty("--mx", (event.clientX - box.left).toFixed(0) + "px");
        target.style.setProperty("--my", (event.clientY - box.top).toFixed(0) + "px");
      });
    }, { passive: true });

    var lightbox = document.querySelector("#lightbox");
    if (lightbox) {
      var startX = null;
      lightbox.addEventListener("pointerdown", function (event) { startX = event.clientX; });
      lightbox.addEventListener("pointerup", function (event) {
        if (startX === null) return;
        var delta = event.clientX - startX;
        startX = null;
        if (Math.abs(delta) > 48) stepLightbox(delta < 0 ? 1 : -1);
      });
    }

    window.addEventListener("hashchange", function () {
      if (standalone || location.hash.indexOf("p=") < 0) return;
      Share.decodeHash().then(function (incoming) {
        state.fromUrl = true;
        loadProfile(incoming);
      }).catch(function () {
        toast(t("toast.badLink"));
      });
    });

    window.addEventListener("beforeunload", function () {
      saveDraft();
    });

    bindInlineEditing();
  }

  function showLoading() {
    var stage = document.querySelector("#stage");
    if (!stage) return;
    UI.clear(stage);
    stage.appendChild(UI.el("div", { class: "loading" }, [
      UI.el("p", null, [t("toast.opening")])
    ]));
  }

  /* --------------------------------------------------------------- init -- */

  async function init() {
    var storedTheme = root.__LYN_THEME__ || UI.readStored(THEME_KEY, "");
    if (storedTheme !== "light" && storedTheme !== "dark") {
      storedTheme = root.matchMedia && root.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    applyTheme(storedTheme, false);

    var storedLang = root.__LYN_LANG__ || UI.readStored(LANG_KEY, "");
    if (storedLang !== "id" && storedLang !== "en") {
      storedLang = (navigator.language || "en").toLowerCase().indexOf("id") === 0 ? "id" : "en";
    }
    state.lang = storedLang;
    var storedForm = UI.readStored(FORM_LANG_KEY, "");
    state.formLang = storedForm === "id" || storedForm === "en" ? storedForm : state.lang;

    var initial = null;
    var params = new URLSearchParams(location.search);
    var sharedId = params.get("id");
    var editParam = params.get("edit") === "1" || /(?:^|[&#])edit=1(?:&|$)/.test(location.hash);
    var hashPayload = /(?:^|[#&])p=/.test(location.hash);
    state.hashPayload = hashPayload;
    state.publicView = standalone || ((Boolean(sharedId) || hashPayload) && !editParam);
    setMode(state.publicView ? "public" : "studio");
    if (state.publicView) stripStudioUi();
    if (editParam && !state.publicView) {
      if (sharedId) state.publishedUrl = Share.shortLink(sharedId);
      else if (hashPayload) state.publishedUrl = Share.baseUrl() + location.hash.replace(/([&#])edit=1(?:&.*)?$/, "");
    }

    if (root.__LYN_SEED__) {
      initial = root.__LYN_SEED__;
    } else if (sharedId) {
      showLoading();
      try {
        initial = await Share.resolveShared(sharedId);
        state.fromUrl = true;
      } catch (err) {
        toast(t("toast.openFail"));
      }
    } else if (location.hash.indexOf("p=") >= 0) {
      try {
        initial = await Share.decodeHash();
        state.fromUrl = true;
      } catch (err) {
        toast(t("toast.badLink"));
      }
    }
    if (!initial) initial = loadStoredDraft();
    if (!initial) initial = starterProfile();

    state.draft = normalizeProfile(initial);
    var requested = params.get("t");
    if (requested && Templates.meta(requested).id === requested) state.draft.template = requested;
    state.profile = normalizeProfile(state.draft);

    applyLanguage(state.lang, false, false);
    buildTemplatePop();
    bindEvents();
    if (!state.publicView && root.LynEditor) root.LynEditor.mount(api);
    render(state.profile);
    updateUrl();
    await bootEngine();

    if (state.fromUrl && state.validation) {
      var errors = state.validation.errors || [];
      var required = errors.some(function (issue) { return issue.code === "required"; });
      if (required) {
        reset();
        toast(t("toast.badLink"));
      } else if (errors.length) {
        toast(t("toast.cleaned"));
      }
    }
    saveDraft();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof globalThis !== "undefined" ? globalThis : this);


