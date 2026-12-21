/* Apply the stored theme before the first paint so the page never flashes. */
(function () {
  try {
    var stored = localStorage.getItem("lyn-portfolio:theme");
    if (stored !== "light" && stored !== "dark") {
      stored = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    document.documentElement.setAttribute("data-theme", stored);
  } catch (err) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
