(function (UIkit, util) {

    var $ = util.$,
        attr = util.attr,
        css = util.css,
        addClass = util.addClass;

    var selector = '.tm-header ~ [class*="uk-section"], .tm-header ~ * > [class*="uk-section"]';

    UIkit.component('header', {

        update: [

            {

                read: function (data) {

                    var section = $(selector);
                    var modifier = attr(section, 'tm-header-transparent');

                    if (!modifier || !section) {
                        return false;
                    }

                    data.prevHeight = this.height;
                    data.height = this.$el.offsetHeight;

                    var sticky = UIkit.getComponent($('[uk-sticky]', this.$el), 'sticky');
                    if (sticky) {

                        var dat = sticky.$options.data;
                        if (dat.animation !== 'uk-animation-slide-top') {
                            util.each({
                                animation: 'uk-animation-slide-top',
                                top: selector,
                                clsInactive: 'uk-navbar-transparent uk-' + modifier
                            }, function (value, key) {
                                dat[key] = sticky[key] = sticky.$props[key] = value;
                            });
                        }

                        sticky.$props.top = section.offsetHeight <= window.innerHeight
                            ? selector
                            : util.offset(section).top + 300;
                    }

                },

                write: function (data) {

                    if (!this.placeholder) {

                        var section = $(selector);
                        var modifier = attr(section, 'tm-header-transparent');

                        addClass(this.$el, 'tm-header-transparent');
                        addClass($('.tm-headerbar-top, .tm-headerbar-bottom'), 'uk-' + modifier);

                        this.placeholder = util.hasAttr(section, 'tm-header-transparent-placeholder')
                            && util.before($('[uk-grid]', section), '<div class="tm-header-placeholder uk-margin-remove-adjacent"></div>');

                        var navbar = $('[uk-navbar]', this.$el);
                        if (attr(navbar, 'dropbar-mode') === 'push') {
                            attr(navbar, 'dropbar-mode', 'slide');
                        }

                        if (!$('[uk-sticky]', this.$el)) {
                            addClass($('.uk-navbar-container', this.$el), 'uk-navbar-transparent uk-' + modifier);
                        }

                    }

                    if (this.placeholder && data.prevHeight !== data.height) {
                        css(this.placeholder, {height: data.height});
                    }
                },

                events: ['load', 'resize']

            }

        ]

    });

    if (util.isRtl) {

        var mixin = {

            init: function () {
                this.$props.pos = util.swap(this.$props.pos, 'left', 'right');
            }

        };

        UIkit.mixin(mixin, 'drop');
        UIkit.mixin(mixin, 'tooltip');

    }

})(UIkit, UIkit.util);

