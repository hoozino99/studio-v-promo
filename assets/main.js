'use strict';

(function () {
  var root = document.documentElement;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;

  var lenis = null;
  if (window.Lenis && !prefersReduced) {
    lenis = new Lenis({
      duration: 0.95,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    function raf(t) {
      lenis.raf(t);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }
  window.lenis = lenis || {
    scrollTo: function (target) {
      if (target && target.scrollIntoView) target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.lagSmoothing(0);
  }

  var rObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        rObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.13 });
  document.querySelectorAll('.reveal:not(.is-visible)').forEach(function (el) { rObs.observe(el); });

  var navEl = document.getElementById('nav');
  function setNavState() {
    if (navEl) navEl.classList.toggle('scrolled', window.scrollY > 72);
  }
  setNavState();
  window.addEventListener('scroll', setNavState, { passive: true });

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -72 });
      else target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    });
  });

  var navMob = document.getElementById('navMob');
  var navHam = document.getElementById('navHam');
  var mobOpen = false;
  function toggleMob() {
    if (!navMob || !navHam) return;
    mobOpen = !mobOpen;
    navMob.classList.toggle('open', mobOpen);
    document.body.classList.toggle('nav-open', mobOpen);
    var spans = navHam.querySelectorAll('span');
    if (mobOpen) {
      spans[0].style.cssText = 'transform:rotate(45deg) translate(4px,4.5px)';
      spans[1].style.opacity = '0';
      spans[2].style.cssText = 'transform:rotate(-45deg) translate(4px,-4.5px)';
    } else {
      [].forEach.call(spans, function (span) { span.style.cssText = ''; });
    }
  }
  if (navHam && navMob) {
    navHam.addEventListener('click', toggleMob);
    navMob.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { if (mobOpen) toggleMob(); });
    });
  }

  (function initCursor() {
    if (coarse || prefersReduced) return;
    var ring = document.getElementById('cRing');
    var dot = document.getElementById('cDot');
    if (!ring || !dot) return;
    root.classList.add('has-custom-cursor');

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });
    function lerp(a, b, t) { return a + (b - a) * t; }
    function anim() {
      rx = lerp(rx, mx, 0.24);
      ry = lerp(ry, my, 0.24);
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
      requestAnimationFrame(anim);
    }
    anim();

    function bindHover(el) {
      if (el._cursorBound) return;
      el._cursorBound = true;
      el.addEventListener('mouseenter', function () {
        if (!ring.classList.contains('view') && !ring.classList.contains('play')) ring.classList.add('hover');
      });
      el.addEventListener('mouseleave', function () { ring.classList.remove('hover'); });
    }
    document.querySelectorAll('a,button,.fbtn,.spcard,.cat,.btn,.compare').forEach(bindHover);
    document.querySelectorAll('.wcard').forEach(function (el) {
      if (el._viewCursorBound) return;
      el._viewCursorBound = true;
      el.addEventListener('mouseenter', function () { ring.classList.remove('hover'); ring.classList.add('view'); });
      el.addEventListener('mouseleave', function () { ring.classList.remove('view'); });
    });
    var wGrid = document.getElementById('wGrid');
    if (wGrid) {
      new MutationObserver(function () {
        wGrid.querySelectorAll('.wcard').forEach(function (el) {
          if (el._viewCursorBound) return;
          el._viewCursorBound = true;
          el.addEventListener('mouseenter', function () { ring.classList.remove('hover'); ring.classList.add('view'); });
          el.addEventListener('mouseleave', function () { ring.classList.remove('view'); });
        });
      }).observe(wGrid, { childList: true });
    }
    var srl = document.querySelector('.showreel');
    if (srl) {
      srl.addEventListener('mouseenter', function () { ring.classList.add('play'); });
      srl.addEventListener('mouseleave', function () { ring.classList.remove('play'); });
    }
  })();

  (function initBackground() {
    var canvas = document.getElementById('bg-canvas');
    if (!canvas || prefersReduced) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var mobile = window.matchMedia('(max-width: 768px)').matches;
    var count = mobile ? 24 : 70;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var maxDist = mobile ? 86 : 120;
    var w = 0, h = 0, pts = [], mouse = { x: -999, y: -999 };
    function resize() {
      w = canvas.width = Math.round(window.innerWidth * dpr);
      h = canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
    }
    function Point() {
      this.x = Math.random() * w;
      this.y = Math.random() * h;
      this.vx = (Math.random() - 0.5) * 0.28;
      this.vy = (Math.random() - 0.5) * 0.28;
      this.r = Math.random() * 1.1 + 0.4;
      this.a = Math.random() * 0.24 + 0.06;
    }
    Point.prototype.tick = function () {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0) this.x = w;
      if (this.x > w) this.x = 0;
      if (this.y < 0) this.y = h;
      if (this.y > h) this.y = 0;
      var dx = this.x - mouse.x * dpr;
      var dy = this.y - mouse.y * dpr;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var repulse = 64 * dpr;
      if (dist > 0 && dist < repulse) {
        var force = (repulse - dist) / repulse;
        this.vx += (dx / dist) * force * 0.32;
        this.vy += (dy / dist) * force * 0.32;
      }
      this.vx *= 0.986;
      this.vy *= 0.986;
    };
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var md = maxDist * dpr;
      for (var i = 0; i < pts.length; i++) {
        for (var j = i + 1; j < pts.length; j++) {
          var dx = pts[i].x - pts[j].x;
          var dy = pts[i].y - pts[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < md) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = 'rgba(159,216,227,' + (1 - dist / md) * 0.07 + ')';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      pts.forEach(function (p) {
        p.tick();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(159,216,227,' + p.a + ')';
        ctx.fill();
      });
    }
    function loop() {
      if (!document.hidden) draw();
      requestAnimationFrame(loop);
    }
    resize();
    pts = [];
    for (var i = 0; i < count; i++) pts.push(new Point());
    window.addEventListener('resize', resize);
    document.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    loop();
  })();
})();
