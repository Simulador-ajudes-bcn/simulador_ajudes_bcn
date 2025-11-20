function animateCount(el, to, duration = 8000) {
    let start = 0;
    let startTime = null;

    if (isNaN(to)) {
      console.error("Valor inválido para contador:", to);
      return;
    }

    function update(currentTime) {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.floor(start + (to - start) * progress);

      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = to;
      }
    }

    requestAnimationFrame(update);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".counter").forEach(counter => {
      const raw = counter.getAttribute("data-count");
      const target = Number(raw);
      console.log("Contador destino:", raw, "→", target);
      animateCount(counter, target, 8000);
    });
  });


document.getElementById("filtro-categoria")?.addEventListener("change", function () {
    const categoriaSeleccionada = this.value;
    const items = document.querySelectorAll("#lista-ayudas li");

    items.forEach(item => {
        const categorias = (item.getAttribute("data-categoria") || "").split(" ");
        if (categoriaSeleccionada === "todas" || categorias.includes(categoriaSeleccionada)) {
            item.style.display = "block";
        } else {
            item.style.display = "none";
        }
    });
});

Array.from(document.querySelectorAll("div#more-info a")).forEach(e => {e.target = '_blank'});

Array.from(document.querySelectorAll("div.single-ayudas table")).forEach(t => {
    t.removeAttribute("width");
    t.style.width = '';
});