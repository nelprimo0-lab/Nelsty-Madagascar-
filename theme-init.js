/* Applique le thème avant l'affichage pour éviter un flash de couleur. */
(function () {
  var t = null;
  try { t = localStorage.getItem("nelsty-theme"); } catch (e) {}
  if (t !== "dark" && t !== "light") {
    t = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.setAttribute("data-theme", t);
})();
