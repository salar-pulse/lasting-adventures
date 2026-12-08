let loading = false;

function loadCheckout() {
  if (loading) return;
  loading = true;
  if (document.querySelector("script[data-xola-checkout]")) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://xola.com/checkout.js";
  script.dataset.xolaCheckout = "true";
  document.body.appendChild(script);
}

function openInDrawer(experienceId, seller) {
  const xola = window.xola;
  if (!xola?.checkout) return false;
  const mobile = xola.isMobile;
  const tablet = xola.isTablet;
  xola.isMobile = false;
  xola.isTablet = false;
  xola.checkout({ seller, experience: experienceId, type: "experience", version: 2 });
  xola.isMobile = mobile;
  xola.isTablet = tablet;
  return true;
}

function bind(root) {
  const button = root.querySelector("button");
  if (!button || button.dataset.bound) return;
  button.dataset.bound = "true";
  const experienceId = root.dataset.experience || "";
  const seller = root.dataset.seller || "";
  const unwrap = () => {
    root.querySelectorAll("a").forEach((anchor) => {
      const parent = anchor.parentElement;
      if (!parent) return;
      while (anchor.firstChild) parent.insertBefore(anchor.firstChild, anchor);
      anchor.remove();
    });
  };
  new MutationObserver(unwrap).observe(root, { childList: true, subtree: true });
  button.addEventListener(
    "click",
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (openInDrawer(experienceId, seller)) return;
      const started = Date.now();
      const timer = window.setInterval(() => {
        if (openInDrawer(experienceId, seller) || Date.now() - started > 8000) window.clearInterval(timer);
      }, 50);
    },
    true,
  );
}

function scan() {
  const roots = document.querySelectorAll(".xola-checkout");
  if (!roots.length) return;
  loadCheckout();
  roots.forEach(bind);
}

scan();
new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
