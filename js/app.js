// Partes comunes (cabecera, pie, carrito) y la lógica de cada página según <body data-page="...">.
const $ = (s, el = document) => el.querySelector(s);
const soles = (n) => "S/ " + n.toFixed(2);
const prod = (id) => PRODUCTOS.find((p) => p.id === id);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Íconos Lucide (trazos copiados, 24x24)
const ICO = {
  bolsa: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  buscar: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  hoja: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  gema: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
  escudo: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  corazon: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  camion: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  wsp: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
  basura: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  ig: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  tiktok: '<path d="M9 12a4 4 0 1 0 4 4V2a5 5 0 0 0 5 5"/>',
  libro: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
};
const ico = (n, cls = "ico") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]}</svg>`;

/* ---------- Carrito en localStorage: [{id, cant}] ---------- */
const Carrito = {
  leer() { try { return JSON.parse(localStorage.getItem("bg-carrito")) || []; } catch { return []; } },
  guardar(c) { try { localStorage.setItem("bg-carrito", JSON.stringify(c)); } catch {} pintarContador(); },
  agregar(id, cant = 1) {
    const p = prod(id); if (!p || p.stock === 0) return;
    const c = this.leer(); const it = c.find((i) => i.id === id);
    if (it) it.cant = Math.min(p.stock, it.cant + cant); else c.push({ id, cant: Math.min(p.stock, cant) });
    this.guardar(c); aviso(`Añadiste <b>${esc(p.nombre)}</b>`);
  },
  cambiar(id, cant) {
    const c = this.leer().map((i) => (i.id === id ? { ...i, cant: Math.max(1, Math.min(prod(id).stock, cant)) } : i));
    this.guardar(c);
  },
  quitar(id) { this.guardar(this.leer().filter((i) => i.id !== id)); },
  vaciar() { this.guardar([]); },
  // Ignora productos que ya no existan en el catálogo
  items() { return this.leer().filter((i) => prod(i.id)).map((i) => ({ ...prod(i.id), cant: i.cant })); },
  subtotal() { return this.items().reduce((s, i) => s + i.precio * i.cant, 0); },
  unidades() { return this.items().reduce((s, i) => s + i.cant, 0); },
};
function costoEnvio(tipo, subtotal) {
  if (tipo === "recojo") return 0;
  if (tipo === "local" && subtotal >= ENVIO_GRATIS_DESDE) return 0;
  return ENVIO[tipo] ?? ENVIO.local;
}

/* ---------- Cabecera y pie ---------- */
function cabecera() {
  const actual = document.body.dataset.page;
  const links = [["index.html", "Inicio", "inicio"], ["catalogo.html", "Catálogo", "catalogo"],
    ["catalogo.html?cat=maquillaje", "Maquillaje"], ["catalogo.html?cat=facial", "Cuidado facial"],
    ["catalogo.html?cat=solar", "Protección solar"], ["catalogo.html?cat=accesorios", "Accesorios"],
    ["nosotros.html", "Nosotros", "nosotros"]];
  return `
  <div class="cinta"><div class="cinta-track">${Array(2).fill(`<span>Envío gratis en Cerro de Pasco desde S/ ${ENVIO_GRATIS_DESDE}</span><span>✦</span><span>Productos originales con registro sanitario</span><span>✦</span><span>Paga con Yape, Plin o transferencia</span><span>✦</span><span>Resalta tu belleza, ilumina tu esencia</span><span>✦</span>`).join("")}</div></div>
  <header class="cab">
    <div class="cab-in">
      <button class="btn-menu" aria-label="Abrir menú" onclick="document.body.classList.toggle('menu-abierto')">${ico("menu")}</button>
      <a href="index.html" class="marca" aria-label="Beauty Glow, inicio">
        <img src="img/logo.webp" alt="" width="54" height="54"><span><b>Beauty</b><i>Glow</i></span>
      </a>
      <form class="buscador" action="catalogo.html" role="search">
        <input name="q" type="search" placeholder="Busca labiales, protector, CeraVe…" aria-label="Buscar productos">
        <button aria-label="Buscar">${ico("buscar")}</button>
      </form>
      <a href="carrito.html" class="btn-bolsa" aria-label="Ver carrito">${ico("bolsa")}<span id="contador">0</span></a>
    </div>
    <nav class="nav"><div class="nav-in">${links.map(([h, t, k]) => `<a href="${h}" ${k === actual ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</div></nav>
  </header>`;
}
function pie() {
  return `
  <footer class="pie">
    <div class="pie-sellos">
      <div>${ico("hoja")}<b>Belleza natural</b><span>Fórmulas pensadas para tu piel</span></div>
      <div>${ico("gema")}<b>Calidad garantizada</b><span>Proveedores formales y lote visible</span></div>
      <div>${ico("escudo")}<b>Compra segura</b><span>Confirmamos cada pedido contigo</span></div>
      <div>${ico("corazon")}<b>Cuídate siempre</b><span>Te orientamos antes y después</span></div>
    </div>
    <div class="pie-in">
      <div class="pie-marca">
        <img src="img/logo.webp" alt="Logo Beauty Glow" width="110" height="110">
        <p>Tienda virtual de cosméticos desde Cerro de Pasco, Pasco.</p>
        <div class="redes">
          <a href="#" aria-label="Instagram">${ico("ig")}</a><a href="${TIKTOK}" target="_blank" rel="noopener" aria-label="TikTok">${ico("tiktok")}</a><a href="#" aria-label="Facebook">${ico("fb")}</a>
        </div>
      </div>
      <div><h4>Beauty Glow</h4><a href="nosotros.html">Quiénes somos</a><a href="catalogo.html">Catálogo</a><a href="catalogo.html?nuevo=1">Novedades</a><a href="catalogo.html?oferta=1">Ofertas</a></div>
      <div><h4>Servicio al cliente</h4><a href="#como-comprar" onclick="event.preventDefault(); $('#dlg-comprar').showModal()">Cómo comprar</a><a href="politicas.html#envios">Envíos y entregas</a><a href="politicas.html#cambios">Cambios y devoluciones</a><a href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a></div>
      <div><h4>Información legal</h4><a href="politicas.html#privacidad">Política de privacidad</a><a href="politicas.html#terminos">Términos y condiciones</a><a href="politicas.html#reclamos">Reclamos</a>
        <a href="politicas.html#reclamos" class="libro">${ico("libro")}<span>Libro de<br>Reclamaciones</span></a></div>
    </div>
    <div class="pie-legal">© 2026 Beauty Glow · Cerro de Pasco, Perú · Precios en soles e incluyen IGV</div>
  </footer>
  <a class="wsp-flotante" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hola Beauty Glow, tengo una consulta")}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${ico("wsp")}</a>
  <div id="aviso" role="status" aria-live="polite"></div>
  <dialog id="dlg-comprar" aria-labelledby="dlg-titulo" onclick="if (event.target === this) this.close()"><div class="dlg-in">
    <button class="dlg-cerrar" aria-label="Cerrar" onclick="this.closest('dialog').close()">×</button>
    <h2 id="dlg-titulo">Cómo <em>comprar</em></h2>
    <ol class="pasos">
      <li><b>Elige</b><span>Explora las categorías y revisa uso, ingredientes y advertencias.</span></li>
      <li><b>Añade a tu bolsa</b><span>Ajusta cantidades y mira el total con envío.</span></li>
      <li><b>Completa tus datos</b><span>Nombre, celular y dirección o punto de recojo.</span></li>
      <li><b>Envía por WhatsApp</b><span>Tu pedido llega armado; pagas con Yape, Plin o transferencia.</span></li>
      <li><b>Recibe</b><span>Preparamos tu paquete y coordinamos la entrega contigo.</span></li>
    </ol>
    <a href="catalogo.html" class="btn-rosa">Empezar a comprar</a>
  </div></dialog>`;
}
function pintarContador() { const c = $("#contador"); if (c) { c.textContent = Carrito.unidades(); c.hidden = !Carrito.unidades(); } }
let avisoT;
function aviso(html) {
  const a = $("#aviso"); a.innerHTML = `${ico("bolsa")}<span>${html}</span><a href="carrito.html">Ver bolsa</a>`;
  a.classList.add("ver"); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove("ver"), 2800);
}

