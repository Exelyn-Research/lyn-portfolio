/*
 * ui.js — small DOM, storage, and safety helpers shared by the app.
 */
(function (root) {
  "use strict";

  var MAX_IMAGE_BODY = 2000000;
  var DATA_IMAGE = /^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,([A-Za-z0-9+/]+={0,2})$/;
  var HTTP_URL = /^https?:\/\/[^\s]+$/i;
  var HTTPS_URL = /^https:\/\/[^\s]+$/i;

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
        else if (key === "dataset") {
          Object.keys(value).forEach(function (name) { node.dataset[name] = value[name]; });
        } else if (key.slice(0, 2) === "on") node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? "" : value);
      });
    }
    (children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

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
    return HTTP_URL.test(String(url || "").trim()) ? String(url).trim() : "";
  }

  // The full value is checked here, not only in the WASM core: this is the last
  // gate before a value reaches an <img src>.
  function safeImage(src) {
    var value = String(src || "").trim();
    if (!value) return "";
    if (HTTPS_URL.test(value)) return value;
    var match = DATA_IMAGE.exec(value);
    if (!match) return "";
    if (match[2].length < 16 || match[2].length > MAX_IMAGE_BODY) return "";
    return value;
  }

  // The core only needs to know the scheme, subtype, and size. Sending the
  // bytes would mean megabytes of argv for no extra safety.
  function imageDescriptor(src) {
    var value = String(src || "").trim();
    if (!value) return "";
    if (HTTPS_URL.test(value)) return value;
    var match = DATA_IMAGE.exec(value);
    if (!match) return "data:image/blocked;base64,AAAA#0";
    return "data:image/" + match[1] + ";base64," + match[2].slice(0, 24) + "#" + match[2].length;
  }

  function imageMap(profile) {
    var map = Object.create(null);
    function add(src) {
      var safe = safeImage(src);
      if (!safe) return;
      map[imageDescriptor(safe)] = safe;
    }
    if (!profile) return map;
    add(profile.avatar);
    add(profile.hero);
    (profile.projects || []).forEach(function (project) {
      (project.images || []).forEach(add);
    });
    return map;
  }

  // The core returns descriptors. Put the real bytes back by descriptor.
  function attachImages(profile, source) {
    var map = imageMap(source);
    function resolve(value) {
      if (!value) return "";
      if (HTTP_URL.test(value)) return value;
      return map[value] || "";
    }
    profile.avatar = resolve(profile.avatar);
    profile.hero = resolve(profile.hero);
    (profile.projects || []).forEach(function (project) {
      project.images = (project.images || []).map(resolve).filter(Boolean);
    });
    return profile;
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
    var padded = String(text || "").replace(/-/g, "+").replace(/_/g, "/");
    while (padded.length % 4) padded += "=";
    var binary = atob(padded);
    var out = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  }

  function toB64(text) {
    return b64url(new TextEncoder().encode(text));
  }

  function fromB64(text) {
    return new TextDecoder().decode(unb64url(text));
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function uid(prefix) {
    var alphabet = "0123456789abcdefghijklmnopqrstuvwxyz";
    var out = prefix || "";
    var bytes = new Uint8Array(10);
    if (root.crypto && root.crypto.getRandomValues) root.crypto.getRandomValues(bytes);
    else for (var i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < bytes.length; j++) out += alphabet[bytes[j] % alphabet.length];
    return out;
  }

  function prefersReducedMotion() {
    return Boolean(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function formatBytes(n) {
    if (!n) return "0 KB";
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return Math.round(n / 1024) + " KB";
    return (n / (1024 * 1024)).toFixed(1) + " MB";
  }

  function readStored(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw === null ? fallback : raw;
    } catch (err) {
      return fallback;
    }
  }

  function writeStored(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      return false;
    }
  }

  function removeStored(key) {
    try { localStorage.removeItem(key); } catch (err) { /* private mode */ }
  }

  function initialsOf(name) {
    var words = String(name || "").trim().split(/\s+/).filter(Boolean);
    var out = words.slice(0, 2).map(function (word) { return word.charAt(0); }).join("");
    return (out || "LY").toUpperCase();
  }

  function seedOf(text) {
    var value = String(text || "");
    var seed = 0;
    for (var i = 0; i < value.length; i++) seed = (seed * 31 + value.charCodeAt(i)) % 100000;
    return seed;
  }

  root.LynUI = {
    MAX_IMAGE_BODY: MAX_IMAGE_BODY,
    el: el,
    clear: clear,
    debounce: debounce,
    slug: slug,
    safeHref: safeHref,
    safeImage: safeImage,
    imageDescriptor: imageDescriptor,
    imageMap: imageMap,
    attachImages: attachImages,
    b64url: b64url,
    unb64url: unb64url,
    toB64: toB64,
    fromB64: fromB64,
    clone: clone,
    uid: uid,
    prefersReducedMotion: prefersReducedMotion,
    formatBytes: formatBytes,
    readStored: readStored,
    writeStored: writeStored,
    removeStored: removeStored,
    initialsOf: initialsOf,
    seedOf: seedOf
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
