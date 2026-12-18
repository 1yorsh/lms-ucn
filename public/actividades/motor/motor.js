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
    resultado: function (cont, puntaje, cierreHtml, alReintentar, detalle) {
      var c = el("div", "card fade");
      c.appendChild(el("div", "tg", "Resultado"));
      var r = el("div", "res");
      var ring = el("div", "ring"); ring.style.setProperty("--p", puntaje); ring.appendChild(el("span", null, puntaje + "%"));
      r.appendChild(ring);
      var t = el("div");
      t.appendChild(el("h2", null, puntaje >= 80 ? "¡Excelente trabajo!" : puntaje >= 50 ? "¡Bien! Actividad completada" : "Actividad completada"));
      t.appendChild(el("p", "mu", (detalle || "Tu nota corresponde a los aciertos del primer intento.") + " Tu avance ya quedó guardado en el curso."));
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
    /**
     * Desafío de aplicación: casos con 4 alternativas plausibles. Cada pregunta se responde una sola vez
     * y luego se explica. Llama a alTerminar(porcentaje de aciertos).
     */
    desafio: function (cont, preguntas, alTerminar) {
      var i = 0, bien = 0;
      var c = el("div", "card fade dz");
      cont.appendChild(c);
      function letra(k) { return String.fromCharCode(65 + k); }
      function mostrar() {
        var q = preguntas[i];
        var ops = mezclar(q.opciones.map(function (t, k) { return { t: t, ok: k === (q.correcta || 0) }; }));
        c.innerHTML = "";
        c.appendChild(el("div", "tg", "Desafío de aplicación · Caso " + (i + 1) + " de " + preguntas.length));
        if (q.caso) { var ca = el("div", "caso"); ca.innerHTML = q.caso; c.appendChild(ca); }
        var p = el("p", "pq"); p.innerHTML = q.pregunta; c.appendChild(p);
        var lista = el("div", "dzops"), elegida = null;
        ops.forEach(function (o, k) {
          var b = el("button", "dzop"); b.type = "button";
          b.appendChild(el("span", "lt", letra(k)));
          b.appendChild(el("span", null, o.t));
          b.onclick = function () { elegida = k; lista.querySelectorAll(".dzop").forEach(function (x, j) { x.classList.toggle("sel", j === k); }); env.disabled = false; };
          lista.appendChild(b);
        });
        c.appendChild(lista);
        var fb = el("div"); c.appendChild(fb);
        var row = el("div", "row"), env = el("button", "btn", "Responder"); env.disabled = true; row.appendChild(env); c.appendChild(row);
        LMS.estado("Desafío · caso " + (i + 1) + " de " + preguntas.length);
        env.onclick = function () {
          var ok = ops[elegida].ok; if (ok) bien++;
          lista.querySelectorAll(".dzop").forEach(function (x, j) { x.disabled = true; x.classList.remove("sel"); if (ops[j].ok) x.classList.add("ok"); else if (j === elegida) x.classList.add("no"); });
          fb.className = "al " + (ok ? "good" : "bad");
          fb.innerHTML = (ok ? "<b>Correcto.</b> " : "<b>No es la mejor respuesta.</b> ") + (q.explicacion || "");
          row.innerHTML = "";
          var sig = el("button", "btn", i + 1 < preguntas.length ? "Siguiente caso" : "Ver mi resultado");
          sig.onclick = function () { i++; if (i < preguntas.length) { mostrar(); c.scrollIntoView({ behavior: "smooth", block: "start" }); } else { row.remove(); alTerminar(Math.round(100 * bien / preguntas.length)); } };
          row.appendChild(sig);
        };
      }
      mostrar();
      c.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    /**
     * Cierra una actividad: si hay desafío, lo aplica y combina las notas (peso del desafío = pesoDesafio).
     * Luego guarda la nota y muestra el resultado.
     */
    cerrar: function (cont, notaBase, opciones) {
      var o = opciones || {};
      var fin = function (nota, detalle) {
        LMS.completar(nota);
        LMS.estado("Completada · " + nota + "%");
        LMS.resultado(cont, nota, o.cierre, o.reintentar, detalle);
        if (o.despues) o.despues();
      };
      if (!o.desafio || !o.desafio.length) return fin(notaBase, o.detalle);
      var aviso = el("div", "al inf fade");
      aviso.innerHTML = "<b>Parte 1 lista: " + notaBase + "% de aciertos en el primer intento.</b> Ahora viene el <b>desafío de aplicación</b>: " + o.desafio.length +
        " casos en que debes usar lo aprendido. Cada caso se responde <b>una sola vez</b>.";
      cont.appendChild(aviso);
      var w = o.pesoDesafio == null ? 0.5 : o.pesoDesafio;
      LMS.desafio(cont, o.desafio, function (pd) {
        var nota = Math.round(notaBase * (1 - w) + pd * w);
        fin(nota, "Tu nota combina la parte 1 (" + notaBase + "%, primer intento) y el desafío de aplicación (" + pd + "%).");
      });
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
    var marcadas = {}; // id tarjeta -> true si se marcó en rojo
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
      var soltar = function (id) { if (id == null || ok[id]) return; ubic[id] = c.id; delete marcadas[id]; sel = null; pintar(); };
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
        if (marcadas[t.id]) c.classList.add("no");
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
      var nOk = Object.keys(ok).length, nUb = Object.keys(ubic).length;
      pi.style.width = (100 * nUb / tarjetas.length) + "%";
      LMS.estado(nUb + " / " + tarjetas.length + " ubicadas");
      rev.disabled = Object.keys(ubic).length < tarjetas.length || nOk === tarjetas.length;
    }
    var revisiones = 0;
    rev.onclick = function () {
      revisiones++;
      var malas = tarjetas.filter(function (t) { return !ok[t.id] && ubic[t.id] !== t.cat; });
      if (primera) { aciertosPrimera = tarjetas.length - malas.length; primera = false; }
      if (!malas.length) {
        tarjetas.forEach(function (t) { ok[t.id] = true; });
        marcadas = {};
        pintar();
        aviso.innerHTML = ""; aviso.className = "";
        rev.parentNode.remove();
        LMS.cerrar(main, Math.round(100 * aciertosPrimera / tarjetas.length), { desafio: cfg.desafio, cierre: cfg.cierre, reintentar: function () { location.reload(); } });
        return;
      }
      aviso.className = "al bad";
      if (revisiones === 1) {
        // Primera revisión: sólo se informa cuántas están mal, sin decir cuáles.
        aviso.innerHTML = "<b>" + malas.length + (malas.length === 1 ? " tarjeta está mal ubicada" : " tarjetas están mal ubicadas") +
          ".</b> No te diremos cuáles: relee las tarjetas, piensa en el criterio de cada categoría y vuelve a revisar. (Tu nota ya quedó fijada con este primer intento.)";
      } else {
        // Desde la segunda revisión se fijan las correctas y se marcan en rojo las incorrectas.
        tarjetas.forEach(function (t) { if (!ok[t.id] && ubic[t.id] === t.cat) ok[t.id] = true; });
        marcadas = {}; malas.forEach(function (t) { marcadas[t.id] = true; });
        aviso.innerHTML = "<b>" + malas.length + (malas.length === 1 ? " tarjeta sigue" : " tarjetas siguen") + " mal ubicada" + (malas.length === 1 ? "" : "s") + "</b> (en rojo). " +
          (revisiones >= 3 ? "Pista: " + malas.slice(0, 2).map(function (t) { return "«" + t.texto + "»: " + (t.pista || "relee la descripción de cada categoría"); }).join(" · ") : "Muévelas y vuelve a revisar.");
      }
      pintar();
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
    var revisiones = 0;
    rev.onclick = function () {
      revisiones++;
      var bien = 0;
      orden.forEach(function (p, i) { if (p.id === i) bien++; });
      if (primera) { aciertosPrimera = bien; primera = false; }
      if (bien === pasos.length) {
        fijos = {}; orden.forEach(function (p) { fijos[p.id] = true; });
        pintar();
        aviso.innerHTML = ""; aviso.className = ""; row.remove();
        ul.querySelectorAll(".mv").forEach(function (m) { m.remove(); });
        LMS.cerrar(main, Math.round(100 * aciertosPrimera / pasos.length), { desafio: cfg.desafio, cierre: cfg.cierre, reintentar: function () { location.reload(); } });
        return;
      }
      aviso.className = "al bad";
      if (revisiones === 1) {
        fijos = {};
        pintar();
        aviso.innerHTML = "<b>" + bien + " de " + pasos.length + " pasos están en su lugar.</b> No te diremos cuáles: revisa la lógica de la secuencia y vuelve a intentarlo. (Tu nota ya quedó fijada con este primer intento.)";
      } else {
        fijos = {};
        orden.forEach(function (p, i) { if (p.id === i) fijos[p.id] = true; });
        pintar();
        ul.querySelectorAll("li").forEach(function (li, i) { if (!fijos[orden[i].id]) li.classList.add("no"); });
        aviso.innerHTML = "<b>" + bien + " de " + pasos.length + " pasos están en su lugar</b> (en verde). Mueve los rojos y vuelve a revisar.";
      }
    };
    pintar();
  }

  window.LMS = LMS;
})();
