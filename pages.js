/* ICMD Global: shared behavior for every page except the homepage. No libraries. */
(function () {
  /* ------------------------------------------------------------------
     EMAIL LIST
     Paste the Kit form number between the quotes once the Kit account is
     set up. Until then, signups go to the same Formspree inbox as the
     homepage form. Either way the visitor lands on the page with the guide.
  ------------------------------------------------------------------ */
  var KIT_FORM_ID = '';

  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- free guide signup ---- */
  document.querySelectorAll('form.signup').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.msg');
      var btn = form.querySelector('button');
      var email = form.querySelector('input[type=email]').value.trim();
      if (form.querySelector('.hp').value) return;
      msg.textContent = '';
      btn.disabled = true;
      var data = new FormData();
      var url;
      if (KIT_FORM_ID) {
        url = 'https://app.kit.com/forms/' + KIT_FORM_ID + '/subscriptions';
        data.append('email_address', email);
      } else {
        url = form.action;
        data.append('email', email);
        data.append('_subject', 'Free guide signup');
        data.append('list', 'Free guide');
      }
      fetch(url, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          location.href = form.dataset.next;
        })
        .catch(function () {
          btn.disabled = false;
          msg.textContent = 'That didn\u2019t go through. Try again, or text (407) 448-2323 and we\u2019ll send it to you.';
        });
    });
  });

  /* ---- on phones, the bottom bar steps aside while a signup box is on screen ---- */
  var bar = document.querySelector('.callbar');
  var forms = document.querySelectorAll('form.signup');
  if (bar && forms.length && 'IntersectionObserver' in window) {
    var showing = new Set();
    var fo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { showing[e.isIntersecting ? 'add' : 'delete'](e.target); });
      bar.classList.toggle('away', showing.size > 0);
    }, { threshold: 0.3 });
    forms.forEach(function (f) { fo.observe(f); });
  }

  /* ---- cover tilts toward the pointer ---- */
  var book = document.querySelector('.book-in');
  if (book && !calm && matchMedia('(hover: hover)').matches) {
    document.querySelector('.hero').addEventListener('pointermove', function (e) {
      var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      book.style.setProperty('--ry', (-19 + x * 20) + 'deg');
      book.style.setProperty('--rx', (5 - y * 12) + 'deg');
    });
  }

  /* ---- guide pages slide sideways as you scroll ---- */
  var strip = document.querySelector('.strip');
  if (strip) {
    var rows = strip.querySelectorAll('.strip-row');
    var move = function () {
      var r = strip.getBoundingClientRect();
      var t = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)));
      rows.forEach(function (row, i) {
        var room = row.scrollWidth - innerWidth;
        if (room < 0) room = 0;
        var p = calm ? 0.2 : 0.12 + t * 0.6;
        row.style.setProperty('--x', -(i % 2 ? room * (1 - p) : room * p) + 'px');
      });
    };
    var queued = false;
    var ask = function () { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; move(); }); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    move();
  }

  /* ---- worth it calculator ---- */
  var price = document.getElementById('price');
  if (price) {
    var num = document.getElementById('price-num');
    var jobs = document.getElementById('jobs');
    var jobsOut = document.getElementById('jobs-num');
    var out = document.getElementById('year');
    var say = document.getElementById('say');
    var fill = function (el) { el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%'); };
    var run = function () {
      var p = Math.max(0, Math.min(100000, Math.round(+num.value || 0)));
      var j = +jobs.value;
      num.style.setProperty('--d', Math.max(1, String(num.value).length));
      out.textContent = '$' + (p * j * 12).toLocaleString('en-US');
      jobsOut.textContent = j;
      say.textContent = 'a year from ' + j + (j === 1 ? ' extra job' : ' extra jobs') + ' a month';
      fill(price); fill(jobs);
    };
    price.addEventListener('input', function () { num.value = price.value; run(); });
    num.addEventListener('input', function () { price.value = num.value; run(); });
    jobs.addEventListener('input', run);
    run();
  }

  /* ---- search results moment ---- */
  var serp = document.querySelector('.serp');
  if (serp) {
    var q = serp.querySelector('.serp-q span');
    var you = serp.querySelector('.you.serp-item');
    var others = serp.querySelectorAll('.serp-item:not(.you)');
    var text = q.dataset.text;
    var finish = function () {
      you.style.setProperty('--pos', 0);
      others.forEach(function (o, i) { o.style.setProperty('--pos', i + 1); });
      you.classList.add('win');
    };
    if (calm) { q.textContent = text; finish(); }
    else {
      q.textContent = '';
      var n = 0;
      var type = function () {
        q.textContent = text.slice(0, ++n);
        if (n < text.length) setTimeout(type, 62);
        else setTimeout(finish, 700);
      };
      setTimeout(type, 600);
    }
  }

  /* ---- copy the review text ---- */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.getElementById(b.dataset.copy).textContent.trim();
      navigator.clipboard.writeText(t).then(function () {
        b.textContent = 'Copied';
        setTimeout(function () { b.textContent = 'Copy this text'; }, 1800);
      }, function () { b.textContent = 'Press and hold the text to copy it'; });
    });
  });

  /* ---- scroll reveal ---- */
  var els = document.querySelectorAll('.reveal, .blocks');
  if (!('IntersectionObserver' in window) || calm) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '-60px 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---- nebula video: half speed, skipped on slow connections ---- */
  var v = document.querySelector('.hero-video');
  if (v) {
    var c = navigator.connection || {};
    if (calm || c.saveData === true || /^(slow-)?2g$/.test(c.effectiveType || '')) {
      v.removeAttribute('autoplay');
      try { v.pause(); } catch (e) {}
      var s = v.querySelector('source');
      if (s) { s.remove(); try { v.load(); } catch (e) {} }
    } else {
      var slow = function () { v.playbackRate = 0.5; };
      v.addEventListener('loadedmetadata', slow);
      v.addEventListener('play', slow);
      slow();
      var p = v.play && v.play();
      if (p && p.catch) p.catch(function () {});
    }
  }
})();
