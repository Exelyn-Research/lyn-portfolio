/*
 * lyn-core.js — a small WASI preview1 shim for the Lyn validation module.
 *
 * dist/portfolio_core.wasm is a WASI command module: it reads its request from
 * argv and prints one JSON object on stdout. The browser has no WASI host, so
 * this file provides just the handful of calls the module imports.
 *
 * The module is compiled once and instantiated per request. Each call is a
 * pure function from a JSON request to a JSON response.
 */
(function (root) {
  "use strict";

  var encoder = new TextEncoder();
  var decoder = new TextDecoder();
  var EXIT = { exit: true };
  var HEADROOM = 1024 * 1024;

  function ensure(memory, need) {
    var target = need + HEADROOM;
    if (memory.buffer.byteLength < target) {
      memory.grow(Math.ceil((target - memory.buffer.byteLength) / 65536));
    }
  }

  function concat(chunks) {
    var size = 0;
    var i;
    for (i = 0; i < chunks.length; i++) size += chunks[i].length;
    var out = new Uint8Array(size);
    var at = 0;
    for (i = 0; i < chunks.length; i++) {
      out.set(chunks[i], at);
      at += chunks[i].length;
    }
    return out;
  }

  async function invoke(module, payload) {
    var memory = null;
    var chunks = [];
    var argv = [encoder.encode("lyn"), encoder.encode(payload)];
    var argvSize = argv.reduce(function (n, b) { return n + b.length + 1; }, 0);

    var wasi = {
      args_sizes_get: function (argcPtr, sizePtr) {
        var view = new DataView(memory.buffer);
        view.setUint32(argcPtr, argv.length, true);
        view.setUint32(sizePtr, argvSize, true);
        return 0;
      },
      args_get: function (argvPtr, bufPtr) {
        ensure(memory, argvSize + 8);
        var view = new DataView(memory.buffer);
        var off = memory.buffer.byteLength - (argvSize + 8);
        for (var i = 0; i < argv.length; i++) {
          view.setUint32(argvPtr + i * 4, off, true);
          new Uint8Array(memory.buffer, off, argv[i].length).set(argv[i]);
          off += argv[i].length + 1;
        }
        return 0;
      },
      environ_sizes_get: function (countPtr, sizePtr) {
        var view = new DataView(memory.buffer);
        view.setUint32(countPtr, 0, true);
        view.setUint32(sizePtr, 0, true);
        return 0;
      },
      environ_get: function () { return 0; },
      fd_write: function (fd, iovs, iovsLen, writtenPtr) {
        var view = new DataView(memory.buffer);
        var total = 0;
        for (var i = 0; i < iovsLen; i++) {
          var ptr = view.getUint32(iovs + i * 8, true);
          var len = view.getUint32(iovs + i * 8 + 4, true);
          chunks.push(new Uint8Array(memory.buffer.slice(ptr, ptr + len)));
          total += len;
        }
        view.setUint32(writtenPtr, total, true);
        return 0;
      },
      fd_close: function () { return 0; },
      fd_fdstat_get: function () { return 0; },
      fd_seek: function () { return 0; },
      proc_exit: function () { throw EXIT; }
    };

    var instance = await WebAssembly.instantiate(module, {
      wasi_snapshot_preview1: wasi
    });
    memory = instance.exports.memory;
    try {
      instance.exports._start();
    } catch (err) {
      if (err !== EXIT) throw err;
    }
    var text = decoder.decode(concat(chunks)).trim();
    if (!text) throw new Error("engine produced no output");
    return JSON.parse(text);
  }

  function create(module) {
    var queue = Promise.resolve();
    return {
      engine: "lyn-1.3.0",
      // Serialise calls: one instantiation at a time keeps memory use flat.
      validate: function (request) {
        var payload = JSON.stringify(request);
        if (payload.length > 131072) {
          return Promise.reject(new Error("profile is too large to validate"));
        }
        var run = function () { return invoke(module, payload); };
        var next = queue.then(run, run);
        queue = next.catch(function () {});
        return next;
      }
    };
  }

  async function load(source) {
    var module;
    if (source instanceof ArrayBuffer || ArrayBuffer.isView(source)) {
      module = await WebAssembly.compile(source);
    } else if (source instanceof WebAssembly.Module) {
      module = source;
    } else {
      var response = await fetch(source, { cache: "force-cache" });
      if (!response.ok) throw new Error("cannot load validation engine");
      if (WebAssembly.compileStreaming) {
        module = await WebAssembly.compileStreaming(response.clone()).catch(function () {
          return response.arrayBuffer().then(function (buf) { return WebAssembly.compile(buf); });
        });
      } else {
        module = await WebAssembly.compile(await response.arrayBuffer());
      }
    }
    return create(module);
  }

  function fromBase64(text) {
    var binary = atob(text);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  }

  root.LynCore = { load: load, fromBase64: fromBase64 };
})(typeof globalThis !== "undefined" ? globalThis : this);