$(".tm-bubble").each(function () {
    let title = $(this).children(),
        create = $('<span/>',{"class": "bubble-point"}).append([
            $('<span/>',{ "class": "original before-animation",text: title.text()}),
            $('<span/>',{ "class": "bubble"}).append([
                $('<span/>',{ "class": "inner",text: title.text()}),
            ]),
        ])[0];
    title.removeClass()
        .addClass('uk-hidden');
    $(this).append(create);

    let bubbleContainer = create;
    let bubbleInner = $(create).find('.inner')[0];
    let bubbleOriginal = $(create).find('.original')[0];
    let bubble = $(create).find('.bubble')[0];
    let Yo = TweenMax;
    let loopAnimation = new TimelineLite();

    function ViewInit() {
        $(bubbleContainer).mousemove(function(e){
            const t = bubbleContainer.getBoundingClientRect(), n = e.clientX - t.right,
                l = e.clientY - t.top;
            stopLoopAnimation(), setPosition(n, l)
        });
        $(bubbleContainer).mouseleave(function(e){
            setPosition(void 0, void 0), startLoopAnimation()
        });
        setPosition(void 0, void 0, 0), startLoopAnimation();
    }

    function getDuration(e, t) {
        const n = bubble._gsTransform || {}, l = n.y || 0,
            i = Math.sqrt(Math.pow(e - (n.x || 0), 2) + Math.pow(t - l, 2));
        return [.004 * i, .011 * i, 1 / 0]
    }

    function setPosition(e, t, n) {
        null != e && null != t || ([e, t] = getInitialPosition()), null == n && (n = getDuration(e, t));
        const l = bubble.offsetWidth, i = bubble.offsetHeight;
        Yo.to(bubble, n[1], {
            x: e - .5 * l,
            y: t - .5 * i,
            ease: Power4.easeOut
        }), Yo.to(bubbleInner, n[1], {
            x: .5 * l - e,
            y: .5 * i - t - 5,
            ease: Power4.easeOut
        }), Yo.set(bubbleInner, {
            width: bubbleOriginal.offsetWidth + 1,
            height: bubbleOriginal.offsetHeight
        })
    }

    function getInitialPosition() {
        const e = bubbleOriginal.innerHTML,
            t = bubbleContainer.getBoundingClientRect(),
            n = ["<span>", bubbleOriginal.innerHTML.slice(0, 1), "</span>", bubbleOriginal.innerHTML.slice(1)].join("");
        bubbleOriginal.innerHTML = n;
        const l = bubbleOriginal.getElementsByTagName("span")[0].getBoundingClientRect(),
            i = l.right - t.right + .5 * l.width - 10, r = l.top - t.top + .5 * l.height - 16;
        return bubbleOriginal.innerHTML = e, [i, r]
    }

    function startLoopAnimation() {
        const e = bubble.offsetWidth, t = bubble.offsetHeight;
        let [n, l] = getInitialPosition();
        const i = getDuration(n, l)[0],
            r = [{x: n -= e / 2, y: l -= t / 2 - 5}, {x: n - 10, y: l - 10}, {x: n + 20, y: l}, {
                x: n + 15,
                y: l - 10
            }, {x: n + 10, y: l - 10}, {x: n, y: l}];
        loopAnimation.clear().to(bubble, i, {
            x: r[0].x,
            y: r[0].y,
            ease: Power0.easeNone
        }).to(bubbleInner, i, {
            x: -1 * r[0].x,
            y: -1 * r[0].y - 5,
            ease: Power0.easeNone
        }, 0).add((new TimelineLite()).to(bubble, 2 * (r.length - 2), {
            bezier: {
                curviness: 2,
                values: r
            }, ease: Power0.easeNone, repeat: -1
        }).to(bubbleInner, 2 * (r.length - 2), {
            bezier: {
                curviness: 2,
                values: r.map(e => ({x: -1 * e.x, y: -1 * e.y - 5}))
            }, ease: Power0.easeNone, repeat: -1
        }, 0))
    }

    function stopLoopAnimation() {
        loopAnimation.clear();
    }

    ViewInit()
});

let YoY = new TimelineMax();
$(".tm-bubble-background > span[class*='bubble-']").each(function () {
    let index = $(this).index();
    let odd = (index % 2 === 0 ) ? index : -index / index;
    let _this = $(this);
    YoY.fromTo(_this, index + 1, {x: 0, y: 0}, {
        x: odd * 7,
        y: -12,
        repeat: -1,
        yoyo: !0,
        ease: Sine.easeInOut,
    })
});

let tp2 = new TimelineMax();
$(".tm-scroll-scrollspy [class*='bubble-'] > *").each(function () {
    let index = $(this).index();
    let odd = (index % 2 === 0 ) ? index : -index / index;
    let _this = $(this);
    tp2.fromTo(_this, 3, {x: 0, y: 0}, {
        x: odd * 7,
        y: -12,
        repeat: -1,
        yoyo: !0,
        ease: Sine.easeInOut,
    })
});

