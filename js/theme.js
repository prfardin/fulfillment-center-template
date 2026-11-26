let YoY = gsap.timeline(),
  tp2 = gsap.timeline(),
  mp = gsap.timeline(),
  loader = gsap.timeline({ defaults: { duration: 0.6 } }),
  image = $(".tm-loader"),
  parent = $("#slideshow .uk-slideshow-items > li"),
  minHeight = parent.height(),
  slideImages = $(".tm-slider-images > div"),
  slideItem = $("#slideshow .uk-slideshow-items > li"),
  tmSlider = $(".tm-slider-images"),
  pos = 0,
  wid = 0,
  active,
  i,
  _this,
  position,
  width,
  before,
  may = gsap.timeline({ defaults: { duration: 0.75 } }),
  j,
  ease,
  delay,
  p = $(".tm-slider-scrollspy"),
  p2 = $(".tm-scroll-scrollspy"),
  el,
  n,
  l,
  odd,
  nav = $("#slideshow .uk-slideshow-nav").parent(),
  line = $("<div />").addClass("line uk-visible@m"),
  util = UIkit.util;

YoY.pause();
tp2.pause();

$(".before-animation").html((i, html) => {
  return "<i>" + $.trim(html).split(" ").join("</i> <i>") + "</i>";
});

$("#slideshow .uk-slideshow-items").css("min-height", minHeight);

line.appendTo(nav);

let lineE = $(".line");

// --------------------------------------------------
// Direction
// --------------------------------------------------

function isRTL() {
  const roots = [document.documentElement, document.body].filter(Boolean);

  if (roots.some((element) => element.classList.contains("uk-dir-ltr"))) {
    return false;
  }

  if (roots.some((element) => element.classList.contains("uk-dir-rtl"))) {
    return true;
  }

  return (
    window.getComputedStyle(document.body || document.documentElement)
      .direction === "rtl"
  );
}

function horizontalDirection() {
  return isRTL() ? 1 : -1;
}

// --------------------------------------------------
// Slideshow Navigation Line
// --------------------------------------------------

function getLineMetrics($item) {
  // Use the actual link instead of the li.
  const item = $item.children("a").first()[0] || $item[0];

  const itemRect = item.getBoundingClientRect();

  // Use the actual offset parent of the animated line.
  const parent = line[0].offsetParent || nav[0];

  const parentRect = parent.getBoundingClientRect();

  const parentStyle = window.getComputedStyle(parent);

  const borderLeft = parseFloat(parentStyle.borderLeftWidth) || 0;
  const borderRight = parseFloat(parentStyle.borderRightWidth) || 0;

  return {
    left: isRTL()
      ? parentRect.right - borderRight - itemRect.right
      : itemRect.left - parentRect.left - borderLeft,

    width: itemRect.width,
  };
}

function setLinePosition(position) {
  line.css({
    left: isRTL() ? "auto" : position,
    right: isRTL() ? position : "auto",
  });
}

// --------------------------------------------------
// Scrollspy
// --------------------------------------------------

/*
let tmspy = $('.tm-scrollspy > *');

tmspy.each(function () {
    UIkit.parallax($(this), {
        y: '20,0',
        opacity: '0.2,1',
        viewport: '0.3',
        media: '@m'
    });
});


let tmspy2 = $('.tm-scrollspy-t > *');

tmspy2.each(function (e) {
    UIkit.parallax($(this), {
        opacity: '0.2,1',
        viewport: '0.3',
        media: '@m',
    });
});


let tmspy3 = $('.tm-scrollspy-o');

tmspy3.each(function (e) {
    UIkit.parallax($(this), {
        opacity: '0.2,1',
        viewport: '0.3',
        media: '@m',
    });
});
*/

// --------------------------------------------------
// Mouse Parallax
// --------------------------------------------------

function mouseAnim() {
  $(".uk-active .tm-mouse-parallax").each(function () {
    let index = $(this).parent().index(),
      _this = $(this),
      z = 1;

    const t = _this[0].getBoundingClientRect();

    if (index % 2 === 0) {
      z *= -1;
    }

    odd = index / 8;

    $(".uk-active").mousemove(function (e) {
      n = ((e.screenY - t.top) / t.height) * 2 - 0.5;

      l = ((e.screenX - t.left) / t.width) * 2 - 0.5;

      l = isRTL() ? l : 1 - l;

      gsap.to(_this, {
        duration: index + 1,
        x: 0.5 * (l - 1) * (odd + 1) * z * horizontalDirection(),
        y: 0.5 * n * (odd + 1) * z,
        ease: "power4.out",
      });
    });
  });
}

