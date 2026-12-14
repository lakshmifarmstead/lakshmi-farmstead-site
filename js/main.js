/* ==========================================================================
   Lakshmi Farmstead (v2) - Main Interactive Scripts
   1. Mobile Menu & Mouse-Move Hero Parallax
   2. Farmhouse Crossfade Carousel
   3. Dynamic YouTube Feed ("Stories from the Land")
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  /* ------------------------------------------------------------------------
     1. Mobile Navigation Toggle & Hero Parallax
     ------------------------------------------------------------------------ */
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = document.querySelector(".hero-parallax");
  var bgLayer = document.querySelector(".hero-bg-layer");

  if (hero && bgLayer && !prefersReducedMotion) {
    hero.addEventListener("mousemove", function (event) {
      var rect = hero.getBoundingClientRect();
      var relX = (event.clientX - rect.left) / rect.width - 0.5;
      var relY = (event.clientY - rect.top) / rect.height - 0.5;
      var moveX = relX * -18;
      var moveY = relY * -12;
      bgLayer.style.transform = "translate3d(" + moveX.toFixed(1) + "px, " + moveY.toFixed(1) + "px, 0) scale(1.06)";
    });

    hero.addEventListener("mouseleave", function () {
      bgLayer.style.transform = "translate3d(0, 0, 0) scale(1.06)";
    });
  }

  /* ------------------------------------------------------------------------
     2. Farmhouse Photo Gallery Carousel
     ------------------------------------------------------------------------ */
  var carousels = document.querySelectorAll(".stay-carousel");

  carousels.forEach(function (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll(".carousel-slide"));
    var prevBtn = carousel.querySelector(".carousel-prev");
    var nextBtn = carousel.querySelector(".carousel-next");
    var dotsWrap = carousel.querySelector(".carousel-dots");
    var counterEl = carousel.querySelector(".carousel-counter");
    var captionEl = carousel.querySelector(".carousel-caption-display");

    if (!slides.length) return;

    var current = 0;
    var timer = null;

    function pad(n) {
      return n < 10 ? "0" + n : "" + n;
    }

    if (dotsWrap) dotsWrap.innerHTML = "";

    var dots = slides.map(function (_, idx) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot" + (idx === 0 ? " is-active" : "");
      dot.setAttribute("aria-label", "Photo " + (idx + 1));
      dot.addEventListener("click", function () {
        goTo(idx);
        restartAutoPlay();
      });
      if (dotsWrap) dotsWrap.appendChild(dot);
      return dot;
    });

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, idx) {
        slide.classList.toggle("is-active", idx === current);
      });
      dots.forEach(function (dot, idx) {
        dot.classList.toggle("is-active", idx === current);
      });
      if (counterEl) {
        counterEl.textContent = pad(current + 1) + " / " + pad(slides.length);
      }
      if (captionEl) {
        var cap = slides[current].querySelector(".carousel-caption");
        captionEl.textContent = cap ? cap.textContent : "";
      }
    }

    function startAutoPlay() {
      stopAutoPlay();
      timer = setInterval(function () {
        goTo(current + 1);
      }, 5000);
    }

    function stopAutoPlay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function restartAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goTo(current - 1);
        restartAutoPlay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goTo(current + 1);
        restartAutoPlay();
      });
    }

    var startX = 0;
    carousel.addEventListener("touchstart", function (e) {
      startX = e.changedTouches[0].clientX;
    }, { passive: true });

    carousel.addEventListener("touchend", function (e) {
      var diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 40) {
        goTo(diff < 0 ? current + 1 : current - 1);
        restartAutoPlay();
      }
    }, { passive: true });

    carousel.addEventListener("mouseenter", stopAutoPlay);
    carousel.addEventListener("mouseleave", startAutoPlay);

    goTo(0);
    startAutoPlay();
  });

  /* ------------------------------------------------------------------------
     3. Dynamic YouTube Feed ("Stories from the Land")
     ------------------------------------------------------------------------ */
  var grid = document.getElementById("youtube-stories-grid");
  if (!grid) return;

  var channelId = "UClKTHWEggpyD9PiQBjKZqlg"; // @lakshmifarmstead
  var maxItems = parseInt(grid.getAttribute("data-count"), 10) || 3;
  var rssUrl = "https://www.youtube.com/feeds/videos.xml?channel_id=" + channelId;
  var apiUrl = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent(rssUrl);

  function decodeHtml(str) {
    var txt = document.createElement("textarea");
    var prev = String(str || "");
    for (var i = 0; i < 3; i++) {
      txt.innerHTML = prev;
      var next = txt.value;
      if (next === prev) break;
      prev = next;
    }
    return prev;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function extractVideoId(item) {
    if (item.guid && item.guid.indexOf("yt:video:") === 0) {
      return item.guid.replace("yt:video:", "");
    }
    var match = (item.link || "").match(/(?:v=|\/shorts\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : "";
  }

  function detectCategory(title) {
    // Strip the channel suffix so "Farmstead" never causes false matches
    var clean = title
      .replace(/\|\s*.*farmstead.*$/i, "")
      .replace(/lakshmi farmstead/i, "");

    if (/\b(tree|trees|orchard|fruit|fruits|pruning|prune|durian|rambutan|mango|jackfruit|berry|berries|raspberry|mahkota|cherry|abiu|mulberry|nutmeg|guava|chamba|sapling)\b/i.test(clean)) {
      return "Our Trees";
    }
    if (/\b(vegetable|vegetables|garden|greens|okra|chilli|tomato|herb|herbs|shanku|butterfly pea|tea|harvest|kitchen)\b/i.test(clean)) {
      return "Vegetable Garden";
    }
    if (/\b(poultry|chicken|chickens|hen|hens|quail|egg|eggs|fish|pond|aquarium|livestock|duck|ducks)\b/i.test(clean)) {
      return "Poultry & Pond";
    }
    if (/\b(farmhouse|work from farm|stay|stays|veranda|trail|bicycle|retreat|guest)\b/i.test(clean)) {
      return "Farmhouse";
    }
    return "Farm Life";
  }

  function cleanTitle(rawTitle) {
    return decodeHtml(rawTitle)
      .replace(/<[^>]*>/g, "")
      .replace(/\s+#\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function cleanExcerpt(rawDesc) {
    var decoded = decodeHtml(rawDesc);
    var stripped = decoded
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<\/p>/gi, " ")
      .replace(/<[^>]*>/g, " ");
    var text = decodeHtml(stripped)
      .replace(/https?:\/\/\S+/g, "")
      .replace(/#\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length <= 135) return text;
    return text.slice(0, 135).replace(/\s+\S*$/, "") + "...";
  }

  function formatDate(pubDate) {
    var parsed = new Date(pubDate.replace(" ", "T") + "Z");
    if (isNaN(parsed.getTime())) return pubDate;
    return parsed.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  fetch(apiUrl)
    .then(function (response) {
      if (!response.ok) throw new Error("Feed request failed");
      return response.json();
    })
    .then(function (data) {
      if (!data || data.status !== "ok" || !Array.isArray(data.items) || !data.items.length) {
        return;
      }

      var items = data.items.slice(0, maxItems);
      var html = items.map(function (item) {
        var videoId = extractVideoId(item);
        var hdThumb = videoId
          ? "https://i.ytimg.com/vi/" + videoId + "/maxresdefault.jpg"
          : item.thumbnail;
        var fallbackThumb = videoId
          ? "https://i.ytimg.com/vi/" + videoId + "/mqdefault.jpg"
          : item.thumbnail;

        var title = cleanTitle(item.title || "Lakshmi Farmstead Update");
        var excerpt = cleanExcerpt(item.description || "");
        var isShort = (item.link || "").indexOf("/shorts/") !== -1 || /#shorts\b/i.test((item.title || "") + " " + (item.description || ""));
        var formatLabel = isShort ? "&#9656; Short" : "&#9656; Video";
        var category = detectCategory(title);
        var dateStr = formatDate(item.pubDate || "");
        var videoUrl = item.link || "https://www.youtube.com/@lakshmifarmstead";

        return (
          '<article class="card">' +
            '<a href="' + escapeHtml(videoUrl) + '" target="_blank" rel="noopener" class="card-media">' +
              '<img src="' + escapeHtml(hdThumb) + '" onerror="this.onerror=null;this.src=\'' + escapeHtml(fallbackThumb) + '\';" alt="' + escapeHtml(title) + '" class="card-img" loading="lazy">' +
              '<span class="badge-pill badge-cat">' + escapeHtml(category) + '</span>' +
              '<span class="badge-pill badge-type">' + formatLabel + '</span>' +
            '</a>' +
            '<div class="card-body">' +
              '<span class="card-date">' + escapeHtml(dateStr) + '</span>' +
              '<h3>' + escapeHtml(title) + '</h3>' +
              '<p>' + escapeHtml(excerpt) + '</p>' +
              '<a href="' + escapeHtml(videoUrl) + '" target="_blank" rel="noopener" class="card-link">Watch &amp; Read &rarr;</a>' +
            '</div>' +
          '</article>'
        );
      }).join("");

      grid.innerHTML = html;
    })
    .catch(function () {
      // Keeps the static fallback cards intact if offline or feed is unavailable
    });
});