let YoY2 = TweenMax;
$(".tm-monitor").each(function () {
    let index = $(this).index();
    let odd = (index % 2 === 0 ) ? index : -index / index;
    let _this = $(this);
    YoY2.fromTo(_this, 3, {x: 0, y: 0}, {
        x: -25,
        y: -25,
        delay:index,
        repeat: -1,
        yoyo: !0,
        ease: Power1.easeInOut,
    })
});

$('.before-animation').html((i, html) => {
    return '<i>' + $.trim(html).split(' ').join('</i> <i>') + '</i>';
});
let loader = new TimelineLite();
let image = $('.tm-loader > img');

let parent = $('#slideshow .uk-slideshow-items > li');
let minHeight = parent.height();
$('#slideshow .uk-slideshow-items').css('min-height',minHeight);

let p = $('.tm-slider-scrollspy');
let p2 = $('.tm-scroll-scrollspy');
UIkit.scrollspy(p, {
    repeat: true,
    cls: '',
    hidden: true,
});
UIkit.scrollspy(p2, {
    repeat: true,
    cls: '',
    hidden: false,
});
let util = UIkit.util;

$(window).on('load', function() {
    util.on(p,'inview', function() {
        let el = $('.tm-slider-images .uk-active [tm-parallax]');
        el.each(function () {
            let el1 = $(this);
            let may =  new TimelineLite();
            if(el1.attr('tm-parallax') !== undefined) {
                let para = el1.attr('tm-parallax').split(';');
                let ease, delay;
                if (el1.attr("tm-easing") !== undefined) ease = el1.attr("tm-easing"); else ease = 'Power1.easeOut';
                if (el1.attr("tm-delay") !== undefined) delay = el1.attr("tm-delay"); else delay = 0;
                for (let i = 0 ;i < para.length; i++) {
                    let para2 = para[i].split(':');
                    let paraP = para2[0];
                    let para3 = para2[1].split(',');
                    may.to(el1, 0, {
                        [paraP]: para3[0],
                    },0).to(el1, 1.5, {
                        ease: eval(ease),
                        [paraP]: para3[1],
                        delay: delay,
                        transformOrigin:"50% 80%",
                    }, 0);
                }
            }
        });
        YoY.play();
        UIkit.slideshow('#slideshow').startAutoplay();
    });
    util.on(p,'outview', function() {
        YoY.pause();
        UIkit.slideshow('#slideshow').stopAutoplay();
    });
    util.on(p2,'inview', function() {
        tp2.play();
    });
    util.on(p2,'outview', function() {
        tp2.pause();
    });
    UIkit.slideshow('#slideshow', {
        animation:"fade",
        maxHeight:612,
        ratio: false,
        velocity: 0.5,
        autoplay: false,
        draggable: false
    });
    var slideItem = $('#slideshow .uk-slideshow-items > li');
    var slideImages = $('.tm-slider-images > div');
    let YoYY = TweenMax;
    var Bslideshow = UIkit.slideshow('.bottom-slideshow', {
        animation:"fade",
        maxHeight:450,
        velocity: 0.5,
    });

    setTimeout(function () {
        $('.tm-page').addClass('loaded');
    },500);
    loader.to(image,0.6, {
        scale: 1.2,
    },0).to(image.parent(),0.6,{
        opacity: 0,
        onComplete: function () {
            image.parent().remove();
        }
    },0);

    var nav = $("#slideshow .uk-slideshow-nav").parent();
    var line = $("<div />").addClass("line");

    line.appendTo(nav);

    let pos = 0,
        wid = 0,
        active,
        i,
        _this,
        position,
        width;
    let lineNav = new TimelineLite();

    slideItem.on('beforeitemshow', function () {
        $('.tm-slider-images').addClass('transition');

        active = $('#slideshow .uk-slideshow-nav > .uk-active');

        pos = active.position().left;
        wid = active.width();

        line.css({
            left: pos,
            width: wid
        });

        i = $(this).index();
        _this = $('#slideshow .uk-slideshow-nav > li').eq(i);

        position = _this.position();
        width = _this.width();

        if (position.left >= pos) {
            lineNav.to($(".line"), 0.4, {
                width: position.left - pos + width
            }).to($(".line"), 0.25, {
                width: width,
                left: position.left
            });
        } else {
            lineNav.to($(".line"), 0.4, {
                left: position.left,
                width: pos - position.left + wid
            }).to($(".line"), 0.25, {
                width: width
            });
        }



        let may =  new TimelineLite();

        let j = slideImages.eq(i).find("[tm-parallax]");
        slideImages.eq(i).addClass('uk-active');
        let before = slideItem.eq(i).find(".before-animation i");
        let may3 =  new TimelineLite();
        before.each(function () {
            may3.to($(this), 0, {
                opacity: 0,
                x: 15 - $(this).index() / 10,
            }, 0).to($(this), 0.75, {
                opacity: 1,
                x: 0,
                delay: $(this).index() / 50 + 0.4,
                // clearProps: "all",
            }, $(this).index() / 50)
        });

        let bubble = slideItem.eq(i).find(".bubble");
        let inner = slideItem.eq(i).find(".inner");
        let may5 =  new TimelineLite();
        bubble.each(function () {
            may5.to($(this), 0, {
                scale: 0,
            }, 0).to($(this), 0.75, {
                scale: 1,
                delay: 1.5,
            })
        });
        inner.each(function () {
            may5.to($(this), 0, {
                opacity: 0,
            }, 0).to($(this), 0.75, {
                opacity: 1,
                delay: 1.5,
            },0.1)
        });
        j.each(function () {
            if($(this).attr('tm-parallax') !== undefined) {
                let para = $(this).attr('tm-parallax').split(';');
                let ease, delay;
                if ($(this).attr("tm-easing") !== undefined) ease = $(this).attr("tm-easing"); else ease = 'Power1.easeOut';
                if ($(this).attr("tm-delay") !== undefined) delay = $(this).attr("tm-delay"); else delay = 0;
                for (i = 0 ;i < para.length; i++) {
                    let para2 = para[i].split(':');
                    let paraP = para2[0];
                    let para3 = para2[1].split(',');
                    may.to($(this), 0, {
                        [paraP]: para3[0],
                    },0).to($(this), 1.5, {
                        ease: eval(ease),
                        [paraP]: para3[1],
                        delay: delay,
                        transformOrigin:"50% 80%",
                        clearProps:"transform-origin, opacity"
                    }, 0);
                }
            }
        });

    });
    slideItem.on('itemshown', function () {
        mouseAnim();
        $('.tm-slider-images').removeClass('transition');
    });

    slideItem.on('beforeitemhide', function () {
        let i = $(this).index();
        let may2 =  new TimelineLite();

        let may4 =  new TimelineLite();
        let before = slideItem.eq(i).find(".before-animation i");
        before.each(function () {
            may4.to($(this), 0.75, {
                opacity: 0,
                delay: $(this).index() / 50
            },0).to($(this), 1.25, {
                x: -15 - $(this).index(),
                ease: Power1.easeIn
            },0).to($(this), 0, {
                clearProps: "all",
            },1.6)
        });

        let bubble = slideItem.eq(i).find(".bubble");
        let may5 =  new TimelineLite();
        bubble.each(function () {
            may5.to($(this), 0.75, {
                scale: 0,
            })
        });
        let inner = slideItem.eq(i).find(".inner");
        inner.each(function () {
            may5.to($(this), 0.5, {
                opacity: 0,
            },0)
        });

        let j = slideImages.eq(i).find("[tm-parallax]");

        j.each(function () {
            if($(this).attr('tm-parallax') !== undefined) {
                let para = $(this).attr('tm-parallax').split(';');
                for (i = 0 ;i < para.length; i++) {
                    let para2 = para[i].split(':');
                    let paraP = para2[0];
                    let para3 = para2[1].split(',');
                    let ease;
                    if ($(this).attr("tm-easing") !== undefined) ease = $(this).attr("tm-easing"); else ease = 'Power1.easeOut';
                    may2.to($(this), 1.5, {
                        [paraP]: para3[2],
                        ease: eval(ease),
                        transformOrigin:"50% 80%",
                    }, 0);
                    may2.to($(this), 0, {
                        clearProps:"transform-origin, opacity"
                    }, 2);
                }
            }
        });
    });
    slideItem.on('itemhidden', function () {
        let i = $(this).index();
        slideImages.eq(i).removeClass('uk-active');
    });

    let tmspy = $('.tm-scrollspy > *');
    tmspy.each(function (e) {
        let _this = $(this);
        UIkit.parallax(_this, {
            y: '20,0',
            opacity: '0.2,1',
            viewport: '0.3',
            media:'@m'
        });
    });

    let tmspy2 = $('.tm-scrollspy-t > *');
    tmspy2.each(function (e) {
        let _this = $(this);
        UIkit.parallax(_this, {
            opacity: '0.2,1',
            viewport: '0.3',
            media:'@m',
        });
    });

    let tmspy3 = $('.tm-scrollspy-o');
    tmspy3.each(function (e) {
        let _this = $(this);
        UIkit.parallax(_this, {
            opacity: '0.2,1',
            viewport: '0.3',
            media:'@m',
        });
    });

    function mouseAnim() {
        $('.uk-active .tm-mouse-parallax').each(function (e) {
            let index = $(this).index();
            let z = 1;
            if(index % 2 === 0)
                z *= -1;
            let odd = index / 8;
            let _this = $(this);
            const t = _this[0].getBoundingClientRect();
            $('.uk-active').mousemove(function (e) {
                let n = (e.screenY - t.top) / t.height * 2 - 0.5, l = (e.screenX - t.right) / t.width * 2 - 0.5;
                YoYY.to(_this, index + 1, {
                    xPercent: (0.5 * (l - 1) * +1 * (odd + 1)) * z,
                    yPercent: (0.5 * n * (odd + 1)) * z,
                    ease: Power4.easeOut
                });
            });
        });
    }

    function mouseAnim2() {
        $('.uk-mouse-parallax').each(function (e) {
            let index = $(this).index();
            let z = 1;
            if(index % 2 === 0)
                z *= -1;
            let odd = index / 8;
            let _this = $(this);
            const t = _this[0].getBoundingClientRect();
            $('#tm-top-b').mousemove(function (e) {
                let n = (e.screenY - t.top) / t.height * 2 - 0.5, l = (e.screenX - t.right) / t.width * 2 - 0.5;
                YoYY.to(_this, index + 1, {
                    xPercent: (0.9 * (l - 1) * +1 * (odd + 1))*z,
                    yPercent: (1.5 * n * (odd + 1))* z,
                    ease: Power4.easeOut
                });
            });
        });
    }
    mouseAnim2();

    $("#myForm").on('submit', function(event) {
        event.preventDefault();
        var formData = $(this).serialize();
        document.querySelectorAll('.button').forEach(button => {
            button.classList.add('processing');
        });
        $.ajax({
            type: 'POST',
            url: 'sendmail.php',
            dataType: "json",
            data: formData,
            success: function(response) {
                setTimeout(function() {
                    UIkit.notification({
                        message: '<span uk-icon=\'icon: check\'></span> ایمیل شما ارسال شد!',
                        status: 'success',
                        pos: 'top-right',
                        timeout: 5000
                    });
                }, 3000);
            },
            error: function(xhr, status, error){
                setTimeout(function() {
                    UIkit.notification({
                        message: '<span uk-icon=\'icon: warning\'></span> مشکلی به وجود آمده لطفا مجددا تلاش کنید!',
                        status: 'warning',
                        pos: 'top-right',
                        timeout: 5000
                    });
                    document.querySelectorAll('.button').forEach(button => {
                        button.classList.remove('processing');
                    });
                }, 3000);
            }
        });
    });
});














