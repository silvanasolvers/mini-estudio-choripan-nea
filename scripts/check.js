const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const index = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
const server = fs.readFileSync(path.join(root, "server.js"), "utf8");

const required = [
  "Choripán NEA",
  "Tres fricciones entre el primer mensaje y un pedido o reserva.",
  "Un anfitrión digital hecho para Choripán NEA.",
  "De “quiero comer” a un pedido o reserva con contexto.",
  "Respondan este mismo chat",
  "RESPONDER: RUTA",
  "#131512",
  "#B4FF39",
  "Archivo-Variable.ttf",
  "JetBrainsMono-Variable.ttf"
];

const missing = required.filter((item) => !index.includes(item));
if (missing.length) {
  throw new Error("Missing required study markers: " + missing.join(", "));
}

if (/<form\b/i.test(index) || /<input\b/i.test(index) || /<textarea\b/i.test(index)) {
  throw new Error("The mini-study must not include a form or interactive lead capture fields.");
}

if (!server.includes('requestUrl.pathname === "/health"')) {
  throw new Error("Health endpoint is missing.");
}

for (const font of ["Archivo-Variable.ttf", "JetBrainsMono-Variable.ttf"]) {
  if (!fs.existsSync(path.join(root, "public", "fonts", font))) {
    throw new Error("Missing local font: " + font);
  }
}

console.log("OK: Choripán NEA conversion mini-study is structurally valid.");