/* ---------- Tarjeta de producto ---------- */
function tarjeta(p) {
  const dcto = p.antes ? Math.round((1 - p.precio / p.antes) * 100) : 0;
  const etiqueta = p.stock === 0 ? '<span class="etq agotado">Agotado</span>' : dcto ? `<span class="etq">-${dcto}%</span>` : p.nuevo ? '<span class="etq nuevo">Nuevo</span>' : "";
  const stock = p.stock === 0 ? "Sin stock" : p.stock <= 5 ? `¡Quedan ${p.stock}!` : `${p.stock} disponibles`;
  return `
  <article class="card">
    <a href="producto.html?id=${p.id}" class="card-foto">${etiqueta}<img src="img/${p.id}.webp" alt="${esc(p.nombre)}" loading="lazy"></a>
    <div class="card-txt">
      <span class="card-marca">${esc(p.marca)}</span>
      <a href="producto.html?id=${p.id}" class="card-nom">${esc(p.nombre)}</a>
      <div class="card-precio"><b>${soles(p.precio)}</b>${p.antes ? `<s>${soles(p.antes)}</s>` : ""}</div>
      <span class="card-stock ${p.stock <= 5 ? "bajo" : ""}">${stock}</span>
    </div>
    <button class="btn-add" ${p.stock === 0 ? "disabled" : ""} onclick="Carrito.agregar('${p.id}')">${ico("bolsa")}${p.stock === 0 ? "Agotado" : "Añadir"}</button>
  </article>`;
}

