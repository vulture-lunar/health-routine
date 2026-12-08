/* Shared link-page analytics. Use a dedicated project configured on the script tag. */
(() => {
  "use strict";
  const projectId = document.currentScript?.dataset.clarityProject;
  const page = document.currentScript?.dataset.linkPage;
  const names = { health: "백년탐구생활", fortune: "운명에디트" };
  if (!projectId || !names[page] || window.__linkPageAnalyticsStarted) return;
  // Keep local development and explicit browser privacy opt-outs out of the reports.
  if (location.hostname !== "vulture-lunar.github.io") return;
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === "1") return;
  window.__linkPageAnalyticsStarted = true;

  if (typeof window.clarity !== "function") {
    window.clarity = function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.clarity.ms/tag/${projectId}`;
    tag.dataset.linkClarity = "true";
    document.head.append(tag);
  }

  function record(command, ...values) {
    try { window.clarity(command, ...values); }
    catch { /* A blocked analytics provider must never interrupt a sales link. */ }
  }
  let journey = null;
  if (page === "fortune") {
    try {
      journey = sessionStorage.getItem("link-journey-v1");
      if (!/^[a-f0-9-]{36}$/.test(journey || "")) {
        journey = crypto.randomUUID();
        sessionStorage.setItem("link-journey-v1", journey);
      }
      record("identify", `lp-${journey}`);
    } catch { /* Campaign labels still work if browser storage is unavailable. */ }
  }
  record("set", "link_page", page);
  record("set", "link_page_name", names[page]);
  record("event", `링크_${names[page]}_방문`);

  function recordClick(event) {
    if (!event.isTrusted) return;
    if (event.type === "click" && event.button !== 0) return;
    if (event.type === "auxclick" && event.button !== 1) return;
    const link = event.target?.closest?.("a[data-track-link]");
    if (!link || !link.dataset.trackName) return;
    if (page === "fortune" && journey && link.dataset.trackLink.startsWith("fortune-product-")) {
      const destination = new URL(link.href);
      if (destination.hostname === "www.cheonsirok.co.kr") {
        destination.searchParams.set("lp_journey", journey);
        link.href = destination.href;
      }
    }
    record("set", "link_click_id", link.dataset.trackLink);
    record("event", `링크_${names[page]}_${link.dataset.trackName}_클릭`);
  }
  // Delegation also covers links rendered later inside product-detail dialogs.
  document.addEventListener("click", recordClick, { capture: true });
  document.addEventListener("auxclick", recordClick, { capture: true });
})();
