/*
 * image-tools.js — local photo intake.
 *
 * Photos never leave the tab: the file is decoded, drawn to a canvas, and
 * re-encoded as a WebP (JPEG where WebP is unavailable) data URL. That keeps a
 * phone photo near 150–250 kB instead of 4 MB.
 */
(function (root) {
  "use strict";

  var MAX_WIDTH = 1200;
  var MAX_HEIGHT = 1600;
  var QUALITY = 0.78;
  var MAX_FILE_BYTES = 14 * 1024 * 1024;
  var KEEP_GIF_BYTES = 1400 * 1024;

  function readAsDataURL(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || "")); };
      reader.onerror = function () { reject(new Error("read failed")); };
      reader.readAsDataURL(file);
    });
  }

  async function decode(file) {
    if (root.createImageBitmap) {
      try {
        return await root.createImageBitmap(file, { imageOrientation: "from-image" });
      } catch (err) { /* Safari fallback below */ }
    }
    return await new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var image = new Image();
      image.onload = function () { URL.revokeObjectURL(url); resolve(image); };
      image.onerror = function () { URL.revokeObjectURL(url); reject(new Error("This file could not be decoded as an image.")); };
      image.src = url;
    });
  }

  function canvasOf(width, height) {
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    return canvas;
  }

  async function optimize(file, options) {
    options = options || {};
    if (!file || !/^image\//.test(file.type || "")) {
      throw new Error("That file is not an image.");
    }
    if (file.size > MAX_FILE_BYTES) {
      throw new Error("That photo is larger than 14 MB. Try a smaller copy.");
    }
    if (file.type === "image/gif" && file.size <= KEEP_GIF_BYTES) {
      var kept = await readAsDataURL(file);
      return { data: kept, bytes: Math.round((kept.length * 3) / 4), width: 0, height: 0, name: file.name || "photo.gif" };
    }

    var bitmap = await decode(file);
    var width = bitmap.width || bitmap.naturalWidth || 0;
    var height = bitmap.height || bitmap.naturalHeight || 0;
    if (!width || !height) throw new Error("This image has no readable size.");

    var scale = Math.min(1, MAX_WIDTH / width, MAX_HEIGHT / height);
    var targetW = Math.max(1, Math.round(width * scale));
    var targetH = Math.max(1, Math.round(height * scale));
    var canvas = canvasOf(targetW, targetH);
    var context = canvas.getContext("2d");
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, targetW, targetH);

    var data = canvas.toDataURL("image/webp", options.quality || QUALITY);
    if (data.indexOf("data:image/webp") !== 0) {
      // Flatten transparency onto white before JPEG.
      var flat = canvasOf(targetW, targetH);
      var flatContext = flat.getContext("2d");
      flatContext.fillStyle = "#ffffff";
      flatContext.fillRect(0, 0, targetW, targetH);
      flatContext.drawImage(canvas, 0, 0);
      data = flat.toDataURL("image/jpeg", options.quality || QUALITY);
    }
    if (bitmap.close) bitmap.close();

    var body = data.slice(data.indexOf(",") + 1);
    return {
      data: data,
      bytes: Math.round((body.length * 3) / 4),
      width: targetW,
      height: targetH,
      name: file.name || "photo"
    };
  }

  async function optimizeMany(files, onProgress) {
    var out = [];
    for (var i = 0; i < files.length; i++) {
      if (onProgress) onProgress(i, files.length, files[i]);
      out.push(await optimize(files[i]));
    }
    if (onProgress) onProgress(files.length, files.length, null);
    return out;
  }

  function filesFromEvent(event) {
    var out = [];
    var transfer = event.dataTransfer;
    if (transfer && transfer.files && transfer.files.length) {
      out = Array.prototype.slice.call(transfer.files);
    } else if (event.target && event.target.files) {
      out = Array.prototype.slice.call(event.target.files);
    }
    return out.filter(function (file) { return /^image\//.test(file.type || ""); });
  }

  root.LynImages = {
    optimize: optimize,
    optimizeMany: optimizeMany,
    filesFromEvent: filesFromEvent,
    MAX_WIDTH: MAX_WIDTH,
    MAX_HEIGHT: MAX_HEIGHT,
    QUALITY: QUALITY
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
