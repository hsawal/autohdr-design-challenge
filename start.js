// ISO Room (iso) is the app. The starter editor bundle only serves the hidden #/design-system page.
// Old starter routes are rewritten inside the app (src/iso/router.js). This works in a downloaded kit too.
(() => {
  // Build version, written by build.cjs. Every bundle URL carries it so a stale cache cannot hide a change.
  const V = "d5b317d28d";
  // Direct opens of the extracted kit should match the guided preview.
  if (!location.hash && !location.search) history.replaceState(null, "", "#/feed");
  function view() {
    const hash = location.hash.split("?")[0];
    // ISO Room is the app. The starter's own screens stay for the design system page only.
    if (/^#\/design-system(?:\/|$)/.test(hash)) return "editor";
    return "iso";
  }
  const current = view();
  window.addEventListener("hashchange", () => {
    if (view() !== current) location.reload();
  });
  const template = document.getElementById("sample");
  template.remove();
  window.KIT = {};
  // The design system page shows ISO Room components too, so it loads iso.css before editor.css.
  const styles = ["assets/fonts/fonts.css", "editor-base.css", ...(current === "iso" ? ["iso.css"] : ["iso.css", "editor.css"])];
  for (const file of styles) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `${file}?v=${V}`;
    document.head.append(link);
  }
  const scripts = current === "editor" ? ["editor.js"] : ["data.js", "examples.js", "iso.js"];
  for (const file of scripts) {
    const script = document.createElement("script");
    script.async = false;
    script.src = `${file}?v=${V}`;
    document.head.append(script);
  }
})();