/* ---------- Páginas ---------- */
const PAGINAS = {
  inicio() {
    $("#destacados").innerHTML = PRODUCTOS.filter((p) => p.antes || p.nuevo).slice(0, 8).map(tarjeta).join("");
    $("#cats").innerHTML = Object.entries(CATEGORIAS).map(([k, c], i) => `
      <a href="catalogo.html?cat=${k}" class="cat cat-${i}">
        <span class="cat-n">0${i + 1}</span><img src="${c.img}" alt="" loading="lazy">
        <b>${c.nombre}</b><span class="cat-cant">${PRODUCTOS.filter((p) => p.cat === k).length} productos →</span>
      </a>`).join("");
    $("#facial").innerHTML = PRODUCTOS.filter((p) => p.cat === "facial" || p.cat === "solar").slice(0, 4).map(tarjeta).join("");
  },

  catalogo() {
    const url = new URLSearchParams(location.search);
    const f = $("#filtros");
    const marcas = [...new Set(PRODUCTOS.map((p) => p.marca))].sort();
    const max = Math.ceil(Math.max(...PRODUCTOS.map((p) => p.precio)) / 10) * 10;
    f.innerHTML = `
      <fieldset><legend>Categoría</legend>${Object.entries(CATEGORIAS).map(([k, c]) => `<label><input type="checkbox" name="cat" value="${k}" ${url.get("cat") === k ? "checked" : ""}> ${c.nombre}</label>`).join("")}</fieldset>
      <fieldset><legend>Marca</legend>${marcas.map((m) => `<label><input type="checkbox" name="marca" value="${esc(m)}"> ${esc(m)}</label>`).join("")}</fieldset>
      <fieldset><legend>Precio máximo</legend><input type="range" name="max" min="10" max="${max}" step="5" value="${max}"><output id="max-out">${soles(max)}</output></fieldset>
      <fieldset><legend>Disponibilidad</legend>
        <label><input type="checkbox" name="stock"> Solo con stock</label>
        <label><input type="checkbox" name="oferta" ${url.get("oferta") ? "checked" : ""}> En oferta</label>
        <label><input type="checkbox" name="nuevo" ${url.get("nuevo") ? "checked" : ""}> Novedades</label></fieldset>
      <button type="reset" class="btn-linea">Limpiar filtros</button>`;
    const q = (url.get("q") || "").trim();
    if (q) { $(".buscador input").value = q; }
    const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    function pintar() {
      const d = new FormData(f), cats = d.getAll("cat"), ms = d.getAll("marca"), tope = +d.get("max");
      $("#max-out").textContent = soles(tope);
      let lista = PRODUCTOS.filter((p) =>
        (!cats.length || cats.includes(p.cat)) && (!ms.length || ms.includes(p.marca)) && p.precio <= tope &&
        (!d.get("stock") || p.stock > 0) && (!d.get("oferta") || p.antes) && (!d.get("nuevo") || p.nuevo) &&
        (!q || norm(`${p.nombre} ${p.marca} ${CATEGORIAS[p.cat].nombre}`).includes(norm(q))));
      const orden = $("#orden").value;
      if (orden === "menor") lista.sort((a, b) => a.precio - b.precio);
      if (orden === "mayor") lista.sort((a, b) => b.precio - a.precio);
      if (orden === "az") lista.sort((a, b) => a.nombre.localeCompare(b.nombre));
      $("#titulo-cat").textContent = q ? `Resultados para «${q}»` : cats.length === 1 ? CATEGORIAS[cats[0]].nombre : "Todo el catálogo";
      $("#resultados").textContent = `${lista.length} producto${lista.length === 1 ? "" : "s"}`;
      $("#grilla").innerHTML = lista.length ? lista.map(tarjeta).join("") : `<p class="vacio">No encontramos productos con esos filtros. <a href="catalogo.html">Ver todo el catálogo</a></p>`;
    }
    f.addEventListener("input", pintar);
    f.addEventListener("reset", () => setTimeout(pintar));
    $("#orden").addEventListener("change", pintar);
    $("#ver-filtros").addEventListener("click", () => f.classList.toggle("abierto"));
    pintar();
  },

  producto() {
    const p = prod(new URLSearchParams(location.search).get("id"));
    if (!p) { $("#ficha").innerHTML = `<p class="vacio">Este producto no existe. <a href="catalogo.html">Volver al catálogo</a></p>`; return; }
    document.title = `${p.nombre} · Beauty Glow`;
    const dcto = p.antes ? Math.round((1 - p.precio / p.antes) * 100) : 0;
    $("#miga").innerHTML = `<a href="index.html">Inicio</a> / <a href="catalogo.html?cat=${p.cat}">${CATEGORIAS[p.cat].nombre}</a> / <span>${esc(p.nombre)}</span>`;
    $("#ficha").innerHTML = `
      <div class="ficha-foto">${dcto ? `<span class="etq">-${dcto}%</span>` : ""}<img src="img/${p.id}.webp" alt="${esc(p.nombre)}"></div>
      <div class="ficha-info">
        <span class="card-marca">${esc(p.marca)}</span>
        <h1>${esc(p.nombre)}</h1>
        <p class="ficha-pres">${esc(p.presentacion)}</p>
        <div class="ficha-precio"><b>${soles(p.precio)}</b>${p.antes ? `<s>${soles(p.antes)}</s><span class="ahorro">Ahorras ${soles(p.antes - p.precio)}</span>` : ""}</div>
        <p>${esc(p.descripcion)}</p>
        <p class="card-stock ${p.stock <= 5 ? "bajo" : ""}">${p.stock === 0 ? "Sin stock por ahora. Escríbenos y te avisamos cuando llegue." : `${p.stock} unidades disponibles`}</p>
        <div class="ficha-compra">
          <div class="cant"><button aria-label="Menos" data-d="-1">−</button><input id="cant" type="number" value="1" min="1" max="${p.stock}" aria-label="Cantidad"><button aria-label="Más" data-d="1">+</button></div>
          <button class="btn-rosa" id="btn-agregar" ${p.stock === 0 ? "disabled" : ""}>${ico("bolsa")} Añadir a la bolsa</button>
        </div>
        <a class="btn-linea ancho" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hola Beauty Glow, quiero consultar por: ${p.nombre} (${p.marca}) – ${soles(p.precio)}`)}">${ico("wsp")} Consultar por WhatsApp</a>
        <div class="acordeon">
          <details open><summary>Modo de uso</summary><p>${esc(p.uso)}</p></details>
          <details><summary>Ingredientes</summary><p>${esc(p.ingredientes)}</p></details>
          <details><summary>Advertencias</summary><p>${esc(p.advertencias)}</p></details>
          <details><summary>Envío y entrega</summary><p>Recojo coordinado gratis o reparto en Cerro de Pasco por ${soles(ENVIO.local)} (gratis desde ${soles(ENVIO_GRATIS_DESDE)}). Envíos a provincia por operador desde ${soles(ENVIO.provincia)}.</p></details>
        </div>
      </div>`;
    const inp = $("#cant");
    document.querySelectorAll(".cant button").forEach((b) => b.addEventListener("click", () => { inp.value = Math.max(1, Math.min(p.stock, +inp.value + +b.dataset.d)); }));
    $("#btn-agregar").addEventListener("click", () => Carrito.agregar(p.id, Math.max(1, +inp.value || 1)));
    $("#relacionados").innerHTML = PRODUCTOS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4).map(tarjeta).join("");
  },

  carrito() {
    function pintar() {
      const items = Carrito.items();
      if (!items.length) {
        $("#bolsa").innerHTML = `<div class="vacio grande"><img src="img/logo.webp" alt="" width="120"><h2>Tu bolsa está vacía</h2><p>Descubre maquillaje, cuidado facial y protección solar originales.</p><a href="catalogo.html" class="btn-rosa">Ir al catálogo</a></div>`;
        return;
      }
      const sub = Carrito.subtotal(), envio = costoEnvio("local", sub), falta = ENVIO_GRATIS_DESDE - sub;
      $("#bolsa").innerHTML = `
        <div class="bolsa-lista">
          ${items.map((i) => `
          <div class="fila">
            <img src="img/${i.id}.webp" alt="">
            <div class="fila-info"><span class="card-marca">${esc(i.marca)}</span><a href="producto.html?id=${i.id}">${esc(i.nombre)}</a><small>${soles(i.precio)} c/u</small></div>
            <div class="cant"><button data-id="${i.id}" data-d="-1" aria-label="Menos">−</button><input value="${i.cant}" readonly aria-label="Cantidad"><button data-id="${i.id}" data-d="1" aria-label="Más">+</button></div>
            <b class="fila-total">${soles(i.precio * i.cant)}</b>
            <button class="btn-quitar" data-quitar="${i.id}" aria-label="Quitar">${ico("basura")}</button>
          </div>`).join("")}
        </div>
        <aside class="resumen">
          <h2>Resumen</h2>
          <div class="barra-envio"><span style="width:${Math.min(100, (sub / ENVIO_GRATIS_DESDE) * 100)}%"></span></div>
          <p class="nota">${falta > 0 ? `Te faltan <b>${soles(falta)}</b> para el envío gratis en Cerro de Pasco` : "¡Tienes envío gratis en Cerro de Pasco!"}</p>
          <dl><dt>Subtotal (${Carrito.unidades()} u.)</dt><dd>${soles(sub)}</dd><dt>Reparto local</dt><dd>${envio ? soles(envio) : "Gratis"}</dd><dt class="total">Total estimado</dt><dd class="total">${soles(sub + envio)}</dd></dl>
          <a href="pago.html" class="btn-rosa ancho">Continuar con el pago</a>
          <a href="catalogo.html" class="btn-linea ancho">Seguir comprando</a>
          <p class="nota">El costo final de envío se calcula en el siguiente paso según la forma de entrega.</p>
        </aside>`;
    }
    $("#bolsa").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.quitar) Carrito.quitar(b.dataset.quitar);
      if (b.dataset.d) { const it = Carrito.leer().find((i) => i.id === b.dataset.id); Carrito.cambiar(b.dataset.id, it.cant + +b.dataset.d); }
      pintar();
    });
    pintar();
  },

  pago() {
    const f = $("#form-pago");
    if (!Carrito.items().length) { $("#checkout").innerHTML = `<div class="vacio grande"><h2>No hay productos en tu bolsa</h2><a href="catalogo.html" class="btn-rosa">Ir al catálogo</a></div>`; return; }
    function resumen() {
      const sub = Carrito.subtotal(), tipo = new FormData(f).get("entrega"), env = costoEnvio(tipo, sub);
      $("#dir-campos").hidden = tipo === "recojo";
      f.direccion.required = tipo !== "recojo";
      $("#res-pago").innerHTML = `
        ${Carrito.items().map((i) => `<div class="mini"><img src="img/${i.id}.webp" alt=""><span>${i.cant} × ${esc(i.nombre)}</span><b>${soles(i.precio * i.cant)}</b></div>`).join("")}
        <dl><dt>Subtotal</dt><dd>${soles(sub)}</dd><dt>Envío</dt><dd>${env ? soles(env) : "Gratis"}</dd><dt class="total">Total</dt><dd class="total">${soles(sub + env)}</dd></dl>`;
      return { sub, env, tipo };
    }
    f.addEventListener("change", resumen);
    resumen();
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const d = Object.fromEntries(new FormData(f)), { sub, env } = resumen();
      const num = "BG-" + Date.now().toString().slice(-6);
      const entregas = { recojo: "Recojo coordinado", local: "Reparto en Cerro de Pasco", provincia: "Envío a provincia" };
      const msg = [`*Nuevo pedido ${num}* – Beauty Glow`, "",
        ...Carrito.items().map((i) => `• ${i.cant} × ${i.nombre} (${i.marca}) – ${soles(i.precio * i.cant)}`), "",
        `Subtotal: ${soles(sub)}`, `Envío: ${env ? soles(env) : "Gratis"}`, `*Total: ${soles(sub + env)}*`, "",
        `Cliente: ${d.nombre}`, `Celular: ${d.celular}`, `Entrega: ${entregas[d.entrega]}`,
        d.entrega !== "recojo" ? `Dirección: ${d.direccion}${d.referencia ? " (Ref.: " + d.referencia + ")" : ""}` : "",
        `Pago: ${d.pago}`, d.nota ? `Nota: ${d.nota}` : ""].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      Carrito.vaciar();
      $("#checkout").innerHTML = `<div class="vacio grande ok"><img src="img/logo.webp" alt="" width="120"><span class="num">${num}</span><h2>¡Gracias, ${esc(d.nombre.split(" ")[0])}!</h2><p>Abrimos WhatsApp con el detalle de tu pedido. Envía el mensaje y te confirmaremos el pago y la entrega.</p><p class="nota">¿No se abrió WhatsApp? <a href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Toca aquí</a>.</p><a href="index.html" class="btn-rosa">Volver al inicio</a></div>`;
    });
  },
};

/* ---------- Arranque ---------- */
document.body.insertAdjacentHTML("afterbegin", cabecera());
document.body.insertAdjacentHTML("beforeend", pie());
pintarContador();
PAGINAS[document.body.dataset.page]?.();
