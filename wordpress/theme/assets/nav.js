const header = document.querySelector("header");
const toggle = document.querySelector("[data-nav-toggle]");
const menu = document.querySelector("#mobile-nav");

function measure() {
  if (!header) return;
  document.documentElement.style.setProperty("--site-header", `${Math.ceil(header.getBoundingClientRect().height)}px`);
}

measure();
if (header && "ResizeObserver" in window) new ResizeObserver(measure).observe(header);

toggle?.addEventListener("click", () => {
  const open = menu?.hasAttribute("hidden");
  if (!menu) return;
  if (open) menu.removeAttribute("hidden");
  else menu.setAttribute("hidden", "");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  const label = toggle.querySelector(".sr-only");
  if (label) label.textContent = open ? "Close menu" : "Open menu";
  measure();
});
