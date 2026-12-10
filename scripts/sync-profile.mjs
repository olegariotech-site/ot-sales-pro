// Atualiza o HTML estático de fallback e os metadados a partir da configuração.
// Sem framework, backend, dependência de build em produção ou conteúdo remoto.
import { readFile, writeFile } from 'node:fs/promises';
import { profile } from '../assets/js/profile.js';
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const file = new URL('../index.html', import.meta.url);
let html = await readFile(file, 'utf8');
html = html.replace(/(<([a-z]+)\b[^>]*\bdata-bind="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (match, opening, tag, key, content, closing) => typeof profile[key] === 'string' ? opening + escape(profile[key]) + closing : match);
html = html.replace(/<([a-z]+)([^>]*\bdata-image="([^"]+)"[^>]*)>/g, (match, tag, attrs, key) => {
  const value = profile[key];
  if (typeof value !== 'string' || !/^assets\/images\/[a-z0-9._-]+$/i.test(value)) return match;
  const attribute = tag === 'link' ? 'href' : 'src';
  return '<' + tag + attrs.replace(new RegExp('\\b' + attribute + '="[^"]*"'), attribute + '="' + escape(value) + '"') + '>';
});
html = html.replace(/<title>.*?<\/title>/, `<title>${escape(profile.name)} | OT SALES PRO</title>`);
html = html.replace(/(<meta name="description" content=")[^"]*/, `$1${escape(`${profile.name}. ${profile.specialty}. Perfil demonstrativo do OT SALES PRO, da OLEGARIO TECH.`)}`);
html = html.replace(/(<meta property="og:title" content=")[^"]*/, `$1${escape(profile.name)} | OT SALES PRO`);
html = html.replace(/(<a class="signature"[^>]*aria-label=")[^"]*/, `$1${escape(profile.initials)} — ${escape(profile.name)}, início`);
const photo = profile.photograph;
const logo = profile.brandLogoVariants;
const sources = (base, sizes) => sizes.map(size => `${base}-${size}.webp ${size}w`).join(', ');
const setAttribute = (tag, attribute, value) =>
  tag.replace(new RegExp(`\\b${attribute}="[^"]*"`), () => `${attribute}="${escape(value)}"`);
html = html.replace(/<link[^>]*\bdata-portrait-preload>/, tag =>
  setAttribute(setAttribute(tag, 'imagesrcset', sources(photo.base, photo.sizes)), 'imagesizes', photo.displaySizes));
html = html.replace(/<img id="portrait"[^>]*>/, tag => {
  tag = setAttribute(tag, 'src', `${photo.base}-800.webp`);
  tag = setAttribute(tag, 'srcset', sources(photo.base, photo.sizes));
  tag = setAttribute(tag, 'sizes', photo.displaySizes);
  return setAttribute(tag, 'alt', photo.alt);
});
html = html.replace(/<img[^>]*\bdata-brand-logo>/g, tag =>
  setAttribute(setAttribute(tag, 'src', `${logo.base}-${logo.widths[0]}.webp`), 'srcset', sources(logo.base, logo.widths)));
html = html.replace(/<link[^>]*\bdata-brand-icon>/, tag =>
  setAttribute(tag, 'href', `${logo.base}-${logo.widths[0]}.webp`));
html = html.replace(/(<p data-trajectory-intro>)[\s\S]*?(<\/p>)/, `$1${escape(profile.trajectory.introduction)}$2`);
html = html.replace(/(<ul class="brand-history"[^>]*>)[\s\S]*?(<\/ul>)/g, `$1${profile.trajectory.brands.map(brand => `<li>${escape(brand)}</li>`).join('')}$2`);
html = html.replace(/(<div class="expertise"[^>]*>)[\s\S]*?(<\/div>)/, `$1${profile.trajectory.pillars.map(pillar => `<article><h3>${escape(pillar.title)}</h3><p>${escape(pillar.text)}</p></article>`).join('')}$2`);
html = html.replace(/<([a-z]+)([^>]*\bdata-(?:module|nav)="([^"]+)"[^>]*)>/g, (match, tag, attrs, module) => `<${tag}${attrs.replace(/\s+hidden(?=[\s>]|$)/g, '')}${profile.modules[module] === false ? ' hidden' : ''}>`);
html = html.replace(/<a([^>]*\bdata-lead-link[^>]*)>/g, (match, attrs) => `<a${attrs.replace(/\s+hidden(?=[\s>]|$)/g, '')}${profile.modules.smartLead ? '' : ' hidden'}>`);
await writeFile(file, html);
console.log('HTML estático e metadados sincronizados com assets/js/profile.js.');
