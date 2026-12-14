/* /api/stripe-webhook — Stripe avisa aquí cuando alguien termina de pagar
   (evento checkout.session.completed) y mandamos el email de confirmación al cliente.
   Necesita en Vercel: STRIPE_WEBHOOK_SECRET (whsec_…, de Stripe → Developers → Webhooks)
   y ICLOUD_APP_PASSWORD (ver api/_mail.js). */
const crypto = require("crypto");
const { sendConfirmation, SITE } = require("./_mail");
const { findProduct } = require("./_catalog");

const SECRET = () => (process.env.STRIPE_SECRET_KEY || "").trim();
const WH = () => (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
const STRIPE = process.env.STRIPE_API_BASE || "https://api.stripe.com/v1";

function rawBody(req) {
  if (Buffer.isBuffer(req.body)) return Promise.resolve(req.body);
  if (typeof req.body === "string") return Promise.resolve(Buffer.from(req.body));
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

// Comprobación de la firma de Stripe (cabecera Stripe-Signature: t=…,v1=…)
function verify(buf, header, secret) {
  const parts = {};
  String(header || "").split(",").forEach((kv) => {
    const i = kv.indexOf("=");
    if (i > 0) (parts[kv.slice(0, i)] = parts[kv.slice(0, i)] || []).push(kv.slice(i + 1));
  });
  const t = (parts.t || [])[0];
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 600) return false;
  const expected = crypto.createHmac("sha256", secret).update(t + "." + buf.toString("utf8")).digest("hex");
  return (parts.v1 || []).some((sig) => sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.statusCode = 405; return res.end(); }
  const buf = await rawBody(req);
  if (!WH() || !verify(buf, req.headers["stripe-signature"], WH())) { res.statusCode = 400; return res.end("bad signature"); }

  let event;
  try { event = JSON.parse(buf.toString("utf8")); } catch (e) { res.statusCode = 400; return res.end(); }
  if (event.type !== "checkout.session.completed") { res.statusCode = 200; return res.end("ignored"); }

  try {
    const id = event.data.object.id;
    const r = await fetch(STRIPE + "/checkout/sessions/" + encodeURIComponent(id) + "?expand[]=line_items", { headers: { Authorization: "Bearer " + SECRET() } });
    const s = await r.json();
    if (!r.ok) throw new Error("Stripe " + r.status);
    if (s.payment_status !== "paid") { res.statusCode = 200; return res.end("not paid"); }

    const ship = (s.collected_information && s.collected_information.shipping_details) || s.shipping_details || {};
    const a = ship.address || {};
    const c = s.customer_details || {};
    const lang = (s.metadata && s.metadata.lang) === "en" || String(s.locale || "").startsWith("en") ? "en" : "es";
    // Fotos: se buscan en el catálogo por el orden del pedido guardado en metadata ("1x id talla, …")
    const ids = String((s.metadata && s.metadata.pedido) || "").split(",").map((x) => (x.trim().match(/^\d+x ([a-z0-9-]+)/) || [])[1]);
    const items = ((s.line_items && s.line_items.data) || []).map((li, n) => {
      const p = ids[n] && findProduct(ids[n]);
      const foto = p && p.fotos && p.fotos[0];
      return { nombre: li.description, cantidad: li.quantity, importe: (li.amount_total || 0) / 100, foto: foto ? SITE + "/" + foto.replace(/^\//, "") : "" };
    });
    if (!c.email) { res.statusCode = 200; return res.end("no email"); }

    await sendConfirmation({
      lang, id: s.id, email: c.email,
      nombre: ship.name || c.name || "",
      direccion: [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" "), a.state, a.country].filter(Boolean).join(", "),
      items, envio: ((s.total_details && s.total_details.amount_shipping) || 0) / 100, total: (s.amount_total || 0) / 100
    }, { subjectPrefix: s.livemode ? "" : "[PRUEBA] " });
    res.statusCode = 200; return res.end("sent");
  } catch (err) {
    console.error("webhook", err.code || "", err.message);
    res.statusCode = 500; return res.end("error"); // Stripe lo reintenta
  }
};

// Stripe necesita el cuerpo original para comprobar la firma.
module.exports.config = { api: { bodyParser: false } };