$(".uk-mouse-parallax").each(function (e) {
  let index = $(this).index(),
    z = 1,
    odd,
    _this = $(this),
    n,
    l;

  if (index % 2 === 0) {
    z *= -1;
  }

  odd = index / 8;

  $("#tm-top-b").mousemove(function (e) {
    const t = _this[0].getBoundingClientRect();

    const startX = isRTL() ? t.right : t.left;

    const rawL = ((e.screenX - startX) / t.width) * 2 - 0.5;

    n = ((e.screenY - t.top) / t.height) * 2 - 0.5;

    l = isRTL() ? rawL : -rawL - 1;

    gsap.to(_this, {
      duration: index + 1,
      xPercent: 0.9 * (l - 1) * (odd + 1) * z * horizontalDirection(),
      yPercent: 1.5 * n * (odd + 1) * z,
      ease: "power4.out",
    });
  });
});

// --------------------------------------------------
// UIkit Slideshows
// --------------------------------------------------

UIkit.slideshow("#slideshow", {
  animation: "fade",
  maxHeight: 612,
  ratio: false,
  velocity: 2750,
  autoplay: false,
  draggable: false,
});

UIkit.slideshow(".bottom-slideshow", {
  animation: "fade",
  maxHeight: 450,
  velocity: 2.75,
});

// --------------------------------------------------
// Before Item Show
// --------------------------------------------------

slideItem.on("beforeitemshow", function () {
  tmSlider.addClass("transition");

  active = $("#slideshow .uk-slideshow-nav > .uk-active");

  // Current active item metrics.
  const activeMetrics = getLineMetrics(active);

  pos = activeMetrics.left;
  wid = activeMetrics.width;

  setLinePosition(pos);

  line.css("width", wid);

  i = $(this).index();

  _this = $("#slideshow .uk-slideshow-nav > li").eq(i);

  // Target item metrics.
  const targetMetrics = getLineMetrics(_this);

  position = targetMetrics.left;

  width = targetMetrics.width;

  const lineSide = isRTL() ? "right" : "left";

  if (position >= pos) {
    lineE.animate(
      {
        width: position - pos + width,
      },
      500,
      function () {
        lineE.animate(
          {
            width: width,
            [lineSide]: position,
          },
          250,
        );
      },
    );
  } else {
    lineE.animate(
      {
        [lineSide]: position,
        width: pos - position + wid,
      },
      500,
      function () {
        lineE.animate(
          {
            width: width,
          },
          250,
        );
      },
    );
  }

  slideImages.eq(i).addClass("uk-active");

  before = slideItem.eq(i).find(".before-animation i");

  before.each(function () {
    may.fromTo(
      $(this),
      {
        x: (15 - $(this).index() / 10) * horizontalDirection(),
      },
      {
        opacity: 1,
        x: 0,
        delay: $(this).index() / 50 + 0.4,
        clearProps: "x",
      },
      $(this).index() / 50,
    );
  });

  slideImages.eq(i).addClass("active-in");
});

// --------------------------------------------------
// Item Shown
// --------------------------------------------------

slideItem.on("itemshown", function () {
  mouseAnim();

  slideImages.eq($(this).index()).removeClass("active-in active-out");

  tmSlider.removeClass("transition");
});

// --------------------------------------------------
// Before Item Hide
// --------------------------------------------------

slideItem.on("beforeitemhide", function () {
  i = $(this).index();

  may = gsap.timeline({
    defaults: {
      duration: 0.75,
    },
  });

  before = slideItem.eq(i).find(".before-animation i");

  before.each(function () {
    may
      .to(
        $(this),
        {
          opacity: 0,
          delay: $(this).index() / 50,
        },
        0,
      )
      .to(
        $(this),
        {
          duration: 1.25,
          x: (-15 - $(this).index()) * horizontalDirection(),
          ease: "power1.in",
          clearProps: "all",
        },
        0,
      );
  });

  slideImages.eq(i).addClass("active-out");
});

// --------------------------------------------------
// Item Hidden
// --------------------------------------------------

slideItem.on("itemhidden", function () {
  slideImages.eq($(this).index()).removeClass("active-out uk-active");
});

// --------------------------------------------------
// Bubble Animation
// --------------------------------------------------

