// Utilidad para comparar sin tildes y en mayúsculas
const normalize = s => (s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase();

// === ETAPA 1 ===
document.getElementById("checkClave").addEventListener("click", () => {
  const clave = normalize(document.getElementById("clave").value.trim());
  const msg = document.getElementById("claveMsg");

  if (clave === normalize(PALABRA_CORRECTA)) {
    msg.textContent = "¡Correcto! Has desbloqueado las citas.";
    msg.className = "success";
    document.getElementById("stage1").classList.add("hidden");
    document.getElementById("stage2").classList.remove("hidden");
    renderPasajes();
  } else {
    msg.textContent = "Palabra incorrecta. Intenta nuevamente.";
    msg.className = "error";
  }
});

// === ETAPA 2 — Verificación individual por cita ===
let correctas = new Set();

function renderPasajes() {
  const cont = document.getElementById("pasajes");
  cont.innerHTML = "";

  PASAJES.forEach((p, i) => {
    const row = document.createElement("div");
    row.className = "pasaje";

    // Cita
    const cita = document.createElement("div");
    cita.className = "cita";
    cita.innerHTML = `<strong>${i+1}.</strong> ${p.cita}`;

    // Input + botón
    const inputRow = document.createElement("div");
    inputRow.className = "input-row";

    const input = document.createElement("input");
    input.type = "text";
    input.id = `valor${i}`;
    input.placeholder = "Valor";

    // 🔒 Desactivar hints/ayudas
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("inputmode", "text"); // ayuda en móviles

    const btn = document.createElement("button");
    btn.id = `btn${i}`;
    btn.className = "mini";
    btn.textContent = "Verificar";

    inputRow.appendChild(input);
    inputRow.appendChild(btn);

    // Mensaje por item
    const msg = document.createElement("div");
    msg.id = `msg${i}`;
    msg.className = "msg muted";

    row.appendChild(cita);
    row.appendChild(inputRow);
    row.appendChild(msg);
    cont.appendChild(row);

    // Listener por pasaje
    btn.addEventListener("click", () => {
      const res = normalize(input.value.trim());
      const esperado = normalize(p.valor);

      if (res === esperado) {
        msg.textContent = "✓ Correcto";
        msg.className = "msg ok";
        input.disabled = true;
        btn.disabled = true;
        correctas.add(i);
        checkAllCorrect();
      } else {
        msg.textContent = "✗ Aún no es correcto";
        msg.className = "msg err";
      }
    });
  });
}

function checkAllCorrect() {
  if (correctas.size === PASAJES.length) {
    const vm = document.getElementById("valoresMsg");
    vm.textContent = "¡Excelente! Completaron todas las citas.";
    vm.className = "success";
    // Avanzar a la etapa 3
    document.getElementById("stage2").classList.add("hidden");
    document.getElementById("stage3").classList.remove("hidden");
  }
}

// === ETAPA 3 — Redacción (200+ palabras) ===
const area = document.getElementById("reflexion");
const contador = document.getElementById("contador");
const enviar = document.getElementById("enviar");

// También desactivar hints en el textarea por si el HTML no los trae (doble seguro)
["autocomplete","autocorrect","autocapitalize","spellcheck","inputmode"].forEach(attr=>{
  if (attr==="spellcheck") area.setAttribute(attr, "false");
  else if (attr==="inputmode") area.setAttribute(attr, "text");
  else area.setAttribute(attr, "off");
});

area.addEventListener("input", () => {
  const palabras = area.value.trim().split(/\s+/).filter(w => w.length > 0);
  contador.textContent = `Palabras: ${palabras.length}`;
  enviar.disabled = palabras.length < 200;
});

enviar.addEventListener("click", () => {
  // Pasar a etapa final
  document.getElementById("stage3").classList.add("hidden");
  document.getElementById("stage4").classList.remove("hidden");

  // Frase + texto del grupo
  document.getElementById("fraseFinal").textContent = FRASE_FINAL;

  // Insertar el texto redactado tal cual (con saltos de línea)
  const contenido = area.value
    .split(/\n/)
    .map(l => l.trim())
    .map(l => l ? `<p>${escapeHtml(l)}</p>` : "<p>&nbsp;</p>")
    .join("");

  document.getElementById("textoGrupo").innerHTML = contenido;
});

// Sanear HTML básico para mostrar el texto del grupo
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

