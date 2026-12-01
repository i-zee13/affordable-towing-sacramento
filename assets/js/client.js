(function () {
  // Theme preloader waits on window.load; external assets can hang it.
  function atrMarkLoaded() {
    document.body.classList.add("loaded");
  }
  if (document.readyState === "complete") atrMarkLoaded();
  else {
    window.addEventListener("load", atrMarkLoaded);
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(atrMarkLoaded, 600);
    });
  }
  setTimeout(atrMarkLoaded, 1800);

  var header = document.querySelector(".site-header");
  var topBtn = document.querySelector(".scroll-top-button");
  var lastY = window.scrollY || 0;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    var past = y > 80;
    var goingDown = y > lastY;

    document.body.classList.toggle("is-scrolled", past);

    if (header) {
      header.classList.toggle("colored", past);
      if (!past) {
        header.classList.remove("header-hidden");
      } else if (goingDown) {
        header.classList.remove("header-hidden");
      } else {
        header.classList.add("header-hidden");
      }
    }

    if (topBtn) {
      topBtn.classList.toggle("is-visible", y > 400);
    }

    lastY = y;
    ticking = false;
  }

  function requestTick() {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  onScroll();

  document.addEventListener("click", function (e) {
    var label = e.target.closest("a.atr-menu-label");
    if (!label) return;
    e.preventDefault();
  });

  var yearEl = document.getElementById("atr-footer-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  if (topBtn) {
    topBtn.addEventListener("click", function (e) {
      e.preventDefault();
      if (typeof yprmScrollTop === "function") {
        yprmScrollTop();
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  var fab = document.getElementById("atr-fab");
  var fabToggle = document.getElementById("atr-fab-toggle");
  var fabMenu = document.getElementById("atr-fab-menu");
  if (fab && fabToggle && fabMenu) {
    var fabCloseTimer = 0;
    function setFabOpen(open) {
      window.clearTimeout(fabCloseTimer);
      fabToggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        fabMenu.hidden = false;
        requestAnimationFrame(function () {
          fab.classList.add("is-open");
        });
      } else {
        fab.classList.remove("is-open");
        fabCloseTimer = window.setTimeout(function () {
          fabMenu.hidden = true;
        }, 220);
      }
    }
    fabToggle.addEventListener("click", function () {
      setFabOpen(!fab.classList.contains("is-open"));
    });
    document.addEventListener("click", function (e) {
      if (!fab.contains(e.target)) setFabOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setFabOpen(false);
    });
  }

  // Home FAQ form → mailto
  document.querySelectorAll(".atr-home-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var lines = [];
      data.forEach(function (value, key) {
        if (String(value).trim()) lines.push(key + ": " + value);
      });
      var subject = encodeURIComponent("Towing request from website");
      var body = encodeURIComponent(lines.join("\n"));
      window.location.href = "mailto:info@affordabletowingroadside.com?subject=" + subject + "&body=" + body;
    });
  });

  // FAQ accordion: slow open/close, one at a time
  (function initFaqAccordion() {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var lists = document.querySelectorAll(".atr-faq-list");
    var DURATION = 780;

    function afterHeight(panel, done) {
      var finished = false;
      var finish = function () {
        if (finished) return;
        finished = true;
        panel.removeEventListener("transitionend", onEnd);
        clearTimeout(timer);
        done();
      };
      var onEnd = function (ev) {
        if (ev.target !== panel || ev.propertyName !== "height") return;
        finish();
      };
      panel.addEventListener("transitionend", onEnd);
      var timer = setTimeout(finish, DURATION + 80);
    }

    function closeDetails(details, animate) {
      var panel = details.querySelector(".atr-faq-answer");
      if (!panel || !details.open) return Promise.resolve();
      if (!animate || reduceMotion) {
        details.removeAttribute("open");
        panel.style.height = "0px";
        details.classList.remove("is-animating");
        return Promise.resolve();
      }
      return new Promise(function (resolve) {
        details.classList.add("is-animating");
        var start = panel.scrollHeight;
        panel.style.height = start + "px";
        panel.offsetHeight;
        requestAnimationFrame(function () {
          panel.style.height = "0px";
          afterHeight(panel, function () {
            details.removeAttribute("open");
            details.classList.remove("is-animating");
            resolve();
          });
        });
      });
    }

    function openDetails(details) {
      var panel = details.querySelector(".atr-faq-answer");
      if (!panel) return Promise.resolve();
      if (reduceMotion) {
        details.setAttribute("open", "");
        panel.style.height = "auto";
        return Promise.resolve();
      }
      return new Promise(function (resolve) {
        details.classList.add("is-animating");
        details.setAttribute("open", "");
        panel.style.height = "0px";
        panel.offsetHeight;
        requestAnimationFrame(function () {
          panel.style.height = panel.scrollHeight + "px";
          afterHeight(panel, function () {
            panel.style.height = "auto";
            details.classList.remove("is-animating");
            resolve();
          });
        });
      });
    }

    lists.forEach(function (list) {
      var items = list.querySelectorAll("details");
      var preferOpen = list.classList.contains("atr-faq-list-orange")
        ? list.querySelector("details[open]") || items[0]
        : null;
      items.forEach(function (details) {
        var summary = details.querySelector("summary");
        var panel = details.querySelector(".atr-faq-answer");
        if (!summary || !panel) return;
        details.removeAttribute("open");
        panel.style.height = "0px";

        summary.addEventListener("click", function (e) {
          e.preventDefault();
          if (details.classList.contains("is-animating")) return;
          if (details.open) {
            closeDetails(details, true);
            return;
          }
          var closers = [];
          items.forEach(function (other) {
            if (other !== details && other.open) closers.push(closeDetails(other, true));
          });
          Promise.all(closers).then(function () {
            openDetails(details);
          });
        });
      });
      if (preferOpen) openDetails(preferOpen);
    });
  })();

  // Scroll reveal / zoom effects
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  var revealNodes = [];

  function mark(el, cls, delayIdx) {
    if (!el || el.classList.contains("atr-reveal") || el.classList.contains("atr-reveal-zoom") || el.classList.contains("atr-reveal-left")) {
      return;
    }
    el.classList.add(cls || "atr-reveal");
    if (typeof delayIdx === "number" && delayIdx > 0) {
      el.classList.add("atr-reveal-delay-" + Math.min(delayIdx, 5));
    }
    revealNodes.push(el);
  }

  document.querySelectorAll(".pt-heading, .elementor-widget-pt-heading, .elementor-widget-heading").forEach(function (el, i) {
    mark(el, "atr-reveal", i % 3);
  });
  document.querySelectorAll(".elementor-widget-text-editor, .pt-progress-bar, .pt-testimonial, .pt-rating-wrapper").forEach(function (el) {
    mark(el, "atr-reveal");
  });
  document.querySelectorAll(".pt-services .pt-service").forEach(function (el, i) {
    mark(el, "atr-reveal", (i % 5) + 1);
  });
  document.querySelectorAll(".pt-icon-boxes .pt-icon-box").forEach(function (el, i) {
    mark(el, "atr-reveal", (i % 4) + 1);
  });
  document.querySelectorAll(".atr-area-item").forEach(function (el, i) {
    mark(el, "atr-reveal", (i % 5) + 1);
  });
  document.querySelectorAll(".elementor-widget-image, .pt-video-image, .has-top-left-corner-02, .has-bottom-right-corner-01").forEach(function (el, i) {
    mark(el, i % 2 === 0 ? "atr-reveal-zoom" : "atr-reveal");
    el.classList.add("atr-zoom-img");
  });
  document.querySelectorAll(".elementor-element-b05721c").forEach(function (el) {
    mark(el, "atr-reveal-left");
  });
  document.querySelectorAll(".elementor-element-5cd6781, .elementor-element-c117e50").forEach(function (el) {
    mark(el, "atr-reveal-right");
  });

  document
    .querySelectorAll(".atr-reveal, .atr-reveal-left, .atr-reveal-right, .atr-reveal-zoom")
    .forEach(function (el) {
      if (revealNodes.indexOf(el) === -1) revealNodes.push(el);
    });

  if (!("IntersectionObserver" in window) || !revealNodes.length) {
    revealNodes.forEach(function (el) {
      el.classList.add("is-inview");
    });
    return;
  }

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );

  revealNodes.forEach(function (el) {
    io.observe(el);
  });
})();
