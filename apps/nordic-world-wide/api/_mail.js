/* Email de confirmación de compra — NORDIC WORLD WIDE
   Se envía desde la cuenta de iCloud del equipo (SITE_CONFIG.destinatario en js/config.js)
   por SMTP de iCloud. Necesita en Vercel:
     ICLOUD_APP_PASSWORD → contraseña de aplicación de Apple (appleid.apple.com → Contraseñas de apps)
   El cliente recibe el email en el idioma en que tenía la web (es / en).
   El equipo recibe una copia oculta (BCC) de cada confirmación, y las respuestas del cliente
   llegan a ese mismo correo. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SITE = process.env.SITE_URL || "https://nordicworldwide.vercel.app";

let cfgCache = null;
function siteConfig() {
  if (cfgCache) return cfgCache;
  for (const file of [path.join(process.cwd(), "js", "config.js"), path.join(__dirname, "..", "js", "config.js")]) {
    try {
      const sandbox = { window: {} };
      vm.runInNewContext(fs.readFileSync(file, "utf8"), sandbox, { timeout: 1000 });
      if (sandbox.window.SITE_CONFIG) return (cfgCache = sandbox.window.SITE_CONFIG);
    } catch (e) { /* siguiente ruta */ }
  }
  return (cfgCache = {});
}

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = (n, lang) => n.toLocaleString(lang === "en" ? "en-IE" : "es-ES", { style: "currency", currency: "EUR" });

const T = {
  es: {
    subject: "Tu pedido de NORDIC WORLD WIDE está confirmado",
    hi: (n) => (n ? "¡Hola, " + n + "!" : "¡Hola!"),
    thanks: "Gracias por tu compra. Hemos recibido tu pago y ya estamos preparando tu pedido.",
    order: "Tu pedido",
    shipping: "Envío",
    total: "Total pagado",
    shipTo: "Lo enviamos a",
    change: "¿Quieres cambiar algo?",
    changeText: "Si necesitas cambiar la talla o la dirección, responde a este email en los próximos 3 días y lo arreglamos antes del envío.",
    next: "Te avisaremos cuando salga tu pedido.",
    returns: "Cambios y devoluciones: 14 días",
    ref: "Referencia",
    sign: "El equipo de NORDIC WORLD WIDE",
    size: "Talla"
  },
  en: {
    subject: "Your NORDIC WORLD WIDE order is confirmed",
    hi: (n) => (n ? "Hi, " + n + "!" : "Hi!"),
    thanks: "Thanks for your purchase. We've received your payment and we're already getting your order ready.",
    order: "Your order",
    shipping: "Shipping",
    total: "Total paid",
    shipTo: "Shipping to",
    change: "Want to change something?",
    changeText: "If you need to change the size or the address, reply to this email within the next 3 days and we'll fix it before shipping.",
    next: "We'll let you know when your order ships.",
    returns: "Returns & exchanges: 14 days",
    ref: "Reference",
    sign: "The NORDIC WORLD WIDE team",
    size: "Size"
  }
};

