import "server-only";

export const DEFAULT_VIP_WHATSAPP_INVITE_URL = "https://chat.whatsapp.com/FcH9DvIJNbAFHj63cPeCcj";

export function escapeEmailHtml(value: unknown) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function layout(label: string, title: string, introduction: string, content: string) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:#f7f5ee;color:#222d2a;font-family:Arial,Helvetica,sans-serif"><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f7f5ee"><tr><td align="center" style="padding:32px 16px"><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden"><tr><td style="background:#173e36;padding:30px 32px;text-align:center"><p style="margin:0;color:#d9bc80;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase">AFORMATIVO UNIVERSITY</p><h1 style="margin:15px 0 0;color:#ffffff;font-family:Georgia,serif;font-size:30px;font-weight:normal;line-height:1.2">El Viaje hacia la Salud</h1><p style="margin:12px 0 0;color:#e7eee8;font-size:13px">Esta vez, el destino eres tú.</p></td></tr><tr><td style="padding:34px 32px 28px"><p style="margin:0 0 8px;color:#9a773d;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase">${label}</p><h2 style="margin:0 0 18px;color:#173e36;font-family:Georgia,serif;font-size:27px;font-weight:normal;line-height:1.25">${title}</h2><p style="margin:0 0 22px;font-size:16px;line-height:1.65">${introduction}</p>${content}</td></tr><tr><td style="padding:22px 32px;background:#e8efe7;color:#4b6258;font-size:12px;line-height:1.6"><strong style="color:#173e36">Aformativo University</strong><br>Conocimiento para aprender a vivir.<br>¿Necesitas ayuda? <a href="mailto:manager@ajamaker.com" style="color:#173e36">manager@ajamaker.com</a></td></tr></table></td></tr></table></body></html>`;
}

function schedule(vip: boolean) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f1f5ef;border:1px solid #d9e5d9;border-radius:12px"><tr><td style="padding:20px 22px;font-size:14px;line-height:1.8"><strong style="color:#173e36">Tu itinerario</strong><br>${vip ? "Bienvenida VIP: 11 de diciembre de 2026 · 7:00 p.m.<br>" : ""}Inicio: 12 de diciembre de 2026 · 9:00 a.m.<br>Un territorio por día durante 7 días<br>Repetición diaria: 7:00 p.m.<br>Horario de Costa Rica${vip ? "<br>Grabaciones disponibles hasta 7 días después de finalizar el viaje" : ""}</td></tr></table>`;
}

export function freeRegistrationEmail(name: string) {
  return layout("Inscripción gratuita confirmada", "¡Ya eres parte del viaje!", `Hola, ${escapeEmailHtml(name)}. Qué alegría que hayas decidido comenzar este recorrido. Tu inscripción gratuita está confirmada y tendrás acceso al viaje completo.`, `${schedule(false)}<p style="margin:22px 0 0;font-size:15px;line-height:1.65">Te compartiremos la información necesaria para comenzar. No necesitas prepararte ni tomar apuntes: trae tu curiosidad.</p><p style="margin:20px 0 0;color:#173e36;font-family:Georgia,serif;font-size:20px">Nos vemos en la primera parada.</p>`);
}

export function vipBuyerEmail(name: string, groupUrl?: string) {
  const groupContent = groupUrl && /^https:\/\/chat\.whatsapp\.com\//.test(groupUrl)
    ? `<table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr><td align="center" style="padding:24px 0 5px"><a href="${escapeEmailHtml(groupUrl)}" style="display:inline-block;padding:15px 24px;border-radius:999px;background:#be9752;color:#173e36;font-size:14px;font-weight:bold;text-decoration:none">ENTRAR AL GRUPO VIP</a></td></tr></table>`
    : `<p style="margin:22px 0 0;font-size:15px;line-height:1.65">Te enviaremos la invitación al grupo VIP de WhatsApp por separado.</p>`;
  return layout("Compra VIP confirmada", "Bienvenido a primera clase", `Hola, ${escapeEmailHtml(name)}. Tu pago e inscripción VIP están confirmados. Harás el mismo viaje completo con acompañamiento y beneficios adicionales.`, `${schedule(true)}${groupContent}<p style="margin:22px 0 0;font-size:15px;line-height:1.65">Pronto recibirás los siguientes detalles del recorrido. Gracias por ayudar a que este conocimiento siga llegando gratuitamente a más personas.</p>`);
}

export function vipInternalEmail(name: string, email: string, checkoutId: unknown, amount: unknown, currency: unknown) {
  const formattedAmount = typeof amount === "number" && typeof currency === "string" ? `${(amount / 100).toFixed(2)} ${currency}` : "No disponible";
  return layout("Nueva compra VIP", "Un nuevo viajero se ha inscrito", `Se confirmó una compra VIP para ${escapeEmailHtml(name)}.`, `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f1f5ef;border-radius:12px"><tr><td style="padding:20px 22px;font-size:14px;line-height:1.9"><strong>Nombre:</strong> ${escapeEmailHtml(name)}<br><strong>Correo:</strong> ${escapeEmailHtml(email)}<br><strong>Checkout:</strong> ${escapeEmailHtml(checkoutId)}<br><strong>Monto:</strong> ${escapeEmailHtml(formattedAmount)}</td></tr></table><p style="margin:20px 0 0;font-size:14px">El correo del comprador incluye la invitación al grupo VIP de WhatsApp.</p>`);
}