$(".tm-scroll-scrollspy [class*='bubble-'] > *").each(function () {
  let index = $(this).index(),
    odd = index % 2 === 0 ? index : -index / index,
    _this = $(this);

  tp2.fromTo(
    _this,
    {
      x: 0,
      y: 0,
    },
    {
      duration: 3,
      x: odd * 7 * horizontalDirection(),
      y: -12,
      repeat: -1,
      yoyo: !0,
      ease: "sine.inOut",
    },
  );
});

// --------------------------------------------------
// UIkit Scrollspy
// --------------------------------------------------

UIkit.scrollspy(p, {
  repeat: true,
  cls: "",
});

UIkit.scrollspy(p2, {
  repeat: true,
  cls: "",
  hidden: false,
});

util.on(p, "inview", function () {
  $(".tm-slider-images .uk-active").addClass("active-in");

  // UIkit.slideshow('#slideshow').startAutoplay();
});

util.on(p, "outview", function () {
  $(".tm-slider-images .uk-active").removeClass("active-in");

  // UIkit.slideshow('#slideshow').stopAutoplay();
});

util.on(p2, "inview", function () {
  tp2.play();
});

util.on(p2, "outview", function () {
  tp2.pause();
});

// --------------------------------------------------
// Contact Form
// --------------------------------------------------

$("#contactForm").on("submit", function (event) {
  event.preventDefault();

  var formData = $(this).serialize();

  document.querySelectorAll(".s-button").forEach((button) => {
    button.classList.add("processing");
  });

  $.ajax({
    type: "POST",
    url: "sendmail.php",
    dataType: "json",
    data: formData,

    success: function (response) {
      setTimeout(function () {
        UIkit.notification({
          message: "<span uk-icon='icon: check'></span> ایمیل شما ارسال شد!",
          status: "success",
          pos: "top-right",
          timeout: 50000,
        });
      }, 3000);
    },

    error: function (xhr, status, error) {
      setTimeout(function () {
        UIkit.notification({
          message:
            "<span uk-icon='icon: warning'></span> مشکلی به وجود آمده لطفا مجددا تلاش کنید!",
          status: "warning",
          pos: "top-right",
          timeout: 50000,
        });

        document.querySelectorAll(".s-button").forEach((button) => {
          button.classList.remove("processing");
        });
      }, 3000);
    },
  });
});

// --------------------------------------------------
// Custom Select Menu
// --------------------------------------------------

$("select[data-menu]").each(function () {
  let select = $(this),
    options = select.find("option"),
    menu = $("<div />").addClass("select-menu"),
    button = $("<div />").addClass("button"),
    list = $("<ul />"),
    arrow = $("<em />").prependTo(button);

  options.each(function (i) {
    let option = $(this);

    list.append($("<li />").text(option.text()));
  });

  menu.css("--t", select.find(":selected").index() * -50 + "px");

  select.wrap(menu);

  button.append(list).insertAfter(select);

  list.clone().insertAfter(button);
});

$(document).on("click", ".select-menu", function (e) {
  let menu = $(this);

  if (!menu.hasClass("open")) {
    menu.addClass("open");
  }
});

$(document).on("click", ".select-menu > ul > li", function (e) {
  let li = $(this),
    menu = li.parent().parent(),
    select = menu.children("select"),
    selected = select.find("option:selected"),
    index = li.index();

  menu.css("--t", index * -50 + "px");

  selected.attr("selected", false);

  select.find("option").eq(index).attr("selected", true);

  menu.addClass(index > selected.index() ? "tilt-down" : "tilt-up");

  setTimeout(() => {
    menu.removeClass("open tilt-up tilt-down");
  }, 500);
});

$(document).click((e) => {
  e.stopPropagation();

  if ($(".select-menu").has(e.target).length === 0) {
    $(".select-menu").removeClass("open");
  }
});

// --------------------------------------------------
// Packages Hover
// --------------------------------------------------

$(".packages").mouseenter(function () {
  $(this).addClass("hovered");
});

$(".packages").mouseleave(function () {
  $(this).removeClass("hovered");
});

// --------------------------------------------------
// Header Sticky
// --------------------------------------------------

UIkit.sticky(".tm-header > div", {
  top: "#tm-top-a2",
  animation: "uk-animation-slide-top-medium",
  media: "@m",
  showOnUp: true,
});

// --------------------------------------------------
// Loader
// --------------------------------------------------

$(window).on("load", function () {
  image.addClass("fadeOut");

  setTimeout(function () {
    image.remove();
  }, 1000);
});
