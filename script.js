(function () {
  "use strict";

  // Year in the footer
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function closeMenu() {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  // Reveal sections as they scroll into view
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  // Highlight the menu link of the section on screen
  var links = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[href^='#']"));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);
  function markActive() {
    var y = window.scrollY + window.innerHeight * 0.35;
    var current = null;
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    links.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current && !a.classList.contains("nav-cta"));
    });
  }
  window.addEventListener("scroll", markActive, { passive: true });
  markActive();

  // Copy email
  var copyBtn = document.getElementById("copy-email");
  var note = document.getElementById("copy-note");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      function done(ok) {
        note.textContent = ok ? "Email copied: " + email : "Email: " + email;
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
      } else {
        var t = document.createElement("textarea");
        t.value = email;
        t.setAttribute("readonly", "");
        t.style.position = "fixed";
        t.style.opacity = "0";
        document.body.appendChild(t);
        t.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        document.body.removeChild(t);
        done(ok);
      }
    });
  }

  // Screenshot viewer
  var box = document.getElementById("lightbox");
  var img = document.getElementById("lb-img");
  var caption = document.getElementById("lb-caption");
  var count = document.getElementById("lb-count");
  var group = [];
  var index = 0;
  var opener = null;

  function shotsOf(name) {
    return Array.prototype.slice.call(document.querySelectorAll('.thumb[data-group="' + name + '"]'));
  }

  function show(i) {
    index = (i + group.length) % group.length;
    var item = group[index];
    img.src = item.getAttribute("data-src");
    img.alt = item.getAttribute("data-caption") || "";
    caption.textContent = item.getAttribute("data-caption") || "";
    count.textContent = (index + 1) + " / " + group.length;
    var single = group.length < 2;
    box.querySelector(".lb-prev").hidden = single;
    box.querySelector(".lb-next").hidden = single;
  }

  function open(name, i, from) {
    group = shotsOf(name);
    if (!group.length) return;
    opener = from || null;
    show(i);
    if (typeof box.showModal === "function") {
      box.showModal();
    } else {
      // Very old browsers: just open the picture
      window.open(group[index].getAttribute("data-src"), "_blank");
      return;
    }
    document.body.style.overflow = "hidden";
  }

  function close() {
    if (box.open) box.close();
  }

  if (box) {
    document.addEventListener("click", function (e) {
      var thumb = e.target.closest(".thumb[data-group]");
      if (thumb) {
        var name = thumb.getAttribute("data-group");
        open(name, shotsOf(name).indexOf(thumb), thumb);
        return;
      }
      var frame = e.target.closest("[data-open]");
      if (frame) open(frame.getAttribute("data-open"), parseInt(frame.getAttribute("data-index"), 10) || 0, frame);
    });

    box.addEventListener("click", function (e) {
      var action = e.target.closest("[data-lb]");
      if (action) {
        var a = action.getAttribute("data-lb");
        if (a === "close") close();
        else if (a === "prev") show(index - 1);
        else if (a === "next") show(index + 1);
        return;
      }
      // A click on the dark area around the picture closes it
      if (e.target === box || e.target.classList.contains("lightbox-inner")) close();
    });

    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
    });

    // Swipe on phones
    var startX = null;
    box.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });

    box.addEventListener("close", function () {
      document.body.style.overflow = "";
      img.removeAttribute("src");
      if (opener) opener.focus();
    });
  }
})();
