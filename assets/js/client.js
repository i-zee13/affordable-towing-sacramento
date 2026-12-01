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
        panel.style.height = panel.scrollHeight + "px";
        panel.offsetHeight;
        panel.style.height = "0px";
        var onClose = function (ev) {
          if (ev.propertyName !== "height") return;
          panel.removeEventListener("transitionend", onClose);
          details.removeAttribute("open");
          details.classList.remove("is-animating");
          resolve();
        };
        panel.addEventListener("transitionend", onClose);
      });
    }

    function openDetails(details) {
      var panel = details.querySelector(".atr-faq-answer");
      if (!panel) return;
      if (reduceMotion) {
        details.setAttribute("open", "");
        panel.style.height = "auto";
        return;
      }
      details.classList.add("is-animating");
      details.setAttribute("open", "");
      panel.style.height = "0px";
      panel.offsetHeight;
      panel.style.height = panel.scrollHeight + "px";
      var onOpen = function (ev) {
        if (ev.propertyName !== "height") return;
        panel.removeEventListener("transitionend", onOpen);
        panel.style.height = "auto";
        details.classList.remove("is-animating");
      };
      panel.addEventListener("transitionend", onOpen);
    }

    lists.forEach(function (list) {
      var items = list.querySelectorAll("details");
      items.forEach(function (details) {
        var summary = details.querySelector("summary");
        var panel = details.querySelector(".atr-faq-answer");
        if (!summary || !panel) return;
        // start closed (only one open allowed)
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
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
  );

  revealNodes.forEach(function (el) {
    io.observe(el);
  });
})();
