// Apply before the stylesheet loads, including when opening index.html offline.
const appearance = (() => {
  const key = "astrmira-theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const isMode = value => value === "light" || value === "dark";
  let preference = new URLSearchParams(location.search).get("theme");
  if (!isMode(preference)) {
    try { preference = localStorage.getItem(key) } catch { /* Storage can be disabled. */ }
  }
  function apply() {
    const mode = isMode(preference) ? preference : system.matches ? "dark" : "light";
    document.documentElement.dataset.theme = mode;
    document.querySelector('meta[name="theme-color"]').content = mode === "dark" ? "#080e17" : "#fafaf8";
    const button = document.getElementById("theme");
    if (button) describe(button);
  }
  function describe(button) {
    const dark = document.documentElement.dataset.theme === "dark";
    const label = document.documentElement.lang === "en"
      ? (dark ? "Switch to light mode" : "Switch to dark mode")
      : (dark ? "切换到浅色模式" : "切换到暗色模式");
    button.setAttribute("aria-label", label);
    button.title = label;
  }
  function toggle() {
    preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    apply();
    try { localStorage.setItem(key, preference) } catch { /* Keep the choice in this tab. */ }
    const url = new URL(location.href);
    if (url.protocol !== "file:" && url.searchParams.has("theme")) {
      url.searchParams.set("theme", preference);
      history.replaceState(null, "", url);
    }
  }
  system.addEventListener("change", apply);
  apply();
  return button => {
    describe(button);
    button.onclick = toggle;
  };
})();
