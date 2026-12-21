/* /api/order-email — solo admin. Manda a un cliente un email con la marca NORDIC sobre su pedido,
   con textos a medida (por ejemplo, "perdón por la demora").
   POST { id: "cs_…", lang?: "es"|"en", subject, thanks, next, hideChange? }  (cabecera x-admin-pass) */
const { isAdmin, readBody, send } = require("./_lib");
const { sendConfirmation, SITE } = require("./_mail");
const { findProduct } = require("./_catalog");

const SECRET = () => (process.env.STRIPE_SECRET_KEY || "").trim();
const STRIPE = process.env.STRIPE_API_BASE || "https://api.stripe.com/v1";

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { error: "METHOD" }); }
  if (!isAdmin(req)) return send(res, 401, { error: "UNAUTHORIZED" });
  const b = readBody(req);
  const id = String(b.id || "");
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return send(res, 400, { error: "BAD_REQUEST" });
  try {
    const r = await fetch(STRIPE + "/checkout/sessions/" + encodeURIComponent(id) + "?expand[]=line_items", { headers: { Authorization: "Bearer " + SECRET() } });
    const s = await r.json();
    if (!r.ok) return send(res, 502, { error: "STRIPE" });
    const c = s.customer_details || {};
    if (!c.email) return send(res, 400, { error: "NO_EMAIL" });
    const ship = (s.collected_information && s.collected_information.shipping_details) || s.shipping_details || {};
    const a = ship.address || {};
    const lang = b.lang === "en" || b.lang === "es" ? b.lang : ((s.metadata && s.metadata.lang) === "en" ? "en" : "es");
    const ids = String((s.metadata && s.metadata.pedido) || "").split(",").map((x) => (x.trim().match(/^\d+x ([a-z0-9-]+)/) || [])[1]);
    const clip = (v) => (v == null ? undefined : String(v).slice(0, 1500));
    await sendConfirmation({
      lang, id: s.id, email: c.email,
      nombre: ship.name || c.name || "",
      direccion: [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" "), a.state, a.country].filter(Boolean).join(", "),
      items: ((s.line_items && s.line_items.data) || []).map((li, n) => {
        const p = ids[n] && findProduct(ids[n]); const foto = p && p.fotos && p.fotos[0];
        return { nombre: li.description, cantidad: li.quantity, importe: (li.amount_total || 0) / 100, foto: foto ? SITE + "/" + foto.replace(/^\//, "") : "" };
      }),
      envio: ((s.total_details && s.total_details.amount_shipping) || 0) / 100,
      total: (s.amount_total || 0) / 100,
      hideChange: !!b.hideChange,
      custom: Object.fromEntries(Object.entries({ subject: clip(b.subject), thanks: clip(b.thanks), next: clip(b.next) }).filter(([, v]) => v))
    });
    return send(res, 200, { ok: true });
  } catch (err) {
    console.error("order-email", err.code || "", err.message);
    return send(res, 502, { error: "SEND_FAILED" });
  }
};
