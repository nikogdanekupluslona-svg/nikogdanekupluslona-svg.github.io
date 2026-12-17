(function () {
  document.addEventListener("click", function (e) {
    var target = e.target;
    var link = target && target.closest ? target.closest("a") : null;
    if (!link || !link.href) return;
    if (link.href.indexOf("chromewebstore.google.com") === -1) return;
    if (typeof gtag !== "function") return;
    var campaign = "";
    try {
      campaign = new URL(link.href).searchParams.get("utm_campaign") || "";
    } catch (err) {}
    gtag("event", "chrome_store_click", {
      link_url: link.href,
      link_text: (link.textContent || "").replace(/\s+/g, " ").trim().slice(0, 100),
      campaign: campaign
    });
  });

  var btn = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var shot = document.getElementById("value-shot");
  var checks = document.getElementById("value-checks");
  if (shot && checks) {
    var items = checks.querySelectorAll("li");
    items.forEach(function (item) {
      item.addEventListener("click", function () {
        items.forEach(function (el) {
          el.classList.remove("is-active");
        });
        item.classList.add("is-active");
        var src = item.getAttribute("data-shot");
        var alt = item.getAttribute("data-alt");
        if (src) shot.src = src;
        if (alt) shot.alt = alt;
      });
      item.setAttribute("role", "button");
      item.setAttribute("tabindex", "0");
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.click();
        }
      });
    });
  }

  document.querySelectorAll(".faq-list details").forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      document.querySelectorAll(".faq-list details").forEach(function (other) {
        if (other !== d) other.open = false;
      });
    });
  });
})();

(function () {
  var menu = document.getElementById("site-nav");
  var menuButton = document.getElementById("nav-toggle");
  var languages = document.querySelector(".lang-switch");

  function closeMenu() {
    if (menu && menuButton) {
      menu.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  }
  document.addEventListener("click", function (event) {
    if (!event.target.closest("#nav-toggle")) closeMenu();
    if (languages && !languages.contains(event.target)) languages.open = false;
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (languages && languages.open) {
      languages.open = false;
      languages.querySelector("summary").focus();
    } else if (menu && menu.classList.contains("open")) {
      closeMenu();
      menuButton.focus();
    }
  });

  // Keep the side illustration visible on wide screens. On small screens
  // each control can be closed to return to the compact list.
  var items = document.querySelectorAll(".update-item");
  if (items.length) {
    var wide = window.matchMedia("(min-width: 801px)");
    items.forEach(function (item) {
      item.querySelector("summary").addEventListener("click", function (event) {
        if (item.open) {
          if (wide.matches) event.preventDefault();
          return;
        }
        items.forEach(function (other) { if (other !== item) other.open = false; });
        if (!wide.matches) {
          // Collapsing the previous example moves the next heading above the viewport.
          requestAnimationFrame(function () {
            if (item.open) item.scrollIntoView({ block: "start" });
          });
        }
      });
    });
    wide.addEventListener("change", function () {
      if (wide.matches && !document.querySelector(".update-item[open]")) items[0].open = true;
    });
  }
})();
