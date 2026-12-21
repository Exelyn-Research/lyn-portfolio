/* Apply the saved theme and template before the first paint. */
(function () {
  try {
    var stored = localStorage.getItem("lyn-portfolio:theme");
    if (stored !== "light" && stored !== "dark") {
      stored = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    document.documentElement.setAttribute("data-theme", stored);

    var params = new URLSearchParams(location.search);
    var requested = params.get("t");
    if (requested && /^[a-z]+$/.test(requested)) {
      document.documentElement.setAttribute("data-template", requested);
    }

    var shared = Boolean(params.get("id")) || /(?:^|[#&])p=/.test(location.hash);
    var edit = params.get("edit") === "1" || /(?:^|[&#])edit=1(?:&|$)/.test(location.hash);
    document.documentElement.setAttribute("data-mode", shared && !edit ? "public" : "studio");
  } catch (err) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
