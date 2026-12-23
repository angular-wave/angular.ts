const sidebar = document.querySelector(".sidebar");
const toggle = sidebar.querySelector("button");
sidebar.classList.add("interactive");
toggle.addEventListener("click", () => {
  toggle.ariaExpanded = String(toggle.ariaExpanded !== "true");
});

// Keep every page reachable with scripts disabled. With scripts enabled,
// show the active section and let readers open others independently.
for (const list of sidebar.querySelectorAll("ul ul ul")) {
  const section = list.parentElement;
  const link = section.querySelector("a");
  const button = document.createElement("button");
  button.setAttribute("aria-label", "Toggle " + link.textContent);
  function expand(open) {
    button.ariaExpanded = String(open);
    list.hidden = !open;
  }
  expand(section.matches(".is-current, .is-ancestor"));
  button.addEventListener("click", () => expand(list.hidden));
  section.insertBefore(button, list);
}
const current = sidebar.querySelector("[aria-current=page]");
if (current && sidebar.scrollHeight > sidebar.clientHeight) {
  const offset =
    current.getBoundingClientRect().top - sidebar.getBoundingClientRect().top;
  if (offset > sidebar.clientHeight - 32)
    sidebar.scrollTop = offset - sidebar.clientHeight / 2;
}

const input = document.querySelector("input[type=search]");
// Terlan attaches its input listener after fetching the index. Replay a
// query entered during that fetch until it renders results or reports failure.
const results = input.form.querySelector("[data-terl-docs-search-results]");
let pending;
function checkQuery() {
  clearTimeout(pending);
  if (
    !input.value.trim() ||
    results.childElementCount ||
    input.form.dataset.searchState === "unavailable"
  )
    return;
  pending = setTimeout(() => {
    input.dispatchEvent(new Event("input"));
    checkQuery();
  }, 200);
}
input.form.addEventListener("input", checkQuery);
checkQuery();
input.addEventListener("keydown", (event) => {
  if (event.key === "Escape") input.blur();
});
input.form.addEventListener("submit", (event) => {
  event.preventDefault();
  input.form.querySelector("a")?.click();
});

for (const frame of document.querySelectorAll("iframe")) {
  function fit() {
    const body = frame.contentDocument?.body;
    if (!body) return;
    const observer = new ResizeObserver(() => {
      frame.style.height =
        Math.ceil(body.getBoundingClientRect().height + 34) + "px";
    });
    observer.observe(body);
  }
  frame.addEventListener("load", fit);
  if (
    frame.contentDocument?.URL !== "about:blank" &&
    frame.contentDocument?.readyState === "complete"
  )
    fit();
}
