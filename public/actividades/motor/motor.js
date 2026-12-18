/*
 * Motor común de actividades interactivas del LMS GCH (UCN).
 * Cada actividad es un .html que define window.ACTIVIDAD y llama a LMS.iniciar().
 * Al terminar avisa a la plataforma con postMessage({ tipo: "lms-actividad-completada", puntaje }),
 * y la plataforma guarda el avance y la nota en el progreso del estudiante.
 *
 * Tipos genéricos:
 *   clasificar: arrastrar (o tocar) tarjetas hacia categorías.
 *   ordenar:    ordenar pasos en la secuencia correcta.
 * Las actividades a medida (simuladores) usan sólo LMS.encabezado, LMS.completar y LMS.resultado.
 */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  var mezclar = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var COLORES = ["#0056d2", "#c76a00", "#1e7d32", "#7c3aed", "#b3261e", "#0e7490"];
  var enviado = false;

  var LMS = {
    el: el,
    mezclar: mezclar,
    /** Avisa a la plataforma que la actividad terminó (una sola vez por carga). */
    completar: function (puntaje) {
      if (enviado) return;
      enviado = true;
      var p = Math.max(0, Math.min(100, Math.round(Number(puntaje) || 0)));
      try { parent.postMessage({ tipo: "lms-actividad-completada", puntaje: p }, "*"); } catch (_) { /* fuera del LMS */ }
    },
    /** Encabezado fijo con el título y una píldora de estado. */
    encabezado: function (titulo, etiqueta) {
      var h = el("header", "hd"), i = el("div", "in");
      i.appendChild(el("h1", null, titulo));
      var p = el("span", "pill", etiqueta || "Actividad interactiva");
      p.id = "estado";
      i.appendChild(p);
      h.appendChild(i);
      document.body.insertBefore(h, document.body.firstChild);
      document.title = titulo + " · Gestión de Capital Humano";
    },
    estado: function (txt) { var p = $("#estado"); if (p) p.textContent = txt; },
    /** Tarjeta de resultado con anillo de puntaje, mensaje de cierre y botón de reintento. */
    resultado: function (cont, puntaje, cierreHtml, alReintentar) {
      var c = el("div", "card fade");
      c.appendChild(el("div", "tg", "Resultado"));
      var r = el("div", "res");
      var ring = el("div", "ring"); ring.style.setProperty("--p", puntaje); ring.appendChild(el("span", null, puntaje + "%"));
      r.appendChild(ring);
      var t = el("div");
      t.appendChild(el("h2", null, puntaje >= 80 ? "¡Excelente trabajo!" : puntaje >= 50 ? "¡Bien! Actividad completada" : "Actividad completada"));
      t.appendChild(el("p", "mu", "Tu nota corresponde a los aciertos del primer intento. Tu avance ya quedó guardado en el curso."));
      r.appendChild(t);
      c.appendChild(r);
      if (cierreHtml) { var d = el("div", "al inf"); d.innerHTML = cierreHtml; c.appendChild(d); }
      if (alReintentar) {
        var row = el("div", "row noprint"), b = el("button", "btn o", "Practicar de nuevo");
        b.onclick = alReintentar; row.appendChild(b); c.appendChild(row);
      }
      cont.appendChild(c);
      c.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    /** Imprime (o guarda como PDF) sólo el nodo indicado. */
    imprimir: function (nodo) {
      nodo.classList.add("imp"); document.body.classList.add("pd");
      try { window.print(); } catch (_) { /* el navegador no permite imprimir aquí */ }
      setTimeout(function () { nodo.classList.remove("imp"); document.body.classList.remove("pd"); }, 500);
    },
    ucenin: function (html) { var d = el("div", "ucenin"); d.innerHTML = '<img class="av" src="/actividades/motor/ucenin.png" alt="" aria-hidden="true"><div>' + html + "</div>"; return d; },
    iniciar: function (cfg) {
      LMS.encabezado(cfg.titulo, cfg.etiqueta);
      var main = el("main"); document.body.appendChild(main);
      var intro = el("div", "card fade");
      if (cfg.modulo) intro.appendChild(el("div", "tg", cfg.modulo));
      intro.appendChild(el("h2", null, cfg.titulo));
      var d = el("div"); d.innerHTML = cfg.intro || ""; intro.appendChild(d);
      if (cfg.tip) intro.appendChild(LMS.ucenin(cfg.tip));
      var row = el("div", "row"), go = el("button", "btn", "Comenzar");
      row.appendChild(go); intro.appendChild(row);
      main.appendChild(intro);
      go.onclick = function () { row.remove(); (cfg.tipo === "ordenar" ? ordenar : clasificar)(main, cfg); };
    },
  };

  // ------------------------------------------------------------------ clasificar
  function clasificar(main, cfg) {
    var primera = true, aciertosPrimera = 0, sel = null;
    var tarjetas = mezclar(cfg.tarjetas.map(function (t, i) { return { id: i, texto: t.texto, cat: t.cat, fb: t.fb || "", pista: t.pista || "" }; }));
    var ubic = {}; // id tarjeta -> id categoría
    var ok = {};   // id tarjeta -> true si ya está correcta
    var juego = el("div", "card fade");
    juego.appendChild(el("div", "tg", "Clasifica"));
    juego.appendChild(el("p", "mu", cfg.instruccion || "Arrastra cada tarjeta a su categoría. En el celular: toca una tarjeta y luego la categoría."));
    var prog = el("div", "bar"), pi = el("i"); prog.appendChild(pi); juego.appendChild(prog);
    var pool = el("div", "pool"); pool.style.marginTop = "12px"; juego.appendChild(pool);
    var grid = el("div", "buckets"); juego.appendChild(grid);
    var aviso = el("div"); juego.appendChild(aviso);
    var row = el("div", "row"), rev = el("button", "btn", "Revisar"); rev.disabled = true; row.appendChild(rev); juego.appendChild(row);
    main.appendChild(juego);

    var cajas = {};
    cfg.categorias.forEach(function (c, i) {
      var b = el("div", "bucket"), h = el("div", "bh"), dot = el("span", "dot"), tx = el("div");
      dot.style.background = c.color || COLORES[i % COLORES.length];
      tx.appendChild(document.createTextNode(c.nombre));
      if (c.desc) tx.appendChild(el("small", null, c.desc));
      h.appendChild(dot); h.appendChild(tx); b.appendChild(h);
      var body = el("div", "bb"); b.appendChild(body);
      cajas[c.id] = body;
      grid.appendChild(b);
      var soltar = function (id) { if (id == null || ok[id]) return; ubic[id] = c.id; sel = null; pintar(); };
      b.addEventListener("dragover", function (e) { e.preventDefault(); b.classList.add("over"); });
      b.addEventListener("dragleave", function () { b.classList.remove("over"); });
      b.addEventListener("drop", function (e) { e.preventDefault(); b.classList.remove("over"); soltar(Number(e.dataTransfer.getData("text/plain"))); });
      b.addEventListener("click", function (e) { if (sel != null && !e.target.closest(".chip")) soltar(sel); });
    });
    pool.addEventListener("dragover", function (e) { e.preventDefault(); });
    pool.addEventListener("drop", function (e) { e.preventDefault(); var id = Number(e.dataTransfer.getData("text/plain")); if (!ok[id]) { delete ubic[id]; pintar(); } });
    pool.addEventListener("click", function (e) { if (sel != null && !e.target.closest(".chip")) { delete ubic[sel]; sel = null; pintar(); } });

    function chip(t) {
      var c = el("button", "chip", t.texto); c.type = "button";
      if (ok[t.id]) { c.classList.add("ok"); c.disabled = true; }
      else {
        c.draggable = true;
        if (sel === t.id) c.classList.add("sel");
        c.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", String(t.id)); c.classList.add("dragging"); });
        c.addEventListener("dragend", function () { c.classList.remove("dragging"); });
        c.addEventListener("click", function () { sel = sel === t.id ? null : t.id; aviso.innerHTML = ""; aviso.className = ""; pintar(); });
      }
      return c;
    }
    function pintar() {
      pool.innerHTML = ""; Object.keys(cajas).forEach(function (k) { cajas[k].innerHTML = ""; });
      grid.querySelectorAll(".bucket").forEach(function (b) { b.classList.toggle("target", sel != null); });
      tarjetas.forEach(function (t) {
        var dest = ubic[t.id] != null ? cajas[ubic[t.id]] : pool;
        var c = chip(t);
        if (ok[t.id] && t.fb) { var w = el("div"); w.appendChild(c); w.appendChild(el("div", "fb", t.fb)); dest.appendChild(w); }
        else dest.appendChild(c);
      });
      if (!pool.children.length) pool.appendChild(el("span", "mu", "✓ Todas las tarjetas están ubicadas"));
      var nOk = Object.keys(ok).length;
      pi.style.width = (100 * nOk / tarjetas.length) + "%";
      LMS.estado(nOk + " / " + tarjetas.length + " correctas");
      rev.disabled = Object.keys(ubic).length < tarjetas.length || nOk === tarjetas.length;
    }
    rev.onclick = function () {
      var malas = [];
      tarjetas.forEach(function (t) {
        if (ok[t.id]) return;
        if (ubic[t.id] === t.cat) ok[t.id] = true; else malas.push(t);
      });
      if (primera) { aciertosPrimera = tarjetas.length - malas.length; primera = false; }
      malas.forEach(function (t) { delete ubic[t.id]; });
      pintar();
      if (!malas.length) {
        aviso.innerHTML = ""; aviso.className = "";
        rev.parentNode.remove();
        var nota = Math.round(100 * aciertosPrimera / tarjetas.length);
        LMS.completar(nota);
        LMS.estado("Completada · " + nota + "%");
        LMS.resultado(main, nota, cfg.cierre, function () { location.reload(); });
      } else {
        aviso.className = "al bad";
        aviso.innerHTML = "<b>" + malas.length + (malas.length === 1 ? " tarjeta volvió" : " tarjetas volvieron") + " al inicio.</b> Pista: " +
          malas.slice(0, 2).map(function (t) { return "«" + t.texto + "»: " + (t.pista || "relee la descripción de cada categoría"); }).join(" · ");
      }
    };
    pintar();
  }

  // ------------------------------------------------------------------ ordenar
  function ordenar(main, cfg) {
    var pasos = cfg.pasos.map(function (p, i) { return { id: i, texto: p.texto, fb: p.fb || "" }; });
    var orden = mezclar(pasos);
    while (pasos.length > 2 && orden.every(function (p, i) { return p.id === i; })) orden = mezclar(pasos);
    var primera = true, aciertosPrimera = 0, fijos = {}, arrastrado = null;
    var juego = el("div", "card fade");
    juego.appendChild(el("div", "tg", "Ordena"));
    juego.appendChild(el("p", "mu", cfg.instruccion || "Arrastra los pasos o usa las flechas para dejarlos en el orden correcto. Luego presiona Revisar."));
    var ul = el("ul", "lista"); juego.appendChild(ul);
    var aviso = el("div"); juego.appendChild(aviso);
    var row = el("div", "row"), rev = el("button", "btn", "Revisar"); row.appendChild(rev); juego.appendChild(row);
    main.appendChild(juego);

    function mover(i, d) { var j = i + d; if (j < 0 || j >= orden.length) return; var t = orden[i]; orden[i] = orden[j]; orden[j] = t; pintar(); }
    function pintar() {
      ul.innerHTML = "";
      orden.forEach(function (p, i) {
        var li = el("li"); li.draggable = !fijos[p.id];
        if (fijos[p.id]) li.classList.add("ok");
        li.appendChild(el("span", "n", String(i + 1)));
        var t = el("span", "t", p.texto);
        if (fijos[p.id] && p.fb) { t.appendChild(el("div", "fb", p.fb)); }
        li.appendChild(t);
        var mv = el("span", "mv noprint");
        var up = el("button", null, "▲"), dn = el("button", null, "▼");
        up.type = dn.type = "button"; up.setAttribute("aria-label", "Subir"); dn.setAttribute("aria-label", "Bajar");
        up.onclick = function () { mover(i, -1); }; dn.onclick = function () { mover(i, 1); };
        mv.appendChild(up); mv.appendChild(dn); li.appendChild(mv);
        li.addEventListener("dragstart", function (e) { arrastrado = i; e.dataTransfer.setData("text/plain", String(i)); li.classList.add("dragging"); });
        li.addEventListener("dragend", function () { li.classList.remove("dragging"); });
        li.addEventListener("dragover", function (e) { e.preventDefault(); });
        li.addEventListener("drop", function (e) { e.preventDefault(); if (arrastrado == null || arrastrado === i) return; var x = orden.splice(arrastrado, 1)[0]; orden.splice(i, 0, x); arrastrado = null; pintar(); });
        ul.appendChild(li);
      });
      var n = Object.keys(fijos).length;
      LMS.estado(n + " / " + pasos.length + " en su lugar");
    }
    rev.onclick = function () {
      fijos = {};
      var bien = 0;
      orden.forEach(function (p, i) { if (p.id === i) { fijos[p.id] = true; bien++; } });
      if (primera) { aciertosPrimera = bien; primera = false; }
      pintar();
      ul.querySelectorAll("li").forEach(function (li, i) { if (!fijos[orden[i].id]) li.classList.add("no"); });
      if (bien === pasos.length) {
        aviso.innerHTML = ""; aviso.className = ""; row.remove();
        ul.querySelectorAll(".mv").forEach(function (m) { m.remove(); });
        var nota = Math.round(100 * aciertosPrimera / pasos.length);
        LMS.completar(nota);
        LMS.estado("Completada · " + nota + "%");
        LMS.resultado(main, nota, cfg.cierre, function () { location.reload(); });
      } else {
        aviso.className = "al bad";
        aviso.innerHTML = "<b>" + bien + " de " + pasos.length + " pasos están en su lugar</b> (en verde). Mueve los rojos y vuelve a revisar.";
      }
    };
    pintar();
  }

  window.LMS = LMS;
})();
