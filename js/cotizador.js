const WA_NUMERO = "525519845012"; // Cambia por tu número con lada
const cards = document.querySelectorAll(".srv-card");
const chkPromo = document.getElementById("primeraVez");
const inputNegocio = document.getElementById("negocio");
const rangoEl = document.getElementById("rangoPrecio");
const btnWa = document.getElementById("btnWhatsapp");

let seleccionado = null;

function actualizar() {
  if (!seleccionado) {
    rangoEl.textContent = "Selecciona un servicio";
    btnWa.removeAttribute("href");
    return;
  }

  const factor = chkPromo.checked ? 0.9 : 1;
  const min = Math.round(seleccionado.min * factor);
  const max = Math.round(seleccionado.max * factor);
  const etiquetaPromo = chkPromo.checked ? " (con 10% primera vez)" : "";

  rangoEl.textContent = `$${min.toLocaleString("es-MX")} – $${max.toLocaleString("es-MX")} MXN${etiquetaPromo}`;

  const negocio = inputNegocio.value.trim();
  const texto = `Hola, me interesa cotizar: ${seleccionado.nombre}${negocio ? ` para ${negocio}` : ""}. Vi el rango estimado de $${min}–$${max} MXN${etiquetaPromo}.`;
  btnWa.href = `https://wa.me/${WA_NUMERO}?text=${encodeURIComponent(texto)}`;
}

cards.forEach((card) => {
  card.addEventListener("click", () => {
    cards.forEach((c) => c.classList.remove("activo"));
    card.classList.add("activo");
    seleccionado = {
      nombre: card.dataset.nombre,
      min: Number(card.dataset.min),
      max: Number(card.dataset.max),
    };
    actualizar();
  });
});

chkPromo.addEventListener("change", actualizar);
inputNegocio.addEventListener("input", actualizar);