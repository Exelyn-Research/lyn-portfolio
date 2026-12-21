/*
 * templates.js — ten structural layouts for the same profile.
 *
 * Each renderer returns a fresh subtree for #stage. The shared pieces below
 * keep the ten layouts honest: same data, same accessibility, different bones.
 */
(function (root) {
  "use strict";

  var UI = root.LynUI;
  var el = UI.el;
  var clear = UI.clear;

  var LIST = [
    {
      id: "glass", num: "01",
      name: { en: "Liquid Glass Studio", id: "Studio Kaca Cair" },
      blurb: { en: "Translucent panels, soft light, a portrait that floats.", id: "Panel tembus cahaya, cahaya lembut, potret yang melayang." }
    },
    {
      id: "bento", num: "02",
      name: { en: "Bento Grid", id: "Kisi Bento" },
      blurb: { en: "Asymmetric cards for a portrait, a bio, and featured pieces.", id: "Kartu asimetris untuk potret, bio, dan karya pilihan." }
    },
    {
      id: "gallery", num: "03",
      name: { en: "Visual Gallery", id: "Galeri Visual" },
      blurb: { en: "A full-bleed wall of images, built for visual work.", id: "Dinding gambar penuh, dibuat untuk karya visual." }
    },
    {
      id: "editorial", num: "04",
      name: { en: "Editorial Magazine", id: "Majalah Editorial" },
      blurb: { en: "Serif headlines, reading columns, a numbered index.", id: "Judul serif, kolom baca, indeks bernomor." }
    },
    {
      id: "split", num: "05",
      name: { en: "Split Sticky Sidebar", id: "Bilah Samping Tetap" },
      blurb: { en: "A profile card that stays put while case studies scroll.", id: "Kartu profil yang tetap di tempat saat studi kasus bergulir." }
    },
    {
      id: "swiss", num: "06",
      name: { en: "Swiss Grid", id: "Kisi Swiss" },
      blurb: { en: "Hairline rules, metadata tables, no decoration to hide behind.", id: "Garis tipis, tabel metadata, tanpa hiasan." }
    },
    {
      id: "monolith", num: "07",
      name: { en: "Minimalist Monolith", id: "Monolit Minimalis" },
      blurb: { en: "One centered column, large type, and a lot of air.", id: "Satu kolom di tengah, huruf besar, dan banyak ruang." }
    },
    {
      id: "showcase", num: "08",
      name: { en: "Interactive Showcase", id: "Etalase Interaktif" },
      blurb: { en: "A horizontal carousel with full-screen photo lightboxes.", id: "Korsel horizontal dengan lightbox foto layar penuh." }
    },
    {
      id: "resume", num: "09",
      name: { en: "Executive Resume", id: "Resume Eksekutif" },
      blurb: { en: "A structured sheet for experience and selected work.", id: "Lembar terstruktur untuk pengalaman dan karya pilihan." }
    },
    {
      id: "terminal", num: "10",
      name: { en: "Obsidian Terminal", id: "Terminal Obsidian" },
      blurb: { en: "A monospace readout with telemetry accents.", id: "Tampilan monospace dengan aksen telemetri." }
    }
  ];

  function meta(id) {
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) return LIST[i];
    }
    return LIST[0];
  }

  function label(entry, lang, key) {
    return entry[key][lang === "id" ? "id" : "en"];
  }

  function on(profile, key) {
    return !profile.sections || profile.sections[key] !== false;
  }

  function placeholder(ctx, text, className) {
    var node = el("div", { class: "ph " + (className || ""), "aria-hidden": "true" });
    node.style.setProperty("--seed", String(UI.seedOf(text || "Lyn")));
    node.appendChild(el("span", { class: "ph-mark" }, [UI.initialsOf(text || "Lyn")]));
    return node;
  }

  function media(ctx, src, alt, className, seedText) {
    var safe = UI.safeImage(src);
    if (safe) {
      return el("img", { class: className || "", src: safe, alt: alt || "", loading: "lazy", decoding: "async" });
    }
    return placeholder(ctx, seedText || alt, className);
  }

  function projectImages(project) {
    return (project.images || []).map(UI.safeImage).filter(Boolean);
  }

  function mediaButton(ctx, project, className, eager) {
    var images = projectImages(project);
    var first = images[0] || "";
    var button = el("button", {
      class: "media-btn " + (className || ""),
      type: "button",
      "aria-label": project.title + " — " + ctx.t("work.photos")
    });
    var img = media(ctx, first, project.title, "media-img", project.title);
    if (eager && img.tagName === "IMG") {
      img.setAttribute("loading", "eager");
      img.setAttribute("fetchpriority", "high");
    }
    button.appendChild(img);
    if (images.length > 1) {
      button.appendChild(el("span", { class: "media-count" }, [String(images.length)]));
    }
    button.addEventListener("click", function () {
      if (images.length) ctx.openLightbox(images, 0, project.title);
      else ctx.openProject(project);
    });
    return button;
  }

  function stackChips(ctx, project) {
    if (!project.stack || !project.stack.length) return null;
    return el("ul", { class: "chip-row" }, project.stack.map(function (item) {
      return el("li", { class: "chip" }, [item]);
    }));
  }

  function projectLinks(ctx, project) {
    var box = el("span", { class: "work-links" });
    if (UI.safeHref(project.live)) {
      box.appendChild(el("a", { href: UI.safeHref(project.live), target: "_blank", rel: "noopener noreferrer" }, [ctx.t("work.live")]));
    }
    if (UI.safeHref(project.repo)) {
      box.appendChild(el("a", { href: UI.safeHref(project.repo), target: "_blank", rel: "noopener noreferrer" }, [ctx.t("work.repo")]));
    }
    return box;
  }

  function workCard(ctx, project, options) {
    options = options || {};
    var card = el("article", { class: "work-card " + (options.className || "") });
    if (options.media !== false) card.appendChild(mediaButton(ctx, project, options.mediaClass || "work-media"));
    var body = el("div", { class: "work-body" });
    body.appendChild(el("p", { class: "work-kicker" }, [
      ctx.categoryLabel(project.category),
      project.year ? " · " + project.year : ""
    ]));
    body.appendChild(el("h3", { class: "work-title" }, [
      el("button", { class: "title-btn", type: "button", onclick: function () { ctx.openProject(project); } }, [project.title || "Untitled"])
    ]));
    var summary = ctx.localized(project, "summary");
    if (summary) body.appendChild(el("p", { class: "work-summary" }, [summary]));
    var chips = stackChips(ctx, project);
    if (chips) body.appendChild(chips);
    body.appendChild(el("div", { class: "work-foot" }, [
      el("button", { class: "work-open", type: "button", onclick: function () { ctx.openProject(project); } }, [
        ctx.t("work.open"),
        el("span", { class: "arrow", "aria-hidden": "true" }, ["→"])
      ]),
      projectLinks(ctx, project)
    ]));
    card.appendChild(body);
    return card;
  }

  function sectionHead(ctx, kickerKey, titleKey, extra) {
    return el("header", { class: "section-head" }, [
      el("p", { class: "kicker" }, [ctx.t(kickerKey)]),
      el("h2", null, [ctx.t(titleKey)]),
      extra || null
    ]);
  }

  function statusPill(ctx, profile) {
    return el("p", { class: "status-pill", "data-status": profile.availability }, [
      el("span", { class: "status-dot", "aria-hidden": "true" }),
      el("span", null, [ctx.statusLabel(profile)]),
      profile.availabilityNote ? el("span", { class: "status-note" }, [profile.availabilityNote]) : null
    ]);
  }

  function emailButton(ctx, profile, className) {
    if (!profile.email) return null;
    return el("button", {
      class: "copy-email " + (className || ""),
      type: "button",
      "data-copy-email": "",
      title: ctx.t("hero.copy")
    }, [
      el("span", null, [profile.email]),
      el("span", { class: "copy-hint" }, [ctx.t("hero.copy")])
    ]);
  }

  function linksList(ctx, profile, className) {
    var list = el("ul", { class: "links-row " + (className || "") });
    (profile.links || []).forEach(function (link) {
      var href = UI.safeHref(link.url);
      if (!href) return;
      list.appendChild(el("li", null, [
        el("a", { href: href, target: "_blank", rel: "noopener noreferrer" }, [link.label || href])
      ]));
    });
    return list;
  }

  function facts(ctx, profile) {
    var dl = el("dl", { class: "facts" });
    function fact(key, value, link) {
      var dd;
      if (link) {
        dd = el("dd", null, [el("a", { href: link }, [value || "—"])]);
      } else {
        dd = el("dd", null, [value || "—"]);
      }
      dl.appendChild(el("div", { class: "fact" }, [el("dt", null, [ctx.t(key)]), dd]));
    }
    fact("about.role", ctx.localized(profile, "role"));
    fact("about.based", profile.location);
    fact("about.status", ctx.statusLabel(profile));
    fact("about.email", profile.email, profile.email ? "mailto:" + profile.email : null);
    return dl;
  }

  function skillBars(ctx, profile) {
    var list = el("ul", { class: "skill-bars" });
    (profile.skills || []).forEach(function (skill) {
      var level = Math.max(1, Math.min(5, Number(skill.level) || 3));
      var bar = el("span", { class: "bar", "aria-label": level + " / 5" });
      for (var i = 1; i <= 5; i++) bar.appendChild(el("i", { class: i <= level ? "on" : "" }));
      list.appendChild(el("li", null, [
        el("span", { class: "skill-name" }, [skill.name]),
        bar
      ]));
    });
    return list;
  }

  function skillPills(ctx, profile) {
    var list = el("ul", { class: "skill-pills" });
    (profile.skills || []).forEach(function (skill) {
      var level = Math.max(1, Math.min(5, Number(skill.level) || 3));
      var dots = el("span", { class: "dots", "aria-label": level + " / 5" });
      for (var i = 1; i <= 5; i++) dots.appendChild(el("i", { class: i <= level ? "on" : "" }));
      list.appendChild(el("li", null, [el("span", null, [skill.name]), dots]));
    });
    return list;
  }

  function skillTable(ctx, profile) {
    var table = el("table", { class: "skill-table" });
    table.appendChild(el("thead", null, [el("tr", null, [
      el("th", { scope: "col" }, [ctx.t("field.skill")]),
      el("th", { scope: "col" }, [ctx.t("field.level")])
    ])]));
    var body = el("tbody");
    (profile.skills || []).forEach(function (skill) {
      var level = Math.max(1, Math.min(5, Number(skill.level) || 3));
      body.appendChild(el("tr", null, [
        el("td", null, [skill.name]),
        el("td", { class: "level-cell" }, [String(level).padStart(2, "0") + " / 05"])
      ]));
    });
    table.appendChild(body);
    return table;
  }

  function timelineCards(ctx, profile) {
    var list = el("ol", { class: "timeline" });
    (profile.timeline || []).forEach(function (entry) {
      var item = el("li", null, [
        el("span", { class: "timeline-period" }, [entry.period || ""]),
        el("p", { class: "timeline-role" }, [ctx.localized(entry, "title")]),
        entry.org ? el("p", { class: "timeline-org" }, [entry.org]) : null
      ]);
      var detail = ctx.localized(entry, "detail");
      if (detail) item.appendChild(el("p", { class: "timeline-detail" }, [detail]));
      list.appendChild(item);
    });
    return list;
  }

  function timelineRows(ctx, profile) {
    var table = el("table", { class: "timeline-table" });
    var body = el("tbody");
    (profile.timeline || []).forEach(function (entry) {
      body.appendChild(el("tr", null, [
        el("td", { class: "period" }, [entry.period || ""]),
        el("td", null, [
          el("strong", null, [ctx.localized(entry, "title")]),
          entry.org ? el("span", { class: "org" }, [" — " + entry.org]) : null,
          ctx.localized(entry, "detail") ? el("span", { class: "detail" }, [ctx.localized(entry, "detail")]) : null
        ])
      ]));
    });
    table.appendChild(body);
    return table;
  }

  function contactCard(ctx, profile, className) {
    return el("section", { class: "contact-card " + (className || ""), id: "contact" }, [
      el("p", { class: "kicker" }, [ctx.t("contact.kicker")]),
      el("h2", null, [ctx.t("contact.title")]),
      el("p", { class: "contact-body" }, [ctx.t("contact.body")]),
      el("div", { class: "contact-actions" }, [
        profile.email ? el("a", { class: "btn btn-primary", href: "mailto:" + profile.email }, [profile.email]) : null,
        profile.email ? el("button", { class: "btn btn-quiet", type: "button", "data-copy-email": "" }, [ctx.t("hero.copy")]) : null
      ]),
      linksList(ctx, profile, "contact-links")
    ]);
  }

  function bioParagraphs(ctx, profile) {
    var text = ctx.localized(profile, "bio");
    if (!text) return [];
    return text.split(/\n\n+/).filter(Boolean).map(function (part) {
      return el("p", null, [part]);
    });
  }

  function pageWrap(id, children) {
    return el("div", { class: "tpl tpl-" + id }, children.filter(Boolean));
  }

  /* ------------------------------------------------------- 01 · glass -- */

  function renderGlass(ctx, profile) {
    var children = [];

    children.push(el("section", { class: "g-hero", id: "top" }, [
      el("div", { class: "g-hero-copy" }, [
        statusPill(ctx, profile),
        el("h1", { class: "g-title" }, [ctx.localized(profile, "headline") || ctx.localized(profile, "role")]),
        el("p", { class: "g-bio" }, [ctx.localized(profile, "bio")]),
        el("div", { class: "g-actions" }, [
          on(profile, "work") ? el("a", { class: "btn btn-primary", href: "#work" }, [ctx.t("hero.viewWork")]) : null,
          emailButton(ctx, profile, "btn btn-quiet")
        ]),
        linksList(ctx, profile, "g-links")
      ]),
      el("figure", { class: "g-frame glassy" }, [
        el("div", { class: "g-frame-media" }, [
          media(ctx, profile.hero || profile.avatar, profile.name, "g-frame-img", profile.name)
        ]),
        el("figcaption", null, [
          el("span", { class: "g-frame-name" }, [profile.name]),
          el("span", { class: "g-frame-place" }, [profile.location || ctx.localized(profile, "role")])
        ])
      ]),
      el("div", { class: "g-chip glassy" }, [
        el("span", { class: "g-chip-label" }, [ctx.t("hero.now")]),
        el("span", null, [profile.availabilityNote || ctx.statusLabel(profile)])
      ])
    ]));

    if (on(profile, "about")) {
      children.push(el("section", { class: "g-section", id: "about" }, [
        sectionHead(ctx, "about.kicker", "about.title"),
        el("div", { class: "g-about-grid" }, [
          el("article", { class: "glassy g-card" }, bioParagraphs(ctx, profile).concat([facts(ctx, profile)])),
          el("aside", { class: "glassy g-card g-side" }, [
            el("h3", null, [ctx.t("about.links")]),
            linksList(ctx, profile, "g-side-links"),
            el("h3", null, [ctx.t("about.status")]),
            el("p", { class: "g-side-note" }, [ctx.statusLabel(profile) + (profile.availabilityNote ? " · " + profile.availabilityNote : "")])
          ])
        ])
      ]));
    }

    if (on(profile, "work")) {
      children.push(el("section", { class: "g-section", id: "work" }, [
        sectionHead(ctx, "work.kicker", "work.title", el("p", { class: "section-sub" }, [ctx.t("work.sub")])),
        el("div", { class: "g-work-grid" }, (profile.projects || []).map(function (project) {
          return workCard(ctx, project, { className: "glassy" });
        }))
      ]));
    }

    if (on(profile, "skills")) {
      children.push(el("section", { class: "g-section", id: "skills" }, [
        sectionHead(ctx, "skills.kicker", "skills.title"),
        el("div", { class: "g-two" }, [
          el("article", { class: "glassy g-card" }, [
            el("h3", null, [ctx.t("skills.title")]),
            skillBars(ctx, profile)
          ]),
          el("article", { class: "glassy g-card" }, [
            el("h3", null, [ctx.t("skills.timeline")]),
            timelineCards(ctx, profile)
          ])
        ])
      ]));
    }

    if (on(profile, "timeline") && !on(profile, "skills")) {
      children.push(el("section", { class: "g-section", id: "timeline" }, [
        sectionHead(ctx, "timeline.kicker", "timeline.title"),
        el("article", { class: "glassy g-card" }, [timelineCards(ctx, profile)])
      ]));
    }

    if (on(profile, "contact")) children.push(contactCard(ctx, profile, "glassy"));
    return pageWrap("glass", children);
  }

  /* ------------------------------------------------------- 02 · bento -- */

  function renderBento(ctx, profile) {
    var projects = (profile.projects || []).slice(0, 3);
    var tiles = [];

    tiles.push(el("article", { class: "bento-tile b-intro" }, [
      statusPill(ctx, profile),
      el("h1", null, [ctx.localized(profile, "headline") || profile.name]),
      el("p", { class: "b-lead" }, [ctx.localized(profile, "bio")])
    ]));

    tiles.push(el("article", { class: "bento-tile b-portrait" }, [
      media(ctx, profile.hero || profile.avatar, profile.name, "b-portrait-img", profile.name)
    ]));

    tiles.push(el("article", { class: "bento-tile b-meta" }, [
      el("p", { class: "b-kicker" }, [ctx.localized(profile, "role")]),
      el("h2", null, [profile.name]),
      el("p", { class: "b-place" }, [profile.location || "—"]),
      el("p", { class: "b-avail" }, [ctx.statusLabel(profile) + (profile.availabilityNote ? " · " + profile.availabilityNote : "")])
    ]));

    tiles.push(el("article", { class: "bento-tile b-stat" }, [
      el("span", { class: "b-stat-num" }, [String((profile.projects || []).length).padStart(2, "0")]),
      el("span", { class: "b-stat-label" }, [ctx.t("work.title")]),
      el("span", { class: "b-stat-num" }, [String((profile.skills || []).length).padStart(2, "0")]),
      el("span", { class: "b-stat-label" }, [ctx.t("skills.kicker")])
    ]));

    if (on(profile, "about")) {
      tiles.push(el("article", { class: "bento-tile b-about", id: "about" }, [
        el("p", { class: "b-kicker" }, [ctx.t("about.kicker")]),
        el("div", { class: "b-about-copy" }, bioParagraphs(ctx, profile)),
        facts(ctx, profile)
      ]));
    }

    if (on(profile, "work")) {
      projects.forEach(function (project, index) {
        tiles.push(el("article", { class: "bento-tile b-work b-work-" + (index + 1), id: index === 0 ? "work" : null }, [
          mediaButton(ctx, project, "b-work-media"),
          el("p", { class: "b-kicker" }, [ctx.categoryLabel(project.category) + (project.year ? " · " + project.year : "")]),
          el("h3", null, [el("button", { class: "title-btn", type: "button", onclick: function () { ctx.openProject(project); } }, [project.title])]),
          el("p", { class: "b-work-summary" }, [ctx.localized(project, "summary")])
        ]));
      });
      if (projects.length) {
        tiles.push(el("article", { class: "bento-tile b-more" }, [
          el("button", { class: "b-more-btn", type: "button", onclick: function () { ctx.openProject(projects[0]); } }, [
            el("span", null, [ctx.t("work.open")]),
            el("span", { class: "arrow", "aria-hidden": "true" }, ["→"])
          ])
        ]));
      }
    }

    if (on(profile, "skills")) {
      tiles.push(el("article", { class: "bento-tile b-skills", id: "skills" }, [
        el("p", { class: "b-kicker" }, [ctx.t("skills.kicker")]),
        skillPills(ctx, profile)
      ]));
    }

    if (on(profile, "timeline")) {
      tiles.push(el("article", { class: "bento-tile b-timeline", id: "timeline" }, [
        el("p", { class: "b-kicker" }, [ctx.t("timeline.kicker")]),
        timelineCards(ctx, profile)
      ]));
    }

    if (on(profile, "contact")) {
      tiles.push(el("article", { class: "bento-tile b-contact", id: "contact" }, [
        el("p", { class: "b-kicker" }, [ctx.t("contact.kicker")]),
        el("h2", null, [ctx.t("contact.title")]),
        profile.email ? el("a", { class: "b-mail", href: "mailto:" + profile.email }, [profile.email]) : null,
        linksList(ctx, profile, "b-links")
      ]));
    }

    return pageWrap("bento", [el("section", { class: "bento", id: "top" }, tiles)]);
  }



  /* ----------------------------------------------------- 03 · gallery -- */

  function renderGallery(ctx, profile) {
    var children = [];
    var projects = profile.projects || [];
    var year = new Date().getFullYear();

    children.push(el("header", { class: "gal-head", id: "top" }, [
      el("p", { class: "gal-kicker" }, [ctx.t("gallery.kicker") + " · " + year]),
      el("h1", null, [profile.name]),
      el("p", { class: "gal-role" }, [ctx.localized(profile, "role")]),
      el("p", { class: "gal-line" }, [ctx.localized(profile, "headline")]),
      el("div", { class: "gal-meta" }, [
        el("span", null, [profile.location || "—"]),
        el("span", null, [ctx.statusLabel(profile)]),
        profile.email ? el("a", { href: "mailto:" + profile.email }, [profile.email]) : null
      ])
    ]));

    if (on(profile, "work")) {
      var wall = el("section", { class: "gal-wall", id: "work" });
      projects.forEach(function (project) {
        var images = projectImages(project);
        if (images.length) {
          images.forEach(function (src, index) {
            var tile = el("button", {
              class: "gal-tile",
              type: "button",
              "aria-label": project.title + " — " + (index + 1) + " / " + images.length
            }, [
              el("img", { src: src, alt: project.title, loading: "lazy", decoding: "async" }),
              el("span", { class: "gal-cap" }, [
                el("strong", null, [project.title]),
                el("span", null, [ctx.categoryLabel(project.category) + (project.year ? " · " + project.year : "")])
              ])
            ]);
            tile.addEventListener("click", function () { ctx.openLightbox(images, index, project.title); });
            wall.appendChild(tile);
          });
        } else {
          var empty = el("button", {
            class: "gal-tile gal-tile-empty",
            type: "button",
            "aria-label": project.title
          }, [
            placeholder(ctx, project.title, "gal-ph"),
            el("span", { class: "gal-cap" }, [
              el("strong", null, [project.title]),
              el("span", null, [ctx.categoryLabel(project.category) + (project.year ? " · " + project.year : "")])
            ])
          ]);
          empty.addEventListener("click", function () { ctx.openProject(project); });
          wall.appendChild(empty);
        }
      });
      children.push(wall);
    }

    if (on(profile, "about")) {
      children.push(el("section", { class: "gal-about", id: "about" }, [
        el("div", { class: "gal-about-copy" }, [el("p", { class: "kicker" }, [ctx.t("about.kicker")])].concat(bioParagraphs(ctx, profile))),
        el("aside", null, [facts(ctx, profile)])
      ]));
    }

    if (on(profile, "skills")) {
      children.push(el("section", { class: "gal-band", id: "skills" }, [
        el("p", { class: "kicker" }, [ctx.t("skills.kicker")]),
        skillPills(ctx, profile)
      ]));
    }

    if (on(profile, "timeline")) {
      children.push(el("section", { class: "gal-band", id: "timeline" }, [
        el("p", { class: "kicker" }, [ctx.t("timeline.kicker")]),
        timelineRows(ctx, profile)
      ]));
    }

    if (on(profile, "contact")) {
      children.push(el("section", { class: "gal-contact", id: "contact" }, [
        el("p", { class: "kicker" }, [ctx.t("contact.kicker")]),
        el("h2", null, [ctx.t("contact.title")]),
        profile.email ? el("a", { class: "gal-mail", href: "mailto:" + profile.email }, [profile.email]) : null,
        linksList(ctx, profile, "gal-links")
      ]));
    }

    return pageWrap("gallery", children);
  }

  /* --------------------------------------------------- 04 · editorial -- */

  function renderEditorial(ctx, profile) {
    var children = [];
    var year = new Date().getFullYear();

    children.push(el("header", { class: "ed-masthead", id: "top" }, [
      el("div", { class: "ed-rule" }),
      el("p", { class: "ed-issue" }, [
        ctx.t("editorial.issue") + " · " + (profile.location || "—") + " · " + year
      ]),
      el("h1", { class: "ed-name" }, [profile.name]),
      el("p", { class: "ed-role" }, [ctx.localized(profile, "role")]),
      el("div", { class: "ed-meta-row" }, [
        el("span", null, [ctx.statusLabel(profile)]),
        profile.availabilityNote ? el("span", null, [profile.availabilityNote]) : null,
        profile.email ? el("a", { href: "mailto:" + profile.email }, [profile.email]) : null
      ]),
      el("div", { class: "ed-rule" })
    ]));

    if (on(profile, "about")) {
      children.push(el("section", { class: "ed-body", id: "about" }, [
        el("aside", { class: "ed-rail" }, [
          el("h3", null, [ctx.t("about.atGlance")]),
          facts(ctx, profile),
          el("h3", null, [ctx.t("about.links")]),
          linksList(ctx, profile, "ed-links")
        ]),
        el("div", { class: "ed-article" }, [
          el("p", { class: "ed-lead" }, [ctx.localized(profile, "headline")]),
          el("div", { class: "ed-drop" }, bioParagraphs(ctx, profile))
        ])
      ]));
    }

    if (on(profile, "work")) {
      var index = el("ol", { class: "ed-index" });
      (profile.projects || []).forEach(function (project, i) {
        index.appendChild(el("li", null, [
          el("span", { class: "ed-num" }, [String(i + 1).padStart(2, "0")]),
          el("div", { class: "ed-entry" }, [
            el("p", { class: "ed-entry-meta" }, [ctx.categoryLabel(project.category) + (project.year ? " · " + project.year : "")]),
            el("h3", null, [el("button", { class: "title-btn", type: "button", onclick: function () { ctx.openProject(project); } }, [project.title])]),
            el("p", null, [ctx.localized(project, "summary")]),
            projectLinks(ctx, project)
          ]),
          el("div", { class: "ed-entry-media" }, [mediaButton(ctx, project, "ed-media")])
        ]));
      });
      children.push(el("section", { class: "ed-index-wrap", id: "work" }, [
        el("div", { class: "ed-rule" }),
        el("h2", { class: "ed-section-title" }, [ctx.t("work.title")]),
        index
      ]));
    }

    if (on(profile, "skills")) {
      children.push(el("section", { class: "ed-body", id: "skills" }, [
        el("div", { class: "ed-article" }, [
          el("h2", { class: "ed-section-title" }, [ctx.t("skills.title")]),
          el("ul", { class: "ed-skills" }, (profile.skills || []).map(function (skill) {
            var level = Math.max(1, Math.min(5, Number(skill.level) || 3));
            return el("li", null, [
              el("span", null, [skill.name]),
              el("span", { class: "ed-dots", "aria-label": level + " / 5" }, ["●".repeat(level) + "○".repeat(5 - level)])
            ]);
          }))
        ]),
        el("aside", { class: "ed-rail" }, [
          el("h3", null, [ctx.t("skills.timeline")]),
          timelineCards(ctx, profile)
        ])
      ]));
    }

    if (on(profile, "timeline") && !on(profile, "skills")) {
      children.push(el("section", { class: "ed-body", id: "timeline" }, [
        el("div", { class: "ed-article" }, [
          el("h2", { class: "ed-section-title" }, [ctx.t("timeline.title")]),
          timelineCards(ctx, profile)
        ])
      ]));
    }

    if (on(profile, "contact")) {
      children.push(el("section", { class: "ed-colophon", id: "contact" }, [
        el("div", { class: "ed-rule" }),
        el("p", { class: "kicker" }, [ctx.t("contact.kicker")]),
        el("h2", null, [ctx.t("contact.title")]),
        profile.email ? el("a", { class: "ed-mail", href: "mailto:" + profile.email }, [profile.email]) : null,
        linksList(ctx, profile, "ed-links")
      ]));
    }

    return pageWrap("editorial", children);
  }

  /* ------------------------------------------------------- 05 · split -- */

  function renderSplit(ctx, profile) {
    var nav = el("nav", { class: "sp-nav", "aria-label": ctx.t("nav.sections") });
    [["about", "nav.about"], ["work", "nav.work"], ["skills", "nav.skills"], ["timeline", "nav.timeline"], ["contact", "nav.contact"]].forEach(function (pair) {
      if (!on(profile, pair[0])) return;
      if (pair[0] === "timeline" && on(profile, "skills")) return;
      nav.appendChild(el("a", { href: "#" + pair[0] }, [ctx.t(pair[1])]));
    });

    var side = el("aside", { class: "sp-side", id: "top" }, [
      el("div", { class: "sp-portrait" }, [
        media(ctx, profile.avatar || profile.hero, profile.name, "sp-portrait-img", profile.name)
      ]),
      el("h1", null, [profile.name]),
      el("p", { class: "sp-role" }, [ctx.localized(profile, "role")]),
      el("p", { class: "sp-line" }, [ctx.localized(profile, "headline")]),
      statusPill(ctx, profile),
      nav,
      el("div", { class: "sp-contact" }, [
        profile.email ? el("a", { class: "sp-mail", href: "mailto:" + profile.email }, [profile.email]) : null,
        linksList(ctx, profile, "sp-links")
      ])
    ]);

    var main = el("main", { class: "sp-main" });

    if (on(profile, "about")) {
      main.appendChild(el("section", { class: "sp-section", id: "about" }, [
        el("p", { class: "kicker" }, [ctx.t("about.kicker")])
      ].concat(bioParagraphs(ctx, profile)).concat([facts(ctx, profile)])));
    }

    if (on(profile, "work")) {
      var work = el("section", { class: "sp-section", id: "work" }, [
        el("p", { class: "kicker" }, [ctx.t("work.kicker")]),
        el("h2", null, [ctx.t("work.title")])
      ]);
      (profile.projects || []).forEach(function (project, i) {
        var images = projectImages(project);
        var gallery = el("div", { class: "sp-gallery" + (images.length > 1 ? " is-multi" : "") });
        if (images.length) {
          images.forEach(function (src, index) {
            var btn = el("button", { class: "sp-shot", type: "button", "aria-label": project.title + " " + (index + 1) }, [
              el("img", { src: src, alt: project.title, loading: "lazy", decoding: "async" })
            ]);
            btn.addEventListener("click", function () { ctx.openLightbox(images, index, project.title); });
            gallery.appendChild(btn);
          });
        } else {
          gallery.appendChild(placeholder(ctx, project.title, "sp-shot sp-shot-ph"));
        }
        work.appendChild(el("article", { class: "sp-case" }, [
          el("header", { class: "sp-case-head" }, [
            el("span", { class: "sp-case-num" }, [String(i + 1).padStart(2, "0")]),
            el("div", null, [
              el("p", { class: "sp-case-meta" }, [ctx.categoryLabel(project.category) + (project.year ? " · " + project.year : "")]),
              el("h3", null, [el("button", { class: "title-btn", type: "button", onclick: function () { ctx.openProject(project); } }, [project.title])])
            ])
          ]),
          gallery,
          el("p", { class: "sp-case-summary" }, [ctx.localized(project, "summary")]),
          ctx.localized(project, "detail") ? el("p", { class: "sp-case-detail" }, [ctx.localized(project, "detail")]) : null,
          stackChips(ctx, project),
          projectLinks(ctx, project)
        ]));
      });
      main.appendChild(work);
    }

    if (on(profile, "skills")) {
      main.appendChild(el("section", { class: "sp-section sp-two", id: "skills" }, [
        el("div", null, [
          el("p", { class: "kicker" }, [ctx.t("skills.kicker")]),
          skillBars(ctx, profile)
        ]),
        el("div", null, [
          el("p", { class: "kicker" }, [ctx.t("skills.timeline")]),
          timelineCards(ctx, profile)
        ])
      ]));
    }

    if (on(profile, "timeline") && !on(profile, "skills")) {
      main.appendChild(el("section", { class: "sp-section", id: "timeline" }, [
        el("p", { class: "kicker" }, [ctx.t("timeline.kicker")]),
        timelineCards(ctx, profile)
      ]));
    }

    if (on(profile, "contact")) {
      main.appendChild(contactCard(ctx, profile, "sp-contact-card"));
    }

    return pageWrap("split", [el("div", { class: "sp-shell" }, [side, main])]);
  }

  /* ------------------------------------------------------- 06 · swiss -- */

  function renderSwiss(ctx, profile) {
    var children = [];

    children.push(el("header", { class: "sw-head", id: "top" }, [
      el("div", { class: "sw-cell sw-name" }, [
        el("span", { class: "sw-label-sm" }, [ctx.t("swiss.name")]),
        el("h1", null, [profile.name])
      ]),
      el("div", { class: "sw-cell" }, [
        el("span", { class: "sw-label-sm" }, [ctx.t("about.role")]),
        el("p", null, [ctx.localized(profile, "role") || "—"])
      ]),
      el("div", { class: "sw-cell" }, [
        el("span", { class: "sw-label-sm" }, [ctx.t("about.based")]),
        el("p", null, [profile.location || "—"])
      ]),
      el("div", { class: "sw-cell" }, [
        el("span", { class: "sw-label-sm" }, [ctx.t("about.status")]),
        el("p", null, [ctx.statusLabel(profile) + (profile.availabilityNote ? " · " + profile.availabilityNote : "")])
      ])
    ]));

    if (on(profile, "about")) {
      children.push(el("section", { class: "sw-section", id: "about" }, [
        el("p", { class: "sw-label" }, ["01 / " + ctx.t("about.kicker")]),
        el("div", { class: "sw-copy" }, bioParagraphs(ctx, profile).concat([el("p", { class: "sw-headline" }, [ctx.localized(profile, "headline")])]))
      ]));
    }

    if (on(profile, "work")) {
      var table = el("table", { class: "sw-table" });
      table.appendChild(el("thead", null, [el("tr", null, [
        el("th", { scope: "col" }, ["No."]),
        el("th", { scope: "col" }, [ctx.t("field.year")]),
        el("th", { scope: "col" }, [ctx.t("field.title")]),
        el("th", { scope: "col" }, [ctx.t("field.category")]),
        el("th", { scope: "col" }, [ctx.t("swiss.stack")])
      ])]));
      var body = el("tbody");
      (profile.projects || []).forEach(function (project, i) {
        body.appendChild(el("tr", null, [
          el("td", { class: "num" }, [String(i + 1).padStart(2, "0")]),
          el("td", { class: "num" }, [project.year || "—"]),
          el("td", null, [el("button", { class: "sw-link", type: "button", onclick: function () { ctx.openProject(project); } }, [project.title])]),
          el("td", null, [ctx.categoryLabel(project.category)]),
          el("td", { class: "sw-stack" }, [(project.stack || []).join(", ") || "—"])
        ]));
      });
      table.appendChild(body);
      children.push(el("section", { class: "sw-section", id: "work" }, [
        el("p", { class: "sw-label" }, ["02 / " + ctx.t("work.kicker")]),
        table
      ]));
    }

    if (on(profile, "skills")) {
      children.push(el("section", { class: "sw-section sw-two", id: "skills" }, [
        el("div", null, [
          el("p", { class: "sw-label" }, ["03 / " + ctx.t("skills.kicker")]),
          skillTable(ctx, profile)
        ]),
        el("div", null, [
          el("p", { class: "sw-label" }, ["04 / " + ctx.t("skills.timeline")]),
          timelineRows(ctx, profile)
        ])
      ]));
    }

    if (on(profile, "timeline") && !on(profile, "skills")) {
      children.push(el("section", { class: "sw-section", id: "timeline" }, [
        el("p", { class: "sw-label" }, ["03 / " + ctx.t("timeline.kicker")]),
        timelineRows(ctx, profile)
      ]));
    }

    if (on(profile, "contact")) {
      children.push(el("section", { class: "sw-section", id: "contact" }, [
        el("p", { class: "sw-label" }, ["05 / " + ctx.t("contact.kicker")]),
        el("div", { class: "sw-contact" }, [
          profile.email ? el("a", { class: "sw-mail", href: "mailto:" + profile.email }, [profile.email]) : null,
          linksList(ctx, profile, "sw-links"),
          el("p", { class: "sw-fine" }, [ctx.t("contact.body")])
        ])
      ]));
    }

    return pageWrap("swiss", children);
  }


  /* ---------------------------------------------------- 07 · monolith -- */

  function renderMonolith(ctx, profile) {
    var children = [];

    children.push(el("header", { class: "mo-head", id: "top" }, [
      el("p", { class: "mo-kicker" }, [ctx.localized(profile, "role")]),
      el("h1", { class: "mo-name" }, [profile.name]),
      el("p", { class: "mo-headline" }, [ctx.localized(profile, "headline")]),
      el("p", { class: "mo-meta" }, [
        (profile.location || "—") + " · " + ctx.statusLabel(profile) +
        (profile.availabilityNote ? " · " + profile.availabilityNote : "")
      ])
    ]));

    if (on(profile, "about")) {
      children.push(el("section", { class: "mo-section", id: "about" }, bioParagraphs(ctx, profile).concat([
        facts(ctx, profile)
      ])));
    }

    if (on(profile, "work")) {
      var list = el("ul", { class: "mo-work" });
      (profile.projects || []).forEach(function (project) {
        list.appendChild(el("li", null, [
          el("button", { class: "mo-work-btn", type: "button", onclick: function () { ctx.openProject(project); } }, [
            el("span", { class: "mo-year" }, [project.year || "—"]),
            el("span", { class: "mo-title" }, [project.title]),
            el("span", { class: "mo-cat" }, [ctx.categoryLabel(project.category)])
          ])
        ]));
      });
      children.push(el("section", { class: "mo-section", id: "work" }, [
        el("h2", { class: "mo-h2" }, [ctx.t("work.title")]),
        list
      ]));
    }

    if (on(profile, "skills")) {
      children.push(el("section", { class: "mo-section", id: "skills" }, [
        el("h2", { class: "mo-h2" }, [ctx.t("skills.title")]),
        el("p", { class: "mo-inline" }, [(profile.skills || []).map(function (skill) { return skill.name; }).join(" · ")])
      ]));
    }

    if (on(profile, "timeline")) {
      children.push(el("section", { class: "mo-section", id: "timeline" }, [
        el("h2", { class: "mo-h2" }, [ctx.t("timeline.title")]),
        timelineRows(ctx, profile)
      ]));
    }

    if (on(profile, "contact")) {
      children.push(el("section", { class: "mo-section mo-contact", id: "contact" }, [
        el("h2", { class: "mo-h2" }, [ctx.t("contact.kicker")]),
        profile.email ? el("a", { class: "mo-mail", href: "mailto:" + profile.email }, [profile.email]) : null,
        linksList(ctx, profile, "mo-links")
      ]));
    }

    return pageWrap("monolith", children);
  }

  /* ---------------------------------------------------- 08 · showcase -- */

  function renderShowcase(ctx, profile) {
    var children = [];

    children.push(el("header", { class: "sh-head", id: "top" }, [
      el("div", null, [
        el("p", { class: "sh-kicker" }, [ctx.localized(profile, "role")]),
        el("h1", null, [profile.name]),
        el("p", { class: "sh-line" }, [ctx.localized(profile, "headline")])
      ]),
      el("div", { class: "sh-status" }, [
        el("span", null, [ctx.statusLabel(profile)]),
        el("span", null, [profile.location || "—"]),
        profile.availabilityNote ? el("span", null, [profile.availabilityNote]) : null
      ])
    ]));

    if (on(profile, "work")) {
      var rail = el("div", { class: "sh-carousel", role: "list" });
      (profile.projects || []).forEach(function (project, index) {
        rail.appendChild(el("article", { class: "sh-slide", role: "listitem" }, [
          mediaButton(ctx, project, "sh-slide-media", index === 0),
          el("div", { class: "sh-slide-body" }, [
            el("p", { class: "sh-slide-meta" }, [String(index + 1).padStart(2, "0") + " · " + ctx.categoryLabel(project.category) + (project.year ? " · " + project.year : "")]),
            el("h2", null, [el("button", { class: "title-btn", type: "button", onclick: function () { ctx.openProject(project); } }, [project.title])]),
            el("p", null, [ctx.localized(project, "summary")]),
            stackChips(ctx, project),
            projectLinks(ctx, project)
          ])
        ]));
      });
      var controls = el("div", { class: "sh-controls" }, [
        el("button", {
          class: "sh-arrow", type: "button", "aria-label": ctx.t("showcase.prev"),
          onclick: function () { rail.scrollBy({ left: -Math.max(320, rail.clientWidth * 0.8), behavior: UI.prefersReducedMotion() ? "auto" : "smooth" }); }
        }, ["←"]),
        el("span", { class: "sh-hint" }, [ctx.t("showcase.hint")]),
        el("button", {
          class: "sh-arrow", type: "button", "aria-label": ctx.t("showcase.next"),
          onclick: function () { rail.scrollBy({ left: Math.max(320, rail.clientWidth * 0.8), behavior: UI.prefersReducedMotion() ? "auto" : "smooth" }); }
        }, ["→"])
      ]);
      children.push(el("section", { class: "sh-work", id: "work" }, [rail, controls]));
    }

    if (on(profile, "about")) {
      children.push(el("section", { class: "sh-about", id: "about" }, [
        el("div", { class: "sh-about-copy" }, [el("p", { class: "kicker" }, [ctx.t("about.kicker")])].concat(bioParagraphs(ctx, profile))),
        el("aside", null, [facts(ctx, profile)])
      ]));
    }

    if (on(profile, "skills")) {
      children.push(el("section", { class: "sh-band", id: "skills" }, [
        el("p", { class: "kicker" }, [ctx.t("skills.kicker")]),
        skillPills(ctx, profile)
      ]));
    }

    if (on(profile, "timeline")) {
      children.push(el("section", { class: "sh-band", id: "timeline" }, [
        el("p", { class: "kicker" }, [ctx.t("timeline.kicker")]),
        timelineCards(ctx, profile)
      ]));
    }

    if (on(profile, "contact")) {
      children.push(el("section", { class: "sh-contact", id: "contact" }, [
        el("p", { class: "kicker" }, [ctx.t("contact.kicker")]),
        el("h2", null, [ctx.t("contact.title")]),
        profile.email ? el("a", { class: "sh-mail", href: "mailto:" + profile.email }, [profile.email]) : null,
        linksList(ctx, profile, "sh-links")
      ]));
    }

    return pageWrap("showcase", children);
  }



  /* ------------------------------------------------------ 09 · resume -- */

  function renderResume(ctx, profile) {
    var side = el("aside", { class: "rs-side", id: "top" }, [
      el("h1", null, [profile.name]),
      el("p", { class: "rs-role" }, [ctx.localized(profile, "role")]),
      el("div", { class: "rs-contact" }, [
        profile.email ? el("a", { href: "mailto:" + profile.email }, [profile.email]) : null,
        profile.location ? el("span", null, [profile.location]) : null,
        el("span", null, [ctx.statusLabel(profile) + (profile.availabilityNote ? " · " + profile.availabilityNote : "")])
      ]),
      linksList(ctx, profile, "rs-links")
    ]);

    if (on(profile, "skills")) {
      side.appendChild(el("section", { class: "rs-block", id: "skills" }, [
        el("h2", null, [ctx.t("skills.title")]),
        el("ul", { class: "rs-skills" }, (profile.skills || []).map(function (skill) {
          var level = Math.max(1, Math.min(5, Number(skill.level) || 3));
          return el("li", null, [
            el("span", null, [skill.name]),
            el("span", { class: "rs-level", "aria-label": level + " / 5" }, [String(level)])
          ]);
        }))
      ]));
    }

    var main = el("main", { class: "rs-main" });

    if (on(profile, "about")) {
      main.appendChild(el("section", { class: "rs-block", id: "about" }, [
        el("h2", null, [ctx.t("about.kicker")]),
        el("div", { class: "rs-summary" }, bioParagraphs(ctx, profile)),
        el("p", { class: "rs-headline" }, [ctx.localized(profile, "headline")])
      ]));
    }

    if (on(profile, "timeline")) {
      var timeline = el("ol", { class: "rs-timeline" });
      (profile.timeline || []).forEach(function (entry) {
        timeline.appendChild(el("li", null, [
          el("span", { class: "rs-period" }, [entry.period || ""]),
          el("div", null, [
            el("h3", null, [ctx.localized(entry, "title")]),
            entry.org ? el("p", { class: "rs-org" }, [entry.org]) : null,
            ctx.localized(entry, "detail") ? el("p", { class: "rs-detail" }, [ctx.localized(entry, "detail")]) : null
          ])
        ]));
      });
      main.appendChild(el("section", { class: "rs-block", id: "timeline" }, [
        el("h2", null, [ctx.t("timeline.title")]),
        timeline
      ]));
    }

    if (on(profile, "work")) {
      var works = el("div", { class: "rs-works" });
      (profile.projects || []).forEach(function (project) {
        works.appendChild(el("article", { class: "rs-work" }, [
          mediaButton(ctx, project, "rs-work-media"),
          el("div", null, [
            el("p", { class: "rs-work-meta" }, [ctx.categoryLabel(project.category) + (project.year ? " · " + project.year : "")]),
            el("h3", null, [el("button", { class: "title-btn", type: "button", onclick: function () { ctx.openProject(project); } }, [project.title])]),
            el("p", null, [ctx.localized(project, "summary")]),
            stackChips(ctx, project)
          ])
        ]));
      });
      main.appendChild(el("section", { class: "rs-block", id: "work" }, [
        el("h2", null, [ctx.t("work.title")]),
        works
      ]));
    }

    if (on(profile, "contact")) {
      main.appendChild(el("section", { class: "rs-block rs-contact-block", id: "contact" }, [
        el("h2", null, [ctx.t("contact.kicker")]),
        el("p", null, [ctx.t("contact.body")]),
        profile.email ? el("a", { class: "rs-mail", href: "mailto:" + profile.email }, [profile.email]) : null,
        linksList(ctx, profile, "rs-links")
      ]));
    }

    return pageWrap("resume", [el("div", { class: "rs-sheet" }, [side, main])]);
  }

  /* ---------------------------------------------------- 10 · terminal -- */

  function renderTerminal(ctx, profile) {
    var body = el("div", { class: "term-body" });
    function prompt(command) {
      return el("p", { class: "term-line" }, [
        el("span", { class: "term-prompt" }, ["$"]),
        el("span", { class: "term-cmd" }, [" " + command])
      ]);
    }

    body.appendChild(prompt("whoami"));
    body.appendChild(el("p", { class: "term-out term-identity" }, [
      el("span", { class: "term-key" }, [profile.name]),
      el("span", { class: "term-dim" }, [" · " + (ctx.localized(profile, "role") || "—")]),
      el("span", { class: "term-dim" }, [" · " + (profile.location || "—")])
    ]));
    body.appendChild(el("p", { class: "term-out term-status" }, [
      el("span", { class: "term-ok" }, ["● " + ctx.statusLabel(profile)]),
      profile.availabilityNote ? el("span", { class: "term-dim" }, [" · " + profile.availabilityNote]) : null
    ]));

    if (on(profile, "about")) {
      body.appendChild(prompt("cat about.txt"));
      var about = el("div", { class: "term-out term-about", id: "about" }, bioParagraphs(ctx, profile));
      about.appendChild(el("p", { class: "term-headline" }, [ctx.localized(profile, "headline")]));
      body.appendChild(about);
    }

    if (on(profile, "work")) {
      body.appendChild(prompt("ls work/"));
      var list = el("ul", { class: "term-list", id: "work" });
      (profile.projects || []).forEach(function (project) {
        list.appendChild(el("li", null, [
          el("button", { class: "term-item", type: "button", onclick: function () { ctx.openProject(project); } }, [
            el("span", { class: "term-file" }, [project.title]),
            el("span", { class: "term-meta" }, [(project.year || "----") + "  " + ctx.categoryLabel(project.category) + "  [" + (project.images || []).length + " img]"])
          ])
        ]));
      });
      body.appendChild(list);
    }

    if (on(profile, "skills")) {
      body.appendChild(prompt("skills --list"));
      var skills = el("ul", { class: "term-skills", id: "skills" });
      (profile.skills || []).forEach(function (skill) {
        var level = Math.max(1, Math.min(5, Number(skill.level) || 3));
        skills.appendChild(el("li", null, [
          el("span", { class: "term-skill" }, [skill.name]),
          el("span", { class: "term-meter", "aria-label": level + " / 5" }, ["[" + "#".repeat(level) + "-".repeat(5 - level) + "]"])
        ]));
      });
      body.appendChild(skills);
    }

    if (on(profile, "timeline")) {
      body.appendChild(prompt("history"));
      var history = el("ul", { class: "term-history", id: "timeline" });
      (profile.timeline || []).forEach(function (entry) {
        history.appendChild(el("li", null, [
          el("span", { class: "term-period" }, [(entry.period || "----") + "  "]),
          el("span", { class: "term-key" }, [ctx.localized(entry, "title")]),
          entry.org ? el("span", { class: "term-dim" }, [" @ " + entry.org]) : null
        ]));
      });
      body.appendChild(history);
    }

    if (on(profile, "contact")) {
      body.appendChild(prompt("contact --all"));
      var contact = el("div", { class: "term-contact", id: "contact" });
      if (profile.email) contact.appendChild(el("a", { class: "term-mail", href: "mailto:" + profile.email }, [profile.email]));
      contact.appendChild(linksList(ctx, profile, "term-links"));
      body.appendChild(contact);
    }

    body.appendChild(el("p", { class: "term-line term-end" }, [
      el("span", { class: "term-prompt" }, ["$"]),
      el("span", { class: "term-cursor", "aria-hidden": "true" })
    ]));

    return pageWrap("terminal", [
      el("div", { class: "term-window", id: "top" }, [
        el("div", { class: "term-bar" }, [
          el("span", { class: "term-dots", "aria-hidden": "true" }, [el("i"), el("i"), el("i")]),
          el("span", { class: "term-title" }, [profile.name + " — " + ctx.t("terminal.title")])
        ]),
        body
      ])
    ]);
  }

  var RENDERERS = {
    glass: renderGlass,
    bento: renderBento,
    gallery: renderGallery,
    editorial: renderEditorial,
    split: renderSplit,
    swiss: renderSwiss,
    monolith: renderMonolith,
    showcase: renderShowcase,
    resume: renderResume,
    terminal: renderTerminal
  };

  function render(id, profile, ctx) {
    var fn = RENDERERS[id] || RENDERERS.glass;
    return fn(ctx, profile);
  }

  root.LynTemplates = {
    list: LIST,
    meta: meta,
    render: render,
    label: label,
    has: on
  };
})(typeof globalThis !== "undefined" ? globalThis : this);

