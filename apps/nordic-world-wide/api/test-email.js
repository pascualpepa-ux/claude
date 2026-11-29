/* /api/test-email — solo admin. Manda un email de confirmación de EJEMPLO para comprobar
   que el envío funciona. POST { to, lang } con cabecera x-admin-pass. */
const { isAdmin, readBody, send } = require("./_lib");
const { sendConfirmation, SITE } = require("./_mail");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { error: "METHOD" }); }
  if (!isAdmin(req)) return send(res, 401, { error: "UNAUTHORIZED" });
  const b = readBody(req);
  const to = String(b.to || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return send(res, 400, { error: "BAD_EMAIL" });
  const lang = b.lang === "en" ? "en" : "es";
  try {
    await sendConfirmation({
      lang, id: "cs_test_EJEMPLO000000", email: to,
      nombre: lang === "en" ? "Test Customer" : "Cliente de Prueba",
      direccion: "Calle Mayor 1, 28013 Madrid, ES",
      items: [{ nombre: "FJELL TEE — " + (lang === "en" ? "Size" : "Talla") + " M", cantidad: 1, importe: 36, foto: SITE + "/img/products/fjell-tee-frente.jpg" }],
      envio: 4.99, total: 40.99
    }, { subjectPrefix: "[PRUEBA] ", noBcc: true });
    return send(res, 200, { ok: true });
  } catch (err) {
    console.error("test-email", err.code || "", err.message);
    return send(res, err.code === "NO_MAIL_CONFIG" ? 503 : 502, { error: err.code === "NO_MAIL_CONFIG" ? "NO_MAIL_CONFIG" : "SEND_FAILED", code: err.responseCode || err.code || "" });
  }
};