/* order: { lang, nombre, email, direccion, items:[{nombre, cantidad, importe, foto}], envio, total, id } */
function buildEmail(order) {
  const lang = order.lang === "en" ? "en" : "es";
  // order.custom permite cambiar textos (asunto, intro, cierre) para emails especiales desde el admin.
  const t = Object.assign({}, T[lang], order.custom || {});
  const first = String(order.nombre || "").trim().split(/\s+/)[0] || "";
  const rows = order.items.map((i) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #e6e6e6;width:72px">${i.foto ? `<img src="${esc(i.foto)}" width="64" height="64" alt="" style="display:block;width:64px;height:64px;object-fit:cover;background:#f2f2f2">` : ""}</td>
          <td style="padding:12px 12px;border-bottom:1px solid #e6e6e6;font-size:14px;color:#0b0c0e"><strong>${esc(i.nombre)}</strong>${i.cantidad > 1 ? `<br><span style="color:#666">× ${i.cantidad}</span>` : ""}</td>
          <td style="padding:12px 0;border-bottom:1px solid #e6e6e6;font-size:14px;text-align:right;white-space:nowrap">${money(i.importe, lang)}</td>
        </tr>`).join("");

  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t.subject)}</title></head>
<body style="margin:0;padding:0;background:#efefef;font-family:Helvetica,Arial,sans-serif;color:#0b0c0e">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efefef"><tr><td align="center" style="padding:24px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff">
      <tr><td style="background:#0b0c0e;padding:28px 28px 24px">
        <img src="${SITE}/img/email-logo.png" width="263" height="48" alt="NORDIC WORLD WIDE" style="display:block;width:263px;height:48px;border:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:2px">
      </td></tr>
      <tr><td style="padding:32px 28px 8px">
        <h1 style="margin:0 0 12px;font-size:22px">${esc(t.hi(first))}</h1>
        <p style="margin:0;font-size:15px;line-height:1.6;color:#333">${esc(t.thanks)}</p>
      </td></tr>
      <tr><td style="padding:24px 28px 0">
        <div style="font-size:11px;font-weight:700;letter-spacing:3px;color:#666;text-transform:uppercase;margin-bottom:4px">${esc(t.order)}</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}
          <tr><td></td><td style="padding:12px 12px 4px;font-size:14px;color:#666">${esc(t.shipping)}</td><td style="padding:12px 0 4px;font-size:14px;text-align:right;color:#666">${money(order.envio, lang)}</td></tr>
          <tr><td></td><td style="padding:4px 12px;font-size:16px;font-weight:700">${esc(t.total)}</td><td style="padding:4px 0;font-size:16px;font-weight:700;text-align:right">${money(order.total, lang)}</td></tr>
        </table>
      </td></tr>
      ${order.direccion ? `<tr><td style="padding:24px 28px 0">
        <div style="font-size:11px;font-weight:700;letter-spacing:3px;color:#666;text-transform:uppercase;margin-bottom:6px">${esc(t.shipTo)}</div>
        <p style="margin:0;font-size:14px;line-height:1.5">${esc(order.nombre)}<br>${esc(order.direccion)}</p>
      </td></tr>` : ""}
      ${order.hideChange ? "" : `<tr><td style="padding:28px 28px 0">
        <div style="background:#eef6fc;border-left:4px solid #a9d6f5;padding:16px 18px">
          <div style="font-size:15px;font-weight:700;margin-bottom:6px">${esc(t.change)}</div>
          <div style="font-size:14px;line-height:1.55;color:#333">${esc(t.changeText)}</div>
        </div>
      </td></tr>`}
      <tr><td style="padding:24px 28px 32px;font-size:14px;line-height:1.6;color:#333">
        ${esc(t.next)}<br><br>${esc(t.sign)}
      </td></tr>
      <tr><td style="background:#0b0c0e;padding:18px 28px;font-size:12px;color:#9aa0a6;line-height:1.6">
        <a href="${SITE}" style="color:#ffffff;text-decoration:none;font-weight:700;letter-spacing:2px">NORDIC WORLD WIDE</a><br>
        <a href="${SITE}/devoluciones.html" style="color:#9aa0a6">${esc(t.returns)}</a>${order.id ? `<br>${esc(t.ref)}: ${esc(String(order.id).slice(-12))}` : ""}
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  const text = [
    t.hi(first), "", t.thanks, "", t.order + ":",
    ...order.items.map((i) => "- " + (i.cantidad > 1 ? i.cantidad + " × " : "") + i.nombre + " — " + money(i.importe, lang)),
    t.shipping + ": " + money(order.envio, lang), t.total + ": " + money(order.total, lang), "",
    order.direccion ? t.shipTo + ": " + order.nombre + ", " + order.direccion : "", "",
    order.hideChange ? "" : t.change + " " + t.changeText, "", t.next, "", t.sign, SITE
  ].join("\n");

  return { subject: t.subject, html, text };
}

async function sendConfirmation(order, opts) {
  opts = opts || {};
  const cfg = siteConfig();
  const user = (process.env.SMTP_USER || cfg.destinatario || "").trim();
  const pass = (process.env.ICLOUD_APP_PASSWORD || process.env.SMTP_PASS || "").trim().replace(/\s+/g, "");
  if (!user || !pass) { const e = new Error("NO_MAIL_CONFIG"); e.code = "NO_MAIL_CONFIG"; throw e; }
  const nodemailer = require("nodemailer");
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.mail.me.com", port: Number(process.env.SMTP_PORT || 587), secure: false,
    auth: { user, pass }
  });
  const mail = buildEmail(order);
  return transport.sendMail({
    from: { name: "NORDIC WORLD WIDE", address: user },
    to: order.email,
    bcc: opts.noBcc ? undefined : user,           // copia para el equipo: "se mandó la confirmación"
    replyTo: user,                                 // las respuestas del cliente llegan al equipo
    subject: (opts.subjectPrefix || "") + mail.subject,
    html: mail.html,
    text: mail.text
  });
}

module.exports = { buildEmail, sendConfirmation, siteConfig, SITE };
