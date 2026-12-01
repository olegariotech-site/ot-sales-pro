export function approvedUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export async function copyText(text, fallback) {
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* seleção manual abaixo */ }
  }
  fallback.value = text;
  fallback.hidden = false;
  return false;
}

export function download(contents, type, name) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function vcard(profile) {
  const escape = value => String(value).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:;${escape(profile.name)};;;`, `FN:${escape(profile.name)}`, `TITLE:${escape(profile.specialty)}`];
  if (profile.contact.phone) lines.push(`TEL;TYPE=CELL:${escape(profile.contact.phone)}`);
  if (profile.contact.email) lines.push(`EMAIL:${escape(profile.contact.email)}`);
  const url = approvedUrl(profile.publicUrl);
  if (url) lines.push(`URL:${url}`);
  if (profile.demo) lines.push('NOTE:Cartão demonstrativo OT SALES PRO. Sem atendimento automotivo ativo.');
  lines.push('END:VCARD');
  // vCard 3.0: dobrar linhas sem cortar caracteres UTF-8 (máximo 75 octetos).
  return lines.map(line => {
    const encoder = new TextEncoder();
    let result = '', current = '';
    for (const char of line) {
      if (encoder.encode(current + char).length > 75) { result += current + '\r\n'; current = ' '; }
      current += char;
    }
    return result + current;
  }).join('\r\n') + '\r\n';
}
