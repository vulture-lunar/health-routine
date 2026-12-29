const config = SAJU_PAGE;
const titleEl = document.getElementById("page-title");
titleEl.textContent = config.title;
const handleEl = document.querySelector(".profile-handle");
if (handleEl) handleEl.textContent = config.handle || "";
document.title = `${config.title} | 궁금했던 내 운명의 이야기`;
document.getElementById("footer-title").textContent = config.title;
document.getElementById("footer-copyright").textContent = `© ${config.title}`;
document.getElementById("page-description").textContent = config.description;
const introEl = document.getElementById("page-intro");
introEl.replaceChildren();
config.intro.forEach((line, index) => {
  if (index) introEl.append(document.createElement("br"));
  introEl.append(document.createTextNode(line));
});
if (config.avatar) {
  const avatar = document.getElementById("profile-avatar");
  avatar.src = config.avatar;
  avatar.alt = `${config.title} 프로필`;
  avatar.hidden = false;
  document.getElementById("profile-mark").hidden = true;
}
const listEl = document.getElementById("reading-list");
const allowHoverAnimation = matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)");
config.readings.forEach(reading => {
  const row = document.createElement("div");
  row.className = "link-row";
  const link = document.createElement("a");
  link.className = "card product-link";
  link.dataset.trackLink = `fortune-product-${reading.id}`;
  link.dataset.trackName = reading.title;
  link.href = campaignProductUrl(reading.url, "fortune", reading.id);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `${reading.title} 보기 (새 탭)`);
  const img = document.createElement("img");
  img.className = "routine-thumb";
  img.src = reading.image;
  img.alt = reading.imageAlt || "";
  img.width = 64;
  img.height = 64;
  img.loading = "lazy";
  const copy = document.createElement("span");
  copy.className = "link-copy";
  const heading = document.createElement("strong");
  heading.className = "link-effect";
  heading.textContent = reading.title;
  const description = document.createElement("span");
  description.className = "link-detail";
  description.textContent = reading.description;
  copy.append(heading, description);
  const media = document.createElement("span");
  media.className = "reading-media";
  media.append(img);
  if (reading.hoverGif) {
    const animation = document.createElement("img");
    animation.className = "routine-thumb reading-animation";
    animation.alt = "";
    animation.hidden = true;
    const stopAnimation = () => {
      animation.hidden = true;
      animation.removeAttribute("src");
    };
    animation.addEventListener("load", () => {
      if (animation.hasAttribute("src")) animation.hidden = false;
    });
    animation.addEventListener("error", stopAnimation);
    link.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && allowHoverAnimation.matches) animation.src = reading.hoverGif;
    });
    link.addEventListener("pointerleave", stopAnimation);
    allowHoverAnimation.addEventListener("change", () => {
      if (!allowHoverAnimation.matches) stopAnimation();
    });
    media.append(animation);
  }
  link.append(media, copy);
  const share = document.createElement("button");
  share.type = "button";
  share.className = "link-share";
  share.setAttribute("aria-label", `${reading.title} 링크 공유`);
  share.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg>';
  share.addEventListener("click", () => shareLink(reading.title, campaignProductUrl(reading.url, "fortune", reading.id)));
  row.append(link, share);
  listEl.append(row);
});
const menu = document.querySelector(".channel-menu");
menu.addEventListener("click", event => { if (event.target.closest("a")) menu.open = false; });
document.addEventListener("click", event => { if (!menu.contains(event.target)) menu.open = false; });
menu.addEventListener("keydown", event => {
  if (event.key === "Escape") { menu.open = false; menu.querySelector("summary").focus(); }
});
const shareDialog = document.getElementById("share-dialog");
const shareUrl = document.getElementById("share-url");
const shareStatus = document.getElementById("share-status");
async function shareLink(title, url) {
  if (navigator.share) {
    try { await navigator.share({title, url}); return; }
    catch (error) { if (error.name === "AbortError") return; }
  }
  shareUrl.value = url;
  shareStatus.textContent = "주소를 복사해서 공유해 주세요.";
  if (!shareDialog.open) shareDialog.showModal();
}
document.querySelector(".profile-share").addEventListener("click", () => {
  const url = new URL(location.href);
  url.search = "";
  url.hash = "";
  shareLink(config.title, url.href);
});
document.getElementById("share-close").addEventListener("click", () => shareDialog.close());
shareDialog.addEventListener("click", event => { if (event.target === shareDialog) shareDialog.close(); });
document.getElementById("share-copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(shareUrl.value); shareStatus.textContent = "링크를 복사했어요."; }
  catch { shareUrl.focus(); shareUrl.select(); shareStatus.textContent = "선택된 주소를 복사해 주세요."; }
});
