// Remember the chosen theme (light or dark)
var saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
document.documentElement.setAttribute("data-theme", saved === "dark" ? "dark" : "light");

$(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Highlight the current page in the menu
  var page = location.pathname.split("/").pop() || "index.html";
  $("nav a").each(function () {
    if ($(this).attr("href") === page) $(this).addClass("active");
  });

  // Footer year
  $("#year").text(new Date().getFullYear());

  // Theme and menu buttons
  $("nav").append(
    '<button class="icon" id="theme" type="button" aria-label="Switch between light and dark mode"></button>' +
    '<button class="icon" id="menu" type="button" aria-label="Open menu" aria-expanded="false">&#9776;</button>'
  );
  function showTheme() {
    var dark = $("html").attr("data-theme") === "dark";
    $("#theme").html(dark ? "&#9728;" : "&#9790;");
  }
  showTheme();
  $("#theme").on("click", function () {
    var next = $("html").attr("data-theme") === "dark" ? "light" : "dark";
    $("html").attr("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    showTheme();
  });
  $("#menu").on("click", function () {
    var open = $("nav").toggleClass("open").hasClass("open");
    $(this).attr("aria-expanded", open);
  });

  // Scroll progress bar and back-to-top button
  $("body").prepend('<div id="progress"></div>');
  $("body").append('<button id="top" type="button" aria-label="Back to top">&uarr;</button>');
  $(window).on("scroll", function () {
    var y = $(window).scrollTop();
    var max = $(document).height() - $(window).height();
    $("#progress").css("width", (max > 0 ? (y / max) * 100 : 0) + "%");
    $("#top").toggleClass("show", y > 400);
  });
  $("#top").on("click", function () {
    $("html,body").animate({ scrollTop: 0 }, reduce ? 0 : 400);
  });

  // Reveal cards on scroll
  var seen = "IntersectionObserver" in window && !reduce;
  if (seen) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { $(en.target).addClass("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    $(".card, .entry").each(function () { $(this).addClass("reveal"); io.observe(this); });
  }

  // Count-up numbers on the home page
  function countUp(el) {
    var end = parseFloat($(el).data("count")), dec = $(el).data("dec") || 0;
    if (reduce) { $(el).text(end.toFixed(dec)); return; }
    $({ n: 0 }).animate({ n: end }, { duration: 1200, step: function (v) { $(el).text(v.toFixed(dec)); }, complete: function () { $(el).text(end.toFixed(dec)); } });
  }
  var counters = $("[data-count]");
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); }
        });
      }, { threshold: 0.6 });
      counters.each(function () { co.observe(this); });
    } else { counters.each(function () { countUp(this); }); }
  }

  // Typing effect in the hero
  var $typed = $("#typed");
  if ($typed.length) {
    var words = ["Computer Science student", "Java, C and Python learner", "Problem solver", "Aspiring web developer"];
    if (reduce) { $typed.text(words[0]); }
    else {
      var w = 0, c = 0, del = false;
      (function tick() {
        var word = words[w];
        c += del ? -1 : 1;
        $typed.text(word.substring(0, c));
        var wait = del ? 40 : 90;
        if (!del && c === word.length) { del = true; wait = 1400; }
        else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
        setTimeout(tick, wait);
      })();
    }
  }

  // Hero glow follows the mouse
  $(".hero").on("mousemove", function (e) {
    var r = this.getBoundingClientRect();
    this.style.setProperty("--mx", (e.clientX - r.left) + "px");
    this.style.setProperty("--my", (e.clientY - r.top) + "px");
  });

  // Project filter
  $(".chip").on("click", function () {
    var f = $(this).data("f");
    $(".chip").removeClass("active");
    $(this).addClass("active");
    $(".project").each(function () {
      $(this).toggleClass("hide", f !== "all" && $(this).data("cat") !== f);
    });
  });

  // Project details toggle
  $(".more-btn").on("click", function () {
    var open = $(this).next(".more").toggleClass("open").hasClass("open");
    $(this).attr("aria-expanded", open).text(open ? "Hide details" : "Show details");
  });

  // Contact form: live character counter
  var $text = $("#text");
  if ($text.length) {
    $text.after('<p class="count" id="count">0 / 500</p>');
    $text.on("input", function () { $("#count").text($text.val().length + " / 500"); });
    $("#name, #email, #text").on("input", function () { $("#e-" + this.id).text(""); });
  }

  // Contact form check
  $("#contact").on("submit", function (e) {
    e.preventDefault();
    var name = $.trim($("#name").val());
    var email = $.trim($("#email").val());
    var text = $.trim($("#text").val());
    var emailOk = /^\S+@\S+\.\S+$/.test(email);

    $("#e-name").text(name ? "" : "Please enter your name.");
    $("#e-email").text(emailOk ? "" : "Please enter a valid email.");
    $("#e-text").text(text ? "" : "Please write a message.");
    if (!name || !emailOk || !text) return;

    // GitHub Pages has no server, so open the visitor's email app
    location.href = "mailto:mohammed.24cs082@sode-edu.in?subject=" +
      encodeURIComponent("Message from " + name) +
      "&body=" + encodeURIComponent(text + "\n\n" + email);
    $("#msg").text("Thank you! Your email app should open now.");
  });
});
