const root = document.documentElement;
const toggle = document.querySelector("#theme");
const share = document.querySelector("#share");
const dialog = document.querySelector("dialog");
const copy = document.querySelector("#copy");
const url = document.querySelector('link[rel="canonical"]').href;

function syncTheme() {
  toggle.setAttribute("aria-pressed", String(root.dataset.theme === "dark"));
}
syncTheme();
toggle.hidden = share.hidden = false;
toggle.onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  syncTheme();
  try {
    localStorage.setItem("profile-theme", root.dataset.theme);
  } catch {}
};

document.querySelector("#qr").onclick = (event) => {
  if (!dialog.showModal) return;
  event.preventDefault();
  dialog.showModal();
};
share.onclick = async () => {
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  dialog.showModal();
};
dialog.onclick = (event) => {
  if (event.target === dialog) dialog.close();
};
dialog.onclose = () => { copy.textContent = "Copy link"; };
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(url);
    copy.textContent = "Copied!";
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(dialog.querySelector("p"));
    copy.textContent = "Select and copy the link above";
  }
};

// Send a source tag or hostname only, never the incoming URL or query string.
const tag = new URLSearchParams(location.search).get("utm_source") || "";
const source = /^[a-z0-9_-]{1,32}$/i.test(tag)
  ? tag
  : (document.referrer ? new URL(document.referrer).hostname : "");
function count(event) {
  const link = event.target.closest("a[data-id]");
  if (!link || event.button > 1) return;
  fetch("/me/count.php", {
    method: "POST",
    headers: { "X-Profile-Click": "1" },
    credentials: "omit",
    body: new URLSearchParams({ id: link.dataset.id, source: source.slice(0, 255) }),
    keepalive: true,
  }).catch(() => {});
}
document.addEventListener("click", count);
document.addEventListener("auxclick", count);
