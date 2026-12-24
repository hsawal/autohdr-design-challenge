// The editor, sample tools and feed replace their controls as you navigate.
// Listen once outside all three views. Ordinary gallery limits use native disabled.
(() => {
  const hint = document.getElementById("demo-hint");
  const control = target => target?.closest?.('[aria-disabled="true"]');
  let active;
  let timer;

  function hide() {
    clearTimeout(timer);
    if (!active) return;
    if (active.getAttribute("aria-describedby") === hint.id) active.removeAttribute("aria-describedby");
    hint.hidden = true;
    active = null;
  }

  function show(button, temporary = false) {
    if (!button) return;
    hide();
    active = button;
    // A control can name its own reason, for example "More themes soon".
    hint.textContent = button.getAttribute("data-hint") || "Not available yet";
    if (!button.hasAttribute("aria-describedby")) button.setAttribute("aria-describedby", hint.id);
    hint.hidden = false;
    const box = button.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = hint;
    const left = box.left + (box.width - width) / 2;
    const above = box.top - height - 8;
    const top = above >= 12 ? above : box.bottom + 8;
    hint.style.left = Math.max(12, Math.min(innerWidth - width - 12, left)) + "px";
    hint.style.top = Math.max(12, Math.min(innerHeight - height - 12, top)) + "px";
    if (temporary) timer = setTimeout(hide, 2400);
  }

  document.addEventListener("pointerover", event => {
    const button = control(event.target);
    if (event.pointerType !== "touch" && button !== active) show(button);
  });
  document.addEventListener("pointerout", event => {
    if (event.pointerType !== "touch" && active && !active.contains(event.relatedTarget)) hide();
  });
  document.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) show(control(event.target));
  });
  document.addEventListener("focusout", event => {
    if (active === event.target) hide();
  });
  document.addEventListener("pointerdown", event => {
    if (!control(event.target)) hide();
  }, true);
  document.addEventListener("click", event => {
    const button = control(event.target);
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    show(button, event.pointerType === "touch" || !button.matches(":hover, :focus-visible"));
  }, true);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && active) {
      event.stopPropagation();
      hide();
    }
  }, true);
  window.addEventListener("scroll", hide, true);
  window.addEventListener("resize", hide);
  window.addEventListener("hashchange", hide);
  window.addEventListener("blur", hide);
})();
