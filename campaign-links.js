/* Public campaign labels only; never include customer or order information in URLs. */
(() => {
  "use strict";
  window.campaignProductUrl = (value, page, product) => {
    const url = new URL(value);
    const permitted = page === "fortune" ? ["www.cheonsirok.co.kr"] : ["www.vitalitypotion.co.kr", "vitalitypotion.co.kr", "corevital.co.kr", "www.corevital.co.kr"];
    if (!permitted.includes(url.hostname) && !(page === "health" && url.hostname === "smartstore.naver.com" && url.pathname.startsWith("/corevital/"))) return value;
    url.searchParams.set("utm_source", page === "fortune" ? "destiny_edit" : "baeknyeon");
    url.searchParams.set("utm_medium", "link_in_bio");
    url.searchParams.set("utm_campaign", page === "fortune" ? "destiny_edit_saju" : "baeknyeon_health");
    url.searchParams.set("utm_content", String(product));
    return url.href;
  };
})();
