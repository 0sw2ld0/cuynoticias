/* Buscador de CuyNoticias. Todo ocurre en el navegador: no envía a nadie lo que se escribe. */
(function () {
  var raiz = document.currentScript.dataset.raiz, form = document.querySelector('.buscar');
  if (!form) return;
  var q = form.q, caja = form.querySelector('.hallazgos'), tecla = form.querySelector('kbd'), pidiendo;
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) tecla.textContent = 'Ctrl K';
  var llano = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
  function datos() {
    return pidiendo = pidiendo || new Promise(function (bien, mal) {
      var s = document.createElement('script');
      s.src = raiz + 'recursos/buscar-datos.js'; s.onload = function () { bien(window.CUY); }; s.onerror = mal;
      document.head.append(s);
    });
  }
  function hallar(lista, texto) {
    var p = llano(texto).split(' ').filter(Boolean);
    return lista.filter(function (n) { return p.every(function (x) { return (' ' + n.x).includes(' ' + x); }); })
      .sort(function (a, b) { return peso(b) - peso(a); });
    function peso(n) { var t = ' ' + llano(n.t + ' ' + n.c + ' ' + n.f + ' ' + n.s); return p.filter(function (x) { return t.includes(' ' + x); }).length; }
  }
  function cerrar() { caja.hidden = true; }
  function pintar() {
    var texto = q.value;
    if (!llano(texto)) return cerrar();
    datos().then(function (lista) {
      if (q.value !== texto) return;
      var h = hallar(lista, texto);
      caja.replaceChildren.apply(caja, h.slice(0, 6).map(function (n) {
        var a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
        a.href = raiz + 'noticias/' + n.id + '/index.html'; b.textContent = n.t; s.textContent = n.s + ' · ' + n.f; a.append(b, s); return a;
      }));
      if (!h.length) { var p = document.createElement('p'); p.textContent = 'No hay noticias con «' + texto.trim() + '».'; caja.append(p); }
      caja.hidden = false;
    }, function () { caja.textContent = 'No se pudo abrir el buscador. Recarga la página.'; caja.hidden = false; });
  }
  q.addEventListener('focus', datos); q.addEventListener('input', pintar);
  q.addEventListener('focus', pintar);
  form.addEventListener('submit', function (e) { if (!llano(q.value)) e.preventDefault(); });
  form.addEventListener('focusout', function (e) { if (!form.contains(e.relatedTarget)) cerrar(); });
  form.addEventListener('keydown', function (e) {
    var a = [].slice.call(caja.querySelectorAll('a')), i = a.indexOf(document.activeElement);
    if (e.key === 'Escape') { cerrar(); q.focus(); cerrar(); }
    if (caja.hidden || !a.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault(); i += e.key === 'ArrowDown' ? 1 : -1; (i < 0 ? q : a[Math.min(i, a.length - 1)]).focus();
  });
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); q.select(); }
  });
  // En el celular el menú se desliza: deja a la vista la sección en la que estás.
  var aqui = document.querySelector('.menu [aria-current]');
  if (aqui) aqui.closest('ul').scrollLeft = aqui.offsetLeft - 24;
  // En «Todas las noticias», ?q= deja solo las que coinciden.
  var pide = new URLSearchParams(location.search).get('q'), cuantas = document.querySelector('.cuantas');
  if (pide && llano(pide) && cuantas) {
    q.value = pide;
    datos().then(function (lista) {
      var ids = hallar(lista, pide).map(function (n) { return 'n-' + n.id; }), todas = document.querySelectorAll('.lista .nota');
      todas.forEach(function (x) { x.hidden = !ids.includes(x.id); });
      cuantas.textContent = ids.length ? ids.length + ' de ' + todas.length + ' con «' + pide.trim() + '»' : 'No hay noticias con «' + pide.trim() + '».';
      var a = document.createElement('a'); a.href = 'index.html'; a.textContent = 'Ver todas'; cuantas.append(' ', a);
    });
  }
})();
