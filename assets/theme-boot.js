/* Apply the saved theme and template before the first paint. */
(function () {
  try {
    var stored = localStorage.getItem("lyn-portfolio:theme");
    if (stored !== "light" && stored !== "dark") {
      stored = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    document.documentElement.setAttribute("data-theme", stored);

    var requested = new URLSearchParams(location.search).get("t");
    if (requested && /^[a-z]+$/.test(requested)) {
      document.documentElement.setAttribute("data-template", requested);
    }
  } catch (err) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
