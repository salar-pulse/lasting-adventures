const openButton = document.querySelector("[data-guide-open]");
const slot = document.querySelector("#la-guide");
const template = document.querySelector("#la-guide-open");
const turns = [];
let pending = false;

function setOpen(open) {
  document.documentElement.dataset.guide = open ? "open" : "closed";
  window.localStorage.setItem("la-guide", open ? "open" : "closed");
  if (!slot || !openButton) return;
  if (open) {
    openButton.hidden = true;
    slot.hidden = false;
    slot.className = "sticky top-[var(--site-header,5rem)] z-30 flex h-[calc(100dvh-var(--site-header,5rem))] w-full min-w-0 max-w-full shrink-0 flex-col overflow-hidden border-l border-line bg-card lg:w-[22rem]";
    if (!slot.firstElementChild && template) {
      slot.append(template.content.cloneNode(true));
      bind();
    }
  } else {
    openButton.hidden = false;
    slot.hidden = true;
  }
}

function log() {
  const box = slot?.querySelector("[data-guide-log]");
  if (!box) return;
  box.innerHTML = "";
  if (!turns.length) {
    const intro = document.createElement("p");
    intro.className = "text-sm leading-relaxed text-muted";
    intro.textContent = "Tell the guide who is going and what you want. It uses the published trips and pages, then puts a booking button on the ones that fit.";
    box.append(intro);
  }
  turns.forEach((turn) => {
    if (turn.role === "user") {
      const line = document.createElement("p");
      line.className = "break-words text-sm font-semibold text-ink";
      line.textContent = turn.text;
      box.append(line);
      return;
    }
    const wrap = document.createElement("div");
    wrap.className = "space-y-3";
    const reply = document.createElement("p");
    reply.className = "whitespace-pre-wrap break-words text-sm leading-relaxed";
    reply.textContent = turn.text;
    wrap.append(reply);
    (turn.picks || []).forEach((pick) => {
      const card = document.createElement("article");
      card.className = "rounded-2xl border border-line bg-paper p-3";
      const title = document.createElement("a");
      title.href = pick.path;
      title.className = "font-serif text-lg leading-tight text-forest hover:underline";
      title.textContent = pick.name;
      const detail = document.createElement("p");
      detail.className = "mt-1 text-xs uppercase tracking-[0.12em] text-muted";
      detail.textContent = pick.detail;
      const why = document.createElement("p");
      why.className = "mt-2 text-sm leading-relaxed";
      why.textContent = pick.why;
      const price = document.createElement("p");
      price.className = "mt-2 font-serif text-2xl text-forest";
      price.textContent = `${pick.price} ${pick.priceNote}`;
      card.append(title, detail, why, price);
      const options = pick.xolaOptions?.length ? pick.xolaOptions : pick.xolaId ? [{ id: pick.xolaId, label: "" }] : [];
      if (options.length) {
        options.forEach((option) => {
          const root = document.createElement("div");
          root.className = "xola-checkout xola-custom mt-3";
          root.dataset.seller = window.laGuide?.seller || "";
          root.dataset.experience = option.id;
          root.dataset.version = "2";
          const button = document.createElement("button");
          button.type = "button";
          button.className = "flex w-full items-center justify-center rounded-full bg-gold px-3 py-2 text-sm font-semibold text-ink";
          button.textContent = option.label ? `Book ${option.label}` : "See dates & book";
          root.append(button);
          card.append(root);
        });
      } else if (pick.requestHref) {
        const link = document.createElement("a");
        link.href = pick.requestHref;
        link.className = "mt-3 flex items-center justify-center rounded-full bg-gold px-3 py-2 text-sm font-semibold text-ink";
        link.textContent = "See dates & book";
        card.append(link);
      }
      wrap.append(card);
    });
    box.append(wrap);
  });
  if (pending) {
    const wait = document.createElement("p");
    wait.className = "text-sm text-muted";
    wait.textContent = "Reading the catalog…";
    box.append(wait);
  }
  box.scrollTop = box.scrollHeight;
}

async function ask(text) {
  const question = text.trim();
  if (!question || pending) return;
  turns.push({ role: "user", text: question });
  pending = true;
  log();
  const notes = slot?.querySelector("[data-guide-notes]");
  try {
    const response = await fetch(window.laGuide.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        page: window.laGuide.page || "/",
        notes: notes && !notes.hidden ? notes.value : "",
        messages: turns.map((turn) => ({ role: turn.role === "guide" ? "assistant" : "user", content: turn.text })),
      }),
    });
    const payload = await response.json();
    if (!response.ok || !payload.reply) {
      turns.pop();
      const input = slot?.querySelector("[data-guide-input]");
      if (input) input.value = question;
      const error = document.createElement("p");
      error.className = "text-sm text-clay";
      error.textContent = payload.error || "The guide could not answer just now.";
      pending = false;
      log();
      slot?.querySelector("[data-guide-log]")?.append(error);
      return;
    }
    turns.push({ role: "guide", text: payload.reply, picks: payload.picks || [] });
  } catch {
    turns.pop();
    pending = false;
    log();
    return;
  }
  pending = false;
  log();
}

function bind() {
  slot?.querySelector("[data-guide-close]")?.addEventListener("click", () => setOpen(false));
  slot?.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = slot.querySelector("[data-guide-input]");
      const notes = slot.querySelector("[data-guide-notes]");
      if (input) input.value = button.getAttribute("data-prompt") || "";
      if (notes) notes.hidden = !button.hasAttribute("data-notes");
    });
  });
  slot?.querySelector("[data-guide-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = slot.querySelector("[data-guide-input]");
    const value = input?.value || "";
    if (input) input.value = "";
    ask(value);
  });
}

openButton?.addEventListener("click", () => setOpen(true));
setOpen(window.localStorage.getItem("la-guide") === "open");
