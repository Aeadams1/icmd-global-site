/* Opens and closes the Learn drop-down and the phone menu. */
(function () {
  var drop = document.querySelector('.drop');
  var dBtn = drop && drop.querySelector('.drop-btn');
  var mBtn = document.querySelector('.menu-btn');
  var sheet = document.querySelector('.sheet');

  function setDrop(on) {
    if (!drop) return;
    drop.classList.toggle('open', on);
    dBtn.setAttribute('aria-expanded', on);
  }
  function setSheet(on) {
    if (!sheet) return;
    sheet.classList.toggle('open', on);
    mBtn.setAttribute('aria-expanded', on);
    mBtn.setAttribute('aria-label', on ? 'Close menu' : 'Menu');
    document.documentElement.style.overflow = on ? 'hidden' : '';
  }

  if (drop) {
    dBtn.addEventListener('click', function () { setDrop(!drop.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!drop.contains(e.target)) setDrop(false); });
    drop.addEventListener('focusout', function (e) { if (e.relatedTarget && !drop.contains(e.relatedTarget)) setDrop(false); });
  }
  if (sheet) {
    mBtn.addEventListener('click', function () { setSheet(!sheet.classList.contains('open')); });
    /* capture: unlock scrolling before the page's own click handlers jump to a section */
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setSheet(false); }, true);
    matchMedia('(min-width:1021px)').addEventListener('change', function (e) { if (e.matches) setSheet(false); });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (drop && drop.classList.contains('open')) { setDrop(false); dBtn.focus(); }
    if (sheet && sheet.classList.contains('open')) { setSheet(false); mBtn.focus(); }
  });
})();
