// Contrato interno, sem persistência, identificadores, rede ou integração externa.
const allowed = new Set(['click_whatsapp', 'select_interest', 'share_profile', 'save_contact', 'click_vehicle', 'click_ot_sales_pro']);
export function track(name, properties = {}) {
  if (!allowed.has(name)) return;
  const safe = {};
  for (const key of ['module', 'interest', 'method', 'status', 'destination']) {
    if (typeof properties[key] === 'string') safe[key] = properties[key].slice(0, 80);
  }
  window.dispatchEvent(new CustomEvent('ot:event', {
    detail: Object.freeze({ name, properties: Object.freeze(safe) }),
  }));
}
