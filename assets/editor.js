/*
 * editor.js — the customizer.
 *
 * Three tabs: the template gallery, the content form, and the share/export
 * panel. The form edits a draft object in place and asks the app to re-render;
 * it only rebuilds itself when the shape of the draft changes (language,
 * repeat rows, import, reset).
 */
(function (root) {
  "use strict";

  var UI = root.LynUI;
  var Templates = root.LynTemplates;
  var Images = root.LynImages;
  var el = UI.el;
  var clear = UI.clear;

  var state = {
    api: null,
    tab: "template",
    body: null,
    busy: false
  };

  function t(key) { return state.api.t(key); }

  function langKey(base, lang) { return base + (lang === "id" ? "Id" : "En"); }

  function fieldError(key) {
    return el("span", { class: "field-error", "data-error-for": key });
  }

  function textField(options) {
    var lang = options.lang;
    var key = lang ? langKey(options.key, lang) : options.key;
    var wrap = el("div", { class: "field" });
    var id = "f-" + key;
    wrap.appendChild(el("label", { for: id }, [t(options.label)]));
    var input = el(options.type === "textarea" ? "textarea" : "input", {
      id: id,
      type: options.type === "textarea" ? null : (options.type || "text"),
      maxlength: options.maxlength || null,
      placeholder: options.placeholder || null,
      autocomplete: options.type === "email" ? "email" : "off",
      spellcheck: options.type === "url" ? "false" : "true"
    });
    input.value = state.api.draft()[key] || "";
    input.addEventListener("input", function () {
      state.api.draft()[key] = input.value;
      state.api.refresh();
    });
    wrap.appendChild(input);
    wrap.appendChild(fieldError(key));
    return wrap;
  }

  function labelField(key, maxlength, label) {
    var wrap = el("div", { class: "field" });
    var id = "lbl-" + key.replace(/[^a-z0-9]+/gi, "-");
    wrap.appendChild(el("label", { for: id }, [label || t(key)]));
    var labels = state.api.draft().labels || {};
    var input = el("input", {
      id: id,
      type: "text",
      maxlength: maxlength || 140,
      autocomplete: "off",
      placeholder: t(key)
    });
    input.value = labels[key] || "";
    input.addEventListener("input", function () {
      var draft = state.api.draft();
      draft.labels = draft.labels || {};
      var value = input.value.trim();
      if (!value || value === t(key)) delete draft.labels[key];
      else draft.labels[key] = value;
      state.api.refresh();
    });
    wrap.appendChild(input);
    return wrap;
  }

  function fieldset(legend, children) {
    var set = el("fieldset", { class: "fieldset" });
    set.appendChild(el("legend", null, [t(legend)]));
    children.forEach(function (child) { if (child) set.appendChild(child); });
    return set;
  }

  function segmented(name, options, current, onPick) {
    var group = el("div", { class: "seg", role: "group", "aria-label": name });
    options.forEach(function (option) {
      var button = el("button", {
        type: "button",
        "aria-pressed": String(option[0] === current)
      }, [t(option[1])]);
      button.addEventListener("click", function () { onPick(option[0]); });
      group.appendChild(button);
    });
    return group;
  }

  function miniPreview(id) {
    var mini = el("span", { class: "tpl-mini mini-" + id, "aria-hidden": "true" });
    ["a", "b", "c", "d", "e"].forEach(function (name) {
      mini.appendChild(el("i", { class: "mini-" + name }));
    });
    return mini;
  }

  function renderTemplateTab() {
    var lang = state.api.formLang();
    var body = el("div", { class: "tab-panel" });

    body.appendChild(el("p", { class: "panel-intro" }, [t("editor.templateHint")]));

    body.appendChild(el("div", { class: "panel panel-inline" }, [
      el("h3", null, [t("editor.language")]),
      segmented(t("editor.language"), [["en", "editor.english"], ["id", "editor.indonesian"]], state.api.language(), function (next) {
        state.api.setLanguage(next);
        render();
      })
    ]));
    var gallery = el("div", { class: "tpl-picker" });
    Templates.list.forEach(function (entry) {
      var active = state.api.template() === entry.id;
      var card = el("button", {
        class: "tpl-card" + (active ? " is-active" : ""),
        type: "button",
        "data-tpl": entry.id,
        "aria-pressed": String(active)
      }, [
        el("span", { class: "tpl-card-top" }, [
          el("span", { class: "tpl-num" }, [entry.num]),
          active ? el("span", { class: "tpl-check" }, ["✓"]) : null
        ]),
        miniPreview(entry.id),
        el("span", { class: "tpl-name" }, [Templates.label(entry, lang, "name")]),
        el("span", { class: "tpl-blurb" }, [Templates.label(entry, lang, "blurb")])
      ]);
      card.addEventListener("click", function () { state.api.setTemplate(entry.id); render(); });
      gallery.appendChild(card);
    });
    body.appendChild(gallery);

    body.appendChild(el("div", { class: "panel" }, [
      el("h3", null, [t("editor.theme")]),
      segmented(t("editor.theme"), [["dark", "editor.dark"], ["light", "editor.light"]], state.api.theme(), function (next) {
        state.api.setTheme(next);
        render();
      })
    ]));

    var sections = state.api.sections();
    var sectionBox = el("div", { class: "panel" }, [el("h3", null, [t("editor.sections")])]);
    [["about", "nav.about"], ["work", "nav.work"], ["skills", "nav.skills"], ["timeline", "nav.timeline"], ["contact", "nav.contact"]].forEach(function (pair) {
      var input = el("input", { type: "checkbox", id: "sec-" + pair[0] });
      input.checked = sections[pair[0] ] !== false;
      input.addEventListener("change", function () { state.api.setSection(pair[0], input.checked); });
      sectionBox.appendChild(el("label", { class: "check-row", for: "sec-" + pair[0] }, [input, el("span", null, [t(pair[1])])]));
    });
    body.appendChild(sectionBox);
    body.appendChild(el("p", { class: "panel-note" }, [t("editor.sectionHint")]));
    return body;
  }

  /* ------------------------------------------------------------ upload -- */

  function uploader(options) {
    var wrap = el("div", { class: "uploader" });
    var meta = el("span", { class: "upload-meta" });
    var head = el("div", { class: "upload-head" }, [
      el("span", { class: "upload-label" }, [t(options.label)]),
      meta
    ]);
    var zone = el("div", {
      class: "upload-zone",
      tabindex: "0",
      role: "button",
      "aria-label": t(options.label)
    });
    var input = el("input", {
      type: "file",
      accept: "image/*",
      multiple: options.multiple ? "" : null,
      class: "upload-input"
    });
    var thumbs = el("div", { class: "thumbs" });

    function currentList() {
      var value = options.get();
      if (options.multiple) return Array.isArray(value) ? value : [];
      return value ? [value] : [];
    }

    function renderThumbs() {
      clear(thumbs);
      var list = currentList();
      list.forEach(function (src, index) {
        var figure = el("figure", { class: "thumb" }, [
          el("img", { src: UI.safeImage(src), alt: "" })
        ]);
        var remove = el("button", {
          class: "thumb-remove",
          type: "button",
          "aria-label": t("editor.remove")
        }, ["×"]);
        remove.addEventListener("click", function (event) {
          event.stopPropagation();
          if (options.multiple) {
            var next = currentList().slice();
            next.splice(index, 1);
            options.set(next);
          } else {
            options.set("");
          }
          renderThumbs();
          state.api.refresh();
        });
        figure.appendChild(remove);
        thumbs.appendChild(figure);
      });
      if (!list.length) {
        thumbs.appendChild(el("p", { class: "upload-empty" }, [t("editor.uploadHint")]));
      }
      if (options.multiple) {
        meta.textContent = list.length + " / " + options.max;
      }
    }

    function addFiles(files) {
      var list = files.filter(function (file) { return /^image\//.test(file.type || ""); });
      if (!list.length) return;
      zone.classList.add("is-busy");
      meta.textContent = t("editor.optimizing");
      Images.optimizeMany(list, function (index, total) {
        meta.textContent = t("editor.optimizing") + " " + (index + 1) + "/" + total;
      }).then(function (results) {
        var next = currentList();
        results.forEach(function (result) {
          if (!options.multiple) {
            next = [result.data];
            return;
          }
          if (next.length >= options.max) {
            state.api.toast(t("toast.maxPhotos"));
            return;
          }
          next.push(result.data);
        });
        options.set(options.multiple ? next.slice(0, options.max) : (next[0] || ""));
        renderThumbs();
        state.api.refresh();
        state.api.toast(t("toast.photoAdded"));
      }).catch(function (err) {
        state.api.toast(err && err.message ? err.message : t("toast.photoFail"));
      }).then(function () {
        zone.classList.remove("is-busy");
        if (options.multiple) meta.textContent = currentList().length + " / " + options.max;
        else meta.textContent = "";
      });
    }

    zone.appendChild(el("span", { class: "upload-icon", "aria-hidden": "true" }, ["↑"]));
    zone.appendChild(el("span", { class: "upload-title" }, [t("editor.upload")]));
    zone.appendChild(el("span", { class: "upload-drop" }, [t("editor.drop")]));
    zone.appendChild(input);
    zone.addEventListener("click", function (event) {
      if (event.target.closest(".thumb-remove")) return;
      input.click();
    });
    zone.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        input.click();
      }
    });
    input.addEventListener("change", function () {
      addFiles(Array.prototype.slice.call(input.files || []));
      input.value = "";
    });
    ["dragenter", "dragover"].forEach(function (name) {
      zone.addEventListener(name, function (event) {
        event.preventDefault();
        zone.classList.add("is-drag");
      });
    });
    ["dragleave", "dragend", "drop"].forEach(function (name) {
      zone.addEventListener(name, function (event) {
        event.preventDefault();
        zone.classList.remove("is-drag");
      });
    });
    zone.addEventListener("drop", function (event) {
      addFiles(Array.prototype.slice.call(event.dataTransfer && event.dataTransfer.files || []));
    });

    var urlInput = el("input", {
      type: "url",
      class: "upload-url",
      placeholder: t("editor.imageUrl"),
      autocomplete: "off",
      spellcheck: "false"
    });
    var urlButton = el("button", { class: "btn btn-quiet", type: "button" }, [t("editor.useUrl")]);
    urlButton.addEventListener("click", function () {
      var value = urlInput.value.trim();
      if (!value) return;
      if (options.multiple) {
        var next = currentList().slice();
        if (next.length >= options.max) {
          state.api.toast(t("toast.maxPhotos"));
          return;
        }
        next.push(value);
        options.set(next);
      } else {
        options.set(value);
      }
      urlInput.value = "";
      renderThumbs();
      state.api.refresh();
    });
    var urlRow = el("div", { class: "upload-url-row" }, [urlInput, urlButton]);

    renderThumbs();
    wrap.appendChild(head);
    wrap.appendChild(thumbs);
    wrap.appendChild(zone);
    wrap.appendChild(urlRow);
    return wrap;
  }

  /* ----------------------------------------------------------- repeats -- */

  function repeatField(item, spec, onChange) {
    var wrap = el("div", { class: "field" });
    var id = "r-" + spec.key + "-" + UI.uid("");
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
        onChange();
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
          onChange();
        });
      } else {
        input.value = item[spec.key] === undefined || item[spec.key] === null ? "" : item[spec.key];
        input.addEventListener("input", function () {
          item[spec.key] = input.value;
          onChange();
        });
      }
    }
    wrap.appendChild(input);
    return wrap;
  }

  function repeatSection(config) {
    var set = el("fieldset", { class: "fieldset" });
    set.appendChild(el("legend", null, [t(config.legend)]));
    set.appendChild(fieldError(config.listKey));
    var list = el("div", { class: "repeat" });

    function rebuild() {
      clear(list);
      var items = state.api.draft()[config.listKey] || [];
      items.forEach(function (item, index) {
        var box = el("div", { class: "repeat-item" });
        var remove = el("button", { class: "repeat-remove", type: "button" }, [t("editor.remove")]);
        remove.addEventListener("click", function () {
          items.splice(index, 1);
          rebuild();
          state.api.refresh();
        });
        box.appendChild(el("div", { class: "repeat-head" }, [
          el("span", null, [t("editor.item") + " " + (index + 1)]),
          remove
        ]));
        config.render(box, item, index);
        list.appendChild(box);
      });
      var add = el("button", { class: "repeat-add", type: "button" }, [t(config.addLabel)]);
      add.addEventListener("click", function () {
        var arr = state.api.draft()[config.listKey];
        if (!Array.isArray(arr)) {
          arr = [];
          state.api.draft()[config.listKey] = arr;
        }
        arr.push(UI.clone(config.empty));
        rebuild();
        state.api.refresh();
      });
      list.appendChild(add);
    }

    rebuild();
    set.appendChild(list);
    return set;
  }

  function projectFields(box, item, lang) {
    var suffix = lang === "id" ? "Id" : "En";
    [
      { key: "title", label: "field.title", maxlength: 80 },
      { key: "category", label: "field.category", choices: [["design", "cat.design"], ["photo", "cat.photo"], ["writing", "cat.writing"], ["product", "cat.product"], ["code", "cat.code"], ["other", "cat.other"]] },
      { key: "year", label: "field.year", maxlength: 16 },
      { key: "summary" + suffix, label: "field.summary", maxlength: 220 },
      { key: "detail" + suffix, label: "field.detail", type: "textarea", maxlength: 1600 },
      { key: "stackText", label: "field.stack", maxlength: 200 },
      { key: "live", label: "field.live", type: "url", placeholder: "https://…" },
      { key: "repo", label: "field.repo", type: "url", placeholder: "https://…" }
    ].forEach(function (spec) {
      box.appendChild(repeatField(item, spec, state.api.refresh));
    });
    box.appendChild(uploader({
      label: "field.photos",
      multiple: true,
      max: 8,
      get: function () { return item.images || []; },
      set: function (value) { item.images = value; }
    }));
  }

  /* ----------------------------------------------------------- content -- */

  function renderContentTab() {
    var lang = state.api.formLang();
    var body = el("div", { class: "tab-panel" });

    body.appendChild(el("div", { class: "panel panel-inline" }, [
      el("h3", null, [t("editor.copyLang")]),
      segmented(t("editor.copyLang"), [["en", "editor.english"], ["id", "editor.indonesian"]], lang, function (next) {
        state.api.setFormLang(next);
        render();
      })
    ]));

    body.appendChild(fieldset("editor.identity", [
      textField({ key: "name", label: "field.name", maxlength: 60 }),
      textField({ key: "monogram", label: "field.monogram", maxlength: 2 }),
      textField({ key: "email", label: "field.email", type: "email", maxlength: 120 }),
      textField({ key: "location", label: "field.location", maxlength: 60 })
    ]));

    body.appendChild(fieldset("editor.copy", [
      textField({ key: "role", label: "field.role", maxlength: 80, lang: lang }),
      textField({ key: "headline", label: "field.headline", maxlength: 140, lang: lang }),
      textField({ key: "bio", label: "field.bio", type: "textarea", maxlength: 900, lang: lang })
    ]));

    body.appendChild(fieldset("editor.images", [
      uploader({
        label: "editor.avatar",
        multiple: false,
        max: 1,
        get: function () { return state.api.draft().avatar || ""; },
        set: function (value) { state.api.draft().avatar = value; }
      }),
      uploader({
        label: "editor.hero",
        multiple: false,
        max: 1,
        get: function () { return state.api.draft().hero || ""; },
        set: function (value) { state.api.draft().hero = value; }
      })
    ]));

    body.appendChild(repeatSection({
      legend: "editor.links",
      listKey: "links",
      addLabel: "editor.addLink",
      empty: { label: "", url: "" },
      render: function (box, item) {
        [{ key: "label", label: "field.label", maxlength: 32 }, { key: "url", label: "field.url", type: "url", placeholder: "https://…" }].forEach(function (spec) {
          box.appendChild(repeatField(item, spec, state.api.refresh));
        });
      }
    }));

    body.appendChild(repeatSection({
      legend: "editor.skills",
      listKey: "skills",
      addLabel: "editor.addSkill",
      empty: { name: "", level: 3 },
      render: function (box, item) {
        box.appendChild(repeatField(item, { key: "name", label: "field.skill", maxlength: 40 }, state.api.refresh));
        box.appendChild(repeatField(item, {
          key: "level",
          label: "field.level",
          choices: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]],
          numeric: true
        }, state.api.refresh));
      }
    }));

    body.appendChild(repeatSection({
      legend: "editor.projects",
      listKey: "projects",
      addLabel: "editor.addProject",
      empty: {
        title: "", category: "design", year: "", summaryEn: "", summaryId: "",
        detailEn: "", detailId: "", stack: [], images: [], live: "", repo: ""
      },
      render: function (box, item) { projectFields(box, item, lang); }
    }));

    body.appendChild(repeatSection({
      legend: "editor.timeline",
      listKey: "timeline",
      addLabel: "editor.addEntry",
      empty: { period: "", titleEn: "", titleId: "", org: "", detailEn: "", detailId: "" },
      render: function (box, item) {
        var suffix = lang === "id" ? "Id" : "En";
        [
          { key: "period", label: "field.period", maxlength: 40 },
          { key: "title" + suffix, label: "field.title", maxlength: 80 },
          { key: "org", label: "field.org", maxlength: 80 },
          { key: "detail" + suffix, label: "field.detail", type: "textarea", maxlength: 320 }
        ].forEach(function (spec) {
          box.appendChild(repeatField(item, spec, state.api.refresh));
        });
      }
    }));

    body.appendChild(fieldset("editor.labels", [
      el("p", { class: "panel-note" }, [t("editor.labelsHint")]),
      labelField("hero.viewWork"),
      labelField("hero.copy"),
      labelField("about.kicker"),
      labelField("about.title"),
      labelField("about.role"),
      labelField("about.based"),
      labelField("about.email"),
      labelField("about.links"),
      labelField("about.atGlance"),
      labelField("work.kicker"),
      labelField("work.title"),
      labelField("work.sub"),
      labelField("work.open"),
      labelField("work.live"),
      labelField("work.repo"),
      labelField("work.photos", 24),
      labelField("skills.kicker"),
      labelField("skills.title"),
      labelField("skills.timeline"),
      labelField("timeline.kicker"),
      labelField("timeline.title"),
      labelField("contact.kicker"),
      labelField("contact.title"),
      labelField("contact.body"),
      labelField("gallery.kicker"),
      labelField("editorial.issue"),
      labelField("swiss.name"),
      labelField("swiss.stack"),
      labelField("showcase.hint"),
      labelField("terminal.title"),
      labelField("terminal.path"),
      labelField("terminal.prompt.whoami"),
      labelField("terminal.prompt.about"),
      labelField("terminal.prompt.work"),
      labelField("terminal.prompt.skills"),
      labelField("terminal.prompt.history"),
      labelField("terminal.prompt.contact"),
      labelField("nav.about", 24, t("editor.navLabel") + " · " + t("nav.about")),
      labelField("nav.work", 24, t("editor.navLabel") + " · " + t("nav.work")),
      labelField("nav.skills", 24, t("editor.navLabel") + " · " + t("nav.skills")),
      labelField("nav.timeline", 24, t("editor.navLabel") + " · " + t("nav.timeline")),
      labelField("nav.contact", 24, t("editor.navLabel") + " · " + t("nav.contact"))
    ]));

    var reset = el("button", { class: "link-btn", type: "button" }, [t("editor.reset")]);
    var armed = false;
    var timer = null;
    reset.addEventListener("click", function () {
      if (!armed) {
        armed = true;
        reset.textContent = t("editor.resetConfirm");
        timer = setTimeout(function () {
          armed = false;
          reset.textContent = t("editor.reset");
        }, 4000);
        return;
      }
      clearTimeout(timer);
      armed = false;
      reset.textContent = t("editor.reset");
      state.api.reset();
    });
    body.appendChild(el("div", { class: "panel panel-reset" }, [reset]));

    return body;
  }

  /* ------------------------------------------------------------- share -- */

  function panel(titleKey, children) {
    var node = el("section", { class: "panel" });
    node.appendChild(el("h3", null, [t(titleKey)]));
    children.forEach(function (child) { if (child) node.appendChild(child); });
    return node;
  }

  function linkRow(url) {
    var row = el("div", { class: "link-row" });
    var input = el("input", { type: "text", readonly: "", value: url, class: "link-input" });
    var copy = el("button", { class: "btn btn-quiet", type: "button" }, [t("share.copy")]);
    copy.addEventListener("click", function () {
      state.api.copy(url).then(function () {
        state.api.toast(t("share.copied"));
      }).catch(function () {
        state.api.toast(t("toast.copyFail"));
      });
    });
    row.appendChild(input);
    row.appendChild(copy);
    return row;
  }

  function linkBlock(labelKey, noteKey, url) {
    var block = el("div", { class: "share-link-block" });
    block.appendChild(el("p", { class: "share-link-label" }, [t(labelKey)]));
    block.appendChild(el("p", { class: "panel-note" }, [t(noteKey)]));
    block.appendChild(linkRow(url));
    return block;
  }

  function configField(labelKey, key, type) {
    var wrap = el("div", { class: "field" });
    var id = "cfg-" + key;
    wrap.appendChild(el("label", { for: id }, [t(labelKey)]));
    var input = el("input", { id: id, type: type || "text", autocomplete: "off", spellcheck: "false" });
    input.value = state.api.config()[key] || "";
    input.addEventListener("input", function () {
      var config = state.api.config();
      config[key] = input.value;
      state.api.setConfig(config);
    });
    wrap.appendChild(input);
    return wrap;
  }

  function actionButton(labelKey, className, onClick) {
    var button = el("button", { class: "btn " + (className || "btn-quiet"), type: "button" }, [t(labelKey)]);
    button.addEventListener("click", onClick);
    return button;
  }

  function renderShareTab() {
    var body = el("div", { class: "tab-panel" });
    var config = state.api.config();
    var validation = state.api.validation();
    var ready = state.api.engineReady() && validation && validation.ok;

    body.appendChild(panel("share.studioTitle", [
      el("p", { class: "panel-note" }, [t("share.studioBody")]),
      linkRow(state.api.cleanLink())
    ]));

    var linkPanel = el("section", { class: "panel" });
    linkPanel.appendChild(el("h3", null, [t("share.linksTitle")]));
    linkPanel.appendChild(el("p", { class: "panel-note" }, [t("share.linksBody")]));
    var linkResults = el("div", { class: "share-link-results" });
    var generateLinks = el("button", { class: "btn btn-primary", type: "button", "data-generate-links": "" }, [t("share.generateLinks")]);
    generateLinks.addEventListener("click", function () {
      generateLinks.disabled = true;
      clear(linkResults);
      state.api.publicLink().then(function (url) {
        if (!url) {
          linkResults.appendChild(el("p", { class: "publish-error" }, [t("share.hashTooBig")]));
          return;
        }
        linkResults.appendChild(linkBlock("share.publicLabel", "share.publicNote", url));
        linkResults.appendChild(linkBlock("share.ownerLabel", "share.ownerNote", state.api.withEdit(url)));
      }).catch(function () {
        linkResults.appendChild(el("p", { class: "publish-error" }, [t("share.failed")]));
      }).then(function () {
        generateLinks.disabled = false;
      });
    });
    linkPanel.appendChild(generateLinks);
    linkPanel.appendChild(linkResults);
    body.appendChild(linkPanel);

    var publishPanel = el("section", { class: "panel" });
    publishPanel.appendChild(el("h3", null, [t("share.publishTitle")]));
    publishPanel.appendChild(el("p", { class: "panel-note" }, [t("share.publishBody")]));

    var provider = el("select", { id: "publish-provider" });
    [
      ["paste", "share.provider.paste"],
      ["supabase", "share.provider.supabase"],
      ["gist", "share.provider.gist"],
      ["custom", "share.provider.custom"]
    ].forEach(function (choice) {
      var option = el("option", { value: choice[0] }, [t(choice[1])]);
      if (config.provider === choice[0]) option.selected = true;
      provider.appendChild(option);
    });
    provider.addEventListener("change", function () {
      config.provider = provider.value;
      state.api.setConfig(config);
      render();
    });
    var providerWrap = el("div", { class: "field" }, [
      el("label", { for: "publish-provider" }, [t("share.provider")]),
      provider
    ]);
    publishPanel.appendChild(providerWrap);

    if (config.provider === "supabase") {
      publishPanel.appendChild(el("p", { class: "panel-note" }, [t("share.supabaseNote")]));
      publishPanel.appendChild(configField("share.supabaseUrl", "supabaseUrl", "url"));
      publishPanel.appendChild(configField("share.supabaseKey", "supabaseKey", "password"));
      publishPanel.appendChild(configField("share.bucket", "bucket"));
    } else if (config.provider === "gist") {
      publishPanel.appendChild(el("p", { class: "panel-note" }, [t("share.gistNote")]));
      publishPanel.appendChild(configField("share.gistToken", "gistToken", "password"));
    } else if (config.provider === "custom") {
      publishPanel.appendChild(el("p", { class: "panel-note" }, [t("share.customNote")]));
      publishPanel.appendChild(configField("share.customEndpoint", "customEndpoint", "url"));
    } else {
      publishPanel.appendChild(el("p", { class: "panel-note" }, [t("share.pasteNote")]));
    }

    var resultBox = el("div", { class: "publish-result" });
    var publishButton = el("button", { class: "btn btn-primary", type: "button", "data-publish": "" }, [t("share.publish")]);
    publishButton.disabled = !ready;
    publishButton.addEventListener("click", function () {
      if (!ready) return;
      publishButton.disabled = true;
      publishButton.textContent = t("share.publishing");
      clear(resultBox);
      state.api.publish(config.provider).then(function (result) {
        resultBox.appendChild(el("p", { class: "publish-ok" }, [t("share.published")]));
        resultBox.appendChild(linkBlock("share.publicLabel", "share.publicNote", result.url));
        resultBox.appendChild(linkBlock("share.ownerLabel", "share.ownerNote", state.api.withEdit(result.url)));
        if (result.expires) {
          resultBox.appendChild(el("p", { class: "panel-note" }, [t("share.expires") + " " + result.expires + " " + t("share.days")]));
        }
        state.api.toast(t("toast.published"));
      }).catch(function (err) {
        var message = err && err.message ? err.message : t("share.failed");
        if (err && err.code === "too_large") message = t("share.tooBig");
        if (err && err.code === "not_configured") message = t("share.notConfigured");
        resultBox.appendChild(el("p", { class: "publish-error" }, [message]));
        state.api.toast(t("toast.publishFail"));
      }).then(function () {
        publishButton.disabled = !ready;
        publishButton.textContent = t("share.publish");
      });
    });
    publishPanel.appendChild(publishButton);
    if (!ready) publishPanel.appendChild(el("p", { class: "panel-note" }, [t("share.notReady")]));
    publishPanel.appendChild(resultBox);
    body.appendChild(publishPanel);

    function copyHash(edit) {
      state.api.hashLink().then(function (url) {
        if (!url) {
          state.api.toast(t("share.hashTooBig"));
          return;
        }
        return state.api.copy(edit ? state.api.withEdit(url) : url).then(function () { state.api.toast(t("share.copied")); });
      }).catch(function () { state.api.toast(t("toast.copyFail")); });
    }
    var hashPublic = actionButton("share.hashPublic", "btn-quiet", function () { copyHash(false); });
    var hashOwner = actionButton("share.hashOwner", "btn-quiet", function () { copyHash(true); });
    body.appendChild(panel("share.hashTitle", [
      el("p", { class: "panel-note" }, [t("share.hashBody")]),
      el("div", { class: "action-row" }, [hashPublic, hashOwner])
    ]));

    body.appendChild(panel("share.htmlTitle", [
      el("p", { class: "panel-note" }, [t("share.htmlBody")]),
      actionButton("share.htmlDownload", "btn-primary", function () { state.api.exportHTML(); })
    ]));

    var fileInput = el("input", { type: "file", accept: ".json,application/json", class: "upload-input" });
    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      if (file) state.api.importJSON(file);
      fileInput.value = "";
    });
    var backupActions = el("div", { class: "action-row" }, [
      actionButton("share.exportJson", "btn-quiet", function () { state.api.exportJSON(); }),
      actionButton("share.importJson", "btn-quiet", function () { fileInput.click(); }),
      fileInput
    ]);
    var status = state.api.autosaveStatus();
    body.appendChild(panel("share.backupTitle", [
      el("p", { class: "panel-note" }, [t("share.backupBody")]),
      backupActions,
      el("p", { class: "panel-note autosave-note" }, [t("editor.autosave." + status)])
    ]));

    return body;
  }

  /* -------------------------------------------------------------- mount -- */

  function render() {
    if (!state.body || !state.api) return;
    clear(state.body);
    state.body.scrollTop = 0;
    if (state.tab === "content") state.body.appendChild(renderContentTab());
    else if (state.tab === "share") state.body.appendChild(renderShareTab());
    else state.body.appendChild(renderTemplateTab());
    document.querySelectorAll("[data-drawer-tab]").forEach(function (button) {
      var active = button.getAttribute("data-drawer-tab") === state.tab;
      button.setAttribute("aria-selected", String(active));
      button.classList.toggle("is-active", active);
    });
  }

  function showTab(tab) {
    state.tab = tab === "content" || tab === "share" ? tab : "template";
    render();
  }

  function mount(api) {
    state.api = api;
    state.body = document.querySelector("[data-drawer-body]");
    document.querySelectorAll("[data-drawer-tab]").forEach(function (button) {
      button.addEventListener("click", function () { showTab(button.getAttribute("data-drawer-tab")); });
    });
    render();
  }

  root.LynEditor = {
    mount: mount,
    showTab: showTab,
    refreshAll: render,
    currentTab: function () { return state.tab; }
  };
})(typeof globalThis !== "undefined" ? globalThis : this);


