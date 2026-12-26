// Reign OS site menu: hover or click dropdowns on wide screens, an
// accordion panel on phones. Keyboard: Enter/Space opens, Escape closes,
// arrow keys move between links in an open menu.
(function () {
  var header = document.querySelector(".site-header");
  if (!header) return;
  var triggers = Array.prototype.slice.call(header.querySelectorAll("[data-menu-trigger]"));
  var toggle = header.querySelector(".menu-toggle");
  var panel = header.querySelector(".nav-main");
  var hoverable = window.matchMedia("(hover: hover) and (min-width: 901px)");
  var closeTimer = null;
  var hoverOpened = null; // a click right after hover-open keeps the menu open

  function menuFor(btn) { return document.getElementById(btn.getAttribute("aria-controls")); }
  function setOpen(btn, open) {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    menuFor(btn).hidden = !open;
  }
  function closeAll(except) { triggers.forEach(function (b) { if (b !== except) setOpen(b, false); }); }
  function links(btn) { return Array.prototype.slice.call(menuFor(btn).querySelectorAll("a")); }

  triggers.forEach(function (btn) {
    var item = btn.parentElement;
    btn.addEventListener("click", function () {
      var open = hoverOpened === btn || btn.getAttribute("aria-expanded") !== "true";
      hoverOpened = null;
      closeAll(btn);
      setOpen(btn, open);
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault(); closeAll(btn); setOpen(btn, true);
        var first = links(btn)[0]; if (first) first.focus();
      }
    });
    menuFor(btn).addEventListener("keydown", function (e) {
      var list = links(btn), i = list.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        var next = list[(i + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length];
        if (next) next.focus();
      }
    });
    item.addEventListener("mouseenter", function () {
      if (!hoverable.matches) return;
      clearTimeout(closeTimer); closeAll(btn);
      if (btn.getAttribute("aria-expanded") !== "true") { setOpen(btn, true); hoverOpened = btn; }
    });
    item.addEventListener("mouseleave", function () {
      if (!hoverable.matches) return;
      hoverOpened = null;
      closeTimer = setTimeout(function () { setOpen(btn, false); }, 180);
    });
    item.addEventListener("focusout", function (e) {
      if (!item.contains(e.relatedTarget)) setOpen(btn, false);
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var open = triggers.filter(function (b) { return b.getAttribute("aria-expanded") === "true"; })[0];
    closeAll();
    if (open) open.focus();
    else if (toggle && toggle.getAttribute("aria-expanded") === "true") { setPanel(false); toggle.focus(); }
  });
  document.addEventListener("click", function (e) { if (!header.contains(e.target)) closeAll(); });

  function setPanel(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    panel.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    if (!open) closeAll();
  }
  if (toggle && panel) {
    toggle.addEventListener("click", function () { setPanel(toggle.getAttribute("aria-expanded") !== "true"); });
    panel.addEventListener("click", function (e) { if (e.target.closest("a")) setPanel(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 900) setPanel(false); });
  }
})();
