import { profile, interests, ot } from './profile.js';
import { track } from './events.js';
import { approvedUrl, copyText, download, vcard } from './utils.js';

const $ = selector => document.querySelector(selector);
const publicUrl = approvedUrl(profile.publicUrl);
let toastTimer;
let copyTrigger;
function notify(message) {
  clearTimeout(toastTimer);
  $('#status').textContent = message;
  toastTimer = setTimeout(() => { $('#status').textContent = ''; }, 6500);
}
async function copy(value, success) {
  copyTrigger = document.activeElement;
  const manual = $('#manual-copy');
  const container = document.querySelector('dialog[open]') || document.body;
  if (manual.parentElement !== container) container.append(manual);
  const copied = await copyText(value, $('#manual-copy-text'));
  manual.hidden = copied;
  if (!copied) { $('#manual-copy-text').focus(); $('#manual-copy-text').select(); }
  notify(copied ? success : 'A cópia automática não está disponível. O texto está selecionado para copiar.');
  return copied;
}

// O conteúdo textual usa textContent. Nenhum HTML ou script vem da configuração.
document.querySelectorAll('[data-bind]').forEach(element => {
  const value = profile[element.dataset.bind];
  if (typeof value === 'string') element.textContent = value;
});
document.querySelectorAll('[data-image]').forEach(element => {
  const value = profile[element.dataset.image];
  if (typeof value === 'string' && /^assets\/images\/[a-z0-9._-]+$/i.test(value)) element.setAttribute(element.tagName === 'LINK' ? 'href' : 'src', value);
});
document.title = `${profile.name} | OT SALES PRO`;
for (const [token, value] of Object.entries(profile.theme)) {
  if (/^#[0-9a-f]{6}$/i.test(value)) document.documentElement.style.setProperty(`--${token}`, value);
}
const photo = profile.photograph;
$('#portrait').src = `${photo.base}-800.webp`;
$('#portrait').alt = photo.alt;
$('.hero-portrait source').srcset = photo.sizes.map(size => `${photo.base}-${size}.webp ${size}w`).join(', ');
for (const [name, enabled] of Object.entries(profile.modules)) {
  if (enabled) continue;
  document.querySelectorAll(`[data-module="${name}"], [data-nav="${name}"]`).forEach(element => { element.hidden = true; });
  if (name === 'smartLead') document.querySelectorAll('[data-lead-link]').forEach(element => { element.hidden = true; });
}
const brands = $('#brand-history');
brands.replaceChildren(...profile.trajectory.brands.map(brand => {
  const item = document.createElement('li'); item.textContent = brand; return item;
}));
$('[data-trajectory-intro]').textContent = profile.trajectory.introduction;
$('#expertise').replaceChildren(...profile.trajectory.pillars.map(pillar => {
  const article = document.createElement('article');
  const title = document.createElement('h3'); title.textContent = pillar.title;
  const text = document.createElement('p'); text.textContent = pillar.text;
  article.append(title, text); return article;
}));

const options = $('#interest-options');
for (const [id, label, caption] of interests) {
  const option = document.createElement('label'); option.className = 'interest-option';
  const input = document.createElement('input'); input.type = 'radio'; input.name = 'interest'; input.value = id; input.required = true;
  const span = document.createElement('span');
  const title = document.createElement('strong'); title.textContent = label;
  const detail = document.createElement('small'); detail.textContent = caption;
  span.append(title, detail); option.append(input, span); options.append(option);
  input.addEventListener('change', () => {
    $('#prepare-lead').disabled = false;
    $('#lead-hint').textContent = `${label} selecionado. Prepare uma prévia, sem envio.`;
    track('select_interest', { interest: id, module: 'smart_lead' });
  });
}
$('#lead-form').addEventListener('submit', event => {
  event.preventDefault();
  const selected = new FormData(event.currentTarget).get('interest');
  const interest = interests.find(item => item[0] === selected);
  if (!interest) return;
  $('#lead-message').value = `[DEMONSTRAÇÃO — SEM ENVIO]\nOlá, ${profile.name}! Meu interesse é: ${interest[1]}. Gostaria de conversar sobre as possibilidades e os próximos passos.\nMensagem de exemplo do OT SALES PRO. Não representa solicitação real de atendimento.`;
  $('#lead-form').hidden = true;
  $('#lead-result').hidden = false;
  $('#lead-message').focus();
});
$('#copy-lead').addEventListener('click', () => copy($('#lead-message').value, 'Mensagem demonstrativa copiada. Nenhuma solicitação foi enviada.'));
$('#reset-lead').addEventListener('click', () => {
  $('#lead-result').hidden = true; $('#lead-form').hidden = false;
  const current = $('[name="interest"]:checked');
  if (current) current.focus();
});

const shareText = `${profile.name} — ${profile.specialty}. Conheça a apresentação demonstrativa do OT SALES PRO. Seu nome. Sua marca. Sua performance.`;
async function share(text, module) {
  const data = { title: `${profile.name} | OT SALES PRO`, text, ...(publicUrl ? { url: publicUrl } : {}) };
  if (navigator.share) {
    try {
      await navigator.share(data);
      track('share_profile', { method: 'native', module, status: 'completed' });
      notify('Compartilhamento concluído pelo sistema.');
      return;
    } catch (error) {
      if (error.name === 'AbortError') {
        track('share_profile', { method: 'native', module, status: 'cancelled' });
        notify('Compartilhamento cancelado.');
        return;
      }
    }
  }
  const copied = await copy(`${text}${publicUrl ? `\n${publicUrl}` : ''}`, publicUrl ? 'Apresentação e endereço copiados.' : 'Apresentação copiada. O endereço público aguarda homologação.');
  track('share_profile', { method: copied ? 'copy' : 'manual', module, status: copied ? 'completed' : 'pending' });
}
$('#share-profile').addEventListener('click', () => share(shareText, 'smart_card'));
$('#save-contact').addEventListener('click', () => {
  download(vcard(profile), 'text/vcard;charset=utf-8', 'contato-profissional-demo.vcf');
  track('save_contact', { module: 'smart_card', status: 'download_requested' });
  notify('Cartão demonstrativo preparado para download. Sem telefone ou e-mail pessoal.');
});
if (publicUrl) {
  $('#copy-url').disabled = false;
  $('#copy-url').textContent = 'Copiar endereço';
  $('#url-status').textContent = 'Endereço homologado disponível. O QR Code deve ser gerado para este mesmo endereço antes da distribuição.';
  $('#copy-url').addEventListener('click', async () => {
    const copied = await copy(publicUrl, 'Endereço do perfil copiado.');
    track('share_profile', { module: 'smart_card', method: copied ? 'url_copy' : 'manual', status: copied ? 'completed' : 'pending' });
  });
}
const socials = profile.social.filter(item => approvedUrl(item.url));
for (const social of socials) {
  const link = document.createElement('a'); link.href = approvedUrl(social.url); link.textContent = social.label;
  link.target = '_blank'; link.rel = 'noopener noreferrer'; $('#social-links').append(link);
}
$('#social-links').hidden = socials.length === 0;

const dialogs = document.querySelectorAll('dialog');
function showDialog(selector) { $(selector).showModal(); }
$('#open-privacy').addEventListener('click', () => showDialog('#privacy-dialog'));
$('#open-vehicle').addEventListener('click', () => {
  track('click_vehicle', { module: 'smart_share', status: 'demo_opened' });
  showDialog('#vehicle-dialog');
});
for (const dialog of dialogs) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) {
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  } });
}
// Arte autocontida: imagens locais incorporadas ao SVG apenas quando solicitado.
async function localJpegData(path) {
  if (!/^assets\/images\/[a-z0-9._-]+\.jpe?g$/i.test(path)) throw new Error('invalid asset');
  const response = await fetch(path);
  if (!response.ok) throw new Error('asset unavailable');
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] !== 255 || bytes[1] !== 216 || bytes.length > 500000) throw new Error('invalid JPEG');
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return 'data:image/jpeg;base64,' + btoa(binary);
}
$('#download-share').addEventListener('click', async () => {
  try {
    const [vehicle, brand] = await Promise.all([localJpegData(profile.vehicleImage), localJpegData(profile.brandLogo)]);
    const svg = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#080b10"/><image id="brand" x="444" y="20" width="192" height="192"/><text x="540" y="250" text-anchor="middle" fill="#c9a96e" font-family="Arial,sans-serif" font-size="23" letter-spacing="4">OT SMART SHARE</text><text id="model" x="540" y="324" text-anchor="middle" fill="#f5f3ef" font-family="Georgia,serif" font-size="58"/><image id="vehicle" x="0" y="360" width="1080" height="720" preserveAspectRatio="xMidYMid meet"/><path d="M64 1114H1016" stroke="#c9a96e"/><text id="share-signature" x="64" y="1180" fill="#f5f3ef" font-family="Georgia,serif" font-size="46"/><text x="64" y="1226" fill="#c9a96e" font-family="Arial,sans-serif" font-size="24">SIGNATURE AUTOMOTIVE · DEMONSTRAÇÃO</text><text x="64" y="1290" fill="#f5f3ef" font-family="Arial,sans-serif" font-size="24">Sem oferta, preço ou disponibilidade. Não representa estoque.</text></svg>', 'image/svg+xml');
    svg.querySelector('#brand').setAttribute('href', brand);
    svg.querySelector('#vehicle').setAttribute('href', vehicle);
    svg.querySelector('#model').textContent = profile.vehicleName;
    svg.querySelector('#share-signature').textContent = profile.name;
    download(new XMLSerializer().serializeToString(svg), 'image/svg+xml;charset=utf-8', 'ot-smart-share-demonstracao.svg');
    track('share_profile', { module: 'smart_share', method: 'artwork', status: 'download_requested' });
    notify('Arte demonstrativa preparada para download.');
  } catch { notify('Não foi possível preparar a arte. Tente novamente.'); }
});
$('#share-vehicle').addEventListener('click', () => share(`${profile.name} | OT Smart Share — apresentação demonstrativa do ${profile.vehicleName}, sem oferta, estoque, preço ou disponibilidade. Demonstração do OT SALES PRO.`, 'smart_share'));
$('#ot-whatsapp').href = `https://wa.me/${ot.whatsapp}?text=${encodeURIComponent(ot.message)}`;
$('#ot-whatsapp').addEventListener('click', () => {
  track('click_ot_sales_pro', { module: 'b2b', destination: 'ot_whatsapp', status: 'requested' });
  track('click_whatsapp', { module: 'b2b', destination: 'ot_institutional', status: 'requested' });
});
$('#close-copy').addEventListener('click', () => { $('#manual-copy').hidden = true; copyTrigger?.focus(); });
