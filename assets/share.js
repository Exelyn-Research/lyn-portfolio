/*
 * share.js — clean links, optional publishing, and one-file export.
 *
 * The profile never sits in the address bar. A link is either ?t=<template>
 * (site plus layout), ?id=<provider>~<parts> (a published copy), or a
 * compressed #p= fragment used only as an offline fallback.
 */
(function (root) {
  "use strict";

  var UI = root.LynUI;
  var MAX_HASH = 64000;
  var MAX_PASTE = 52000;
  var APP = "lyn-portfolio";
  var VERSION = 1;

  var DEFAULT_CONFIG = {
    provider: "paste",
    supabaseUrl: "",
    supabaseKey: "",
    bucket: "portfolios",
    gistToken: "",
    customEndpoint: ""
  };

  function baseUrl() {
    return root.location.origin + root.location.pathname;
  }

  function shortLink(id) {
    return baseUrl() + "?id=" + encodeURIComponent(id);
  }

  function withEdit(url) {
    if (!url) return "";
    if (/[?&]edit=1(?:&|$)/.test(url)) return url;
    if (url.indexOf("#") >= 0) return url + "&edit=1";
    return url + (url.indexOf("?") >= 0 ? "&" : "?") + "edit=1";
  }

  function payloadOf(profile) {
    return JSON.stringify({
      v: VERSION,
      app: APP,
      savedAt: new Date().toISOString(),
      profile: profile
    });
  }

  async function encodeProfile(profile) {
    var bytes = new TextEncoder().encode(JSON.stringify(profile));
    if (root.CompressionStream) {
      try {
        var stream = new Blob([bytes]).stream().pipeThrough(new root.CompressionStream("deflate-raw"));
        var packed = new Uint8Array(await new Response(stream).arrayBuffer());
        return "1." + UI.b64url(packed);
      } catch (err) { /* fall through */ }
    }
    return "0." + UI.b64url(bytes);
  }

  async function decodeHash(hash) {
    var match = /[#&]p=([01])\.([A-Za-z0-9\-_]+)/.exec(hash || root.location.hash);
    if (!match) return null;
    var bytes = UI.unb64url(match[2]);
    if (match[1] === "1") {
      if (!root.DecompressionStream) throw new Error("This browser cannot open compressed links.");
      var stream = new Blob([bytes]).stream().pipeThrough(new root.DecompressionStream("deflate-raw"));
      bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  async function hashLink(profile) {
    var payload = await encodeProfile(profile);
    if (payload.length > MAX_HASH) return null;
    return baseUrl() + "#p=" + payload;
  }

  function supabasePart(url) {
    var parsed = new URL(url);
    var match = /^([a-z0-9-]+)\.supabase\.co$/i.exec(parsed.host);
    return match ? match[1] : UI.toB64(parsed.host);
  }

  function supabaseBase(part) {
    if (/^[a-z0-9-]+$/i.test(part)) return "https://" + part + ".supabase.co";
    return "https://" + UI.fromB64(part);
  }

  async function publishPaste(profile) {
    var payload = payloadOf(profile);
    if (payload.length > MAX_PASTE) {
      var tooBig = new Error("This profile is too large for the quick paste.");
      tooBig.code = "too_large";
      throw tooBig;
    }
    var response = await fetch("https://dpaste.com/api/v2/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "content=" + encodeURIComponent(payload) + "&expiry_days=365"
    });
    if (!response.ok) throw new Error("The paste service returned " + response.status + ".");
    var text = (await response.text()).trim();
    var code = text.split("/").filter(Boolean).pop();
    if (!code) throw new Error("The paste service did not return a link.");
    var id = "dp~" + code;
    return { id: id, url: shortLink(id), provider: "paste", expires: "365" };
  }

  async function publishSupabase(profile, config) {
    if (!config.supabaseUrl || !config.supabaseKey || !config.bucket) {
      var missing = new Error("Supabase needs a project URL, an anon key, and a bucket.");
      missing.code = "not_configured";
      throw missing;
    }
    var base = config.supabaseUrl.replace(/\/+$/, "");
    var file = "p-" + UI.uid() + ".json";
    var endpoint = base + "/storage/v1/object/" + encodeURIComponent(config.bucket) + "/" + file;
    var response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "apikey": config.supabaseKey,
        "Authorization": "Bearer " + config.supabaseKey,
        "Content-Type": "application/json",
        "cache-control": "no-cache",
        "x-upsert": "false"
      },
      body: payloadOf(profile)
    });
    if (!response.ok) {
      throw new Error("Supabase returned " + response.status + ". Check the bucket is public and allows inserts.");
    }
    var id = "sb~" + supabasePart(base) + "~" + encodeURIComponent(config.bucket) + "~" + file;
    return { id: id, url: shortLink(id), provider: "supabase", expires: "" };
  }

  async function publishGist(profile, config) {
    if (!config.gistToken) {
      var missing = new Error("A GitHub token with the gist scope is needed.");
      missing.code = "not_configured";
      throw missing;
    }
    var response = await fetch("https://api.github.com/gists", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + config.gistToken,
        "Accept": "application/vnd.github+json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        description: "Portfolio — " + (profile.name || "untitled"),
        public: false,
        files: { "portfolio.json": { content: payloadOf(profile) } }
      })
    });
    if (!response.ok) throw new Error("GitHub returned " + response.status + ".");
    var data = await response.json();
    var owner = data.owner && data.owner.login;
    if (!owner) throw new Error("GitHub did not return the gist owner.");
    var id = "gh~" + owner + "~" + data.id + "~portfolio.json";
    return { id: id, url: shortLink(id), provider: "gist", expires: "" };
  }

  async function publishCustom(profile, config) {
    if (!config.customEndpoint) {
      var missing = new Error("Add the endpoint that stores the profile.");
      missing.code = "not_configured";
      throw missing;
    }
    var endpoint = config.customEndpoint.trim();
    var response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payloadOf(profile)
    });
    if (!response.ok) throw new Error("The endpoint returned " + response.status + ".");
    var data = await response.json();
    if (data && data.url) return { id: "", url: String(data.url), provider: "custom", expires: "" };
    if (!data || !data.id) throw new Error("The endpoint must return {id} or {url}.");
    var id = "cu~" + UI.toB64(endpoint) + "~" + encodeURIComponent(String(data.id));
    return { id: id, url: shortLink(id), provider: "custom", expires: "" };
  }

  async function publish(profile, config) {
    var merged = Object.assign({}, DEFAULT_CONFIG, config || {});
    if (merged.provider === "supabase") return publishSupabase(profile, merged);
    if (merged.provider === "gist") return publishGist(profile, merged);
    if (merged.provider === "custom") return publishCustom(profile, merged);
    return publishPaste(profile);
  }

  async function resolveShared(id) {
    var parts = String(id || "").split("~");
    var provider = parts[0];
    var url = "";
    if (provider === "dp" && parts.length === 2) {
      url = "https://dpaste.com/" + encodeURIComponent(parts[1]) + ".txt";
    } else if (provider === "sb" && parts.length === 4) {
      url = supabaseBase(parts[1]) + "/storage/v1/object/public/" + parts[2] + "/" + parts[3];
    } else if (provider === "gh" && parts.length === 4) {
      url = "https://gist.githubusercontent.com/" + parts[1] + "/" + parts[2] + "/raw/" + parts[3];
    } else if (provider === "cu" && parts.length === 3) {
      var base = UI.fromB64(parts[1]);
      var key = decodeURIComponent(parts[2]);
      url = base.indexOf("{id}") >= 0 ? base.replace("{id}", encodeURIComponent(key)) : base.replace(/\/+$/, "") + "/" + encodeURIComponent(key);
    } else {
      throw new Error("This link does not use a known provider.");
    }
    var response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("The shared profile could not be read (" + response.status + ").");
    var data = await response.json();
    return data && data.profile ? data.profile : data;
  }

  async function fetchText(path) {
    var response = await fetch(path, { cache: "force-cache" });
    if (!response.ok) throw new Error("Cannot read " + path + ".");
    return response.text();
  }

  function bytesToBase64(bytes) {
    var binary = "";
    var step = 0x8000;
    for (var i = 0; i < bytes.length; i += step) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    }
    return btoa(binary);
  }

  var STANDALONE_ASSETS = [
    "assets/lyn-core.js",
    "assets/ui.js",
    "assets/image-tools.js",
    "assets/templates.js",
    "assets/share.js",
    "assets/app.js"
  ];

  async function buildStandalone(profile, options) {
    options = options || {};
    var css = await fetchText("assets/app.css");
    var scripts = [];
    for (var i = 0; i < STANDALONE_ASSETS.length; i++) {
      scripts.push({ path: STANDALONE_ASSETS[i], text: await fetchText(STANDALONE_ASSETS[i]) });
    }
    var wasm = options.wasmBytes;
    if (!wasm) {
      var response = await fetch("dist/portfolio_core.wasm", { cache: "force-cache" });
      if (!response.ok) throw new Error("The engine is not loaded.");
      wasm = await response.arrayBuffer();
    }

    var html = document.documentElement.cloneNode(true);
    Array.prototype.forEach.call(html.querySelectorAll("script, link[rel='stylesheet'], link[rel='preload'], link[rel='icon'], meta[http-equiv='Content-Security-Policy']"), function (node) {
      node.remove();
    });
    Array.prototype.forEach.call(html.querySelectorAll("[data-editor-only], [data-share-only], [data-share-open], [data-open-customizer], [data-template-open], .drawer-backdrop, #customizer, #share-modal, #template-pop, [data-toast], .footer-note"), function (node) {
      node.remove();
    });
    html.className = "";
    html.setAttribute("data-standalone", "");
    html.setAttribute("data-mode", "public");
    html.setAttribute("data-theme", options.theme || "dark");
    html.setAttribute("data-template", profile.template || "glass");
    html.setAttribute("lang", options.lang === "id" ? "id" : "en");

    var head = html.querySelector("head");
    var title = head.querySelector("title");
    if (title) title.textContent = profile.name + (profile.roleEn ? " — " + (options.lang === "id" ? profile.roleId || profile.roleEn : profile.roleEn) : "");
    var style = document.createElement("style");
    style.textContent = css;
    head.appendChild(style);
    var icon = document.createElement("link");
    icon.setAttribute("rel", "icon");
    icon.setAttribute("type", "image/svg+xml");
    icon.setAttribute("href", "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%23060608'/%3E%3Ctext x='16' y='21' font-family='monospace' font-size='12' fill='%23ffffff' text-anchor='middle'%3E" + encodeURIComponent(UI.initialsOf(profile.name)) + "%3C/text%3E%3C/svg%3E");
    head.appendChild(icon);

    var seed = JSON.stringify(profile).replace(/</g, "\\u003c");
    var boot = document.createElement("script");
    boot.textContent = "window.__LYN_STANDALONE__=true;window.__LYN_SEED__=" + seed +
      ";window.__LYN_WASM_B64__=\"" + bytesToBase64(new Uint8Array(wasm)) + "\";" +
      "window.__LYN_LANG__=\"" + (options.lang === "id" ? "id" : "en") + "\";" +
      "window.__LYN_THEME__=\"" + (options.theme === "light" ? "light" : "dark") + "\";";
    var body = html.querySelector("body");
    body.className = "";
    body.setAttribute("data-mode", "public");
    body.removeAttribute("style");
    var nav = body.querySelector("[data-nav]");
    if (nav) nav.classList.remove("is-open");
    var navMenu = body.querySelector("[data-nav-menu]");
    if (navMenu) navMenu.setAttribute("aria-expanded", "false");
    ["#lightbox", "#project-modal"].forEach(function (selector) {
      var node = html.querySelector(selector);
      if (node) node.hidden = true;
    });
    body.appendChild(boot);
    scripts.forEach(function (asset) {
      var node = document.createElement("script");
      node.textContent = asset.text.replace(/<\/script/gi, "<\\/script");
      body.appendChild(node);
    });

    return "<!doctype html>\n" + html.outerHTML;
  }

  function downloadText(filename, text, mime) {
    var blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  function readFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || "")); };
      reader.onerror = function () { reject(new Error("The file could not be read.")); };
      reader.readAsText(file);
    });
  }

  function normalizeImport(data) {
    var value = data;
    if (typeof value === "string") value = JSON.parse(value);
    if (value && value.profile) value = value.profile;
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("That file is not a portfolio backup.");
    return value;
  }

  root.LynShare = {
    DEFAULT_CONFIG: DEFAULT_CONFIG,
    baseUrl: baseUrl,
    shortLink: shortLink,
    withEdit: withEdit,
    payloadOf: payloadOf,
    encodeProfile: encodeProfile,
    decodeHash: decodeHash,
    hashLink: hashLink,
    publish: publish,
    resolveShared: resolveShared,
    buildStandalone: buildStandalone,
    downloadText: downloadText,
    readFile: readFile,
    normalizeImport: normalizeImport,
    MAX_HASH: MAX_HASH,
    MAX_PASTE: MAX_PASTE
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
