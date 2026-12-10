import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { chromium, devices } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { startServer } from './server.mjs';
import { launchOptions } from './browser.mjs';
import { profile, interests } from '../assets/js/profile.js';
import { approvedUrl, vcard } from '../assets/js/utils.js';

const { server, url } = await startServer();
const browser = await chromium.launch(await launchOptions());
const report = { measuredAt: new Date().toISOString(), browser: browser.version(), checks: [], errors: [], requests: [], accessibility: [] };
const check = (name, condition) => { assert.ok(condition, name); report.checks.push(name); };
await mkdir('docs/evidence', { recursive: true });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') report.errors.push(message.text()); });
  page.on('request', request => report.requests.push({ url: request.url(), method: request.method() }));
  await page.addInitScript(() => { window.testEvents = []; window.addEventListener('ot:event', event => window.testEvents.push(event.detail)); Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
  await page.goto(url); await page.evaluate(() => document.fonts.ready);
  check('Seis interesses renderizados', await page.locator('[name="interest"]').count() === 6);
  check('Retrato carregado', await page.locator('#portrait').evaluate(image => image.complete && image.naturalWidth > 0));
  check('CTA principal apresenta o produto B2B', await page.locator('.hero-actions .button').getAttribute('href') === '#ot-sales-pro');
  const logo = page.locator('.brand-symbol img');
  await logo.evaluate(img => img.decode());
  check('Cabeçalho carrega uma variante responsiva do logo', await logo.evaluate(img =>
    img.naturalWidth > 0 && /alexandre-olegario-logo-(128|256|384)\.webp$/.test(img.currentSrc)));
  check('Favicon usa a identidade pessoal', await page.locator('link[rel=icon]').getAttribute('href') ===
    `${profile.brandLogoVariants.base}-${profile.brandLogoVariants.widths[0]}.webp`);
  check('Logotipo JPEG original preservado para a arte', (await readFile(profile.brandLogo)).length === 54226);
  check('Legenda preservada sem inscrição de canto', await page.locator('.hero-portrait figcaption').innerText() ===
    'Confiança se constrói.\nEm cada conversa.');
  check('Preload do retrato corresponde ao recurso prioritário', await page.evaluate(() => {
    const portrait = document.querySelector('#portrait');
    const preload = document.querySelector('link[data-portrait-preload]');
    return portrait.fetchPriority === 'high' && preload.imageSrcset === portrait.srcset && preload.imageSizes === portrait.sizes;
  }));
  await page.locator('.vehicle-figure img').scrollIntoViewIfNeeded();
  await page.locator('.vehicle-figure img').evaluate(img => img.decode());
  check('Fotografia do veículo real carregada', await page.locator('.vehicle-figure img').evaluate(img => img.naturalWidth === 900 && img.naturalHeight === 600));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  check('Preparação bloqueada até escolher interesse', await page.locator('#prepare-lead').isDisabled());
  await page.screenshot({ path: 'docs/evidence/desktop-1440.png', fullPage: true });
  await page.screenshot({ path: 'docs/evidence/desktop-hero-1440.png' });
  const desktopAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  report.accessibility.push({ state: 'desktop', violations: desktopAxe.violations });
  for (const [id, label] of interests) {
    await page.locator(`[name="interest"][value="${id}"]`).check();
    await page.locator('#prepare-lead').click();
    const message = await page.locator('#lead-message').inputValue();
    check(`Mensagem contextualizada: ${label}`, message.includes(label) && message.includes('DEMONSTRAÇÃO') && message.includes('SEM ENVIO'));
    await page.locator('#reset-lead').click();
  }
  await page.locator('[value="novo"]').check(); await page.locator('#prepare-lead').click();
  await page.locator('#copy-lead').click();
  check('Cópia real da mensagem no clipboard', (await page.evaluate(() => navigator.clipboard.readText())).includes('Veículo novo'));
  check('Sem envio de formulários', report.requests.every(request => request.method === 'GET'));
  await page.locator('#reset-lead').click();
  const downloadWait = page.waitForEvent('download');
  await page.locator('#save-contact').click();
  const contact = await downloadWait;
  const card = await readFile(await contact.path(), 'utf8');
  check('vCard baixado com identidade e aviso', card.includes('Alexandre Olegario') && card.includes('BEGIN:VCARD') && card.replace(/\r\n /g, '').includes('demonstrativo'));
  check('vCard sem telefone, e-mail ou URL inventados', !/^(TEL|EMAIL|URL)[:;]/m.test(card));
  await page.locator('#share-profile').click();
  const share = await page.evaluate(() => navigator.clipboard.readText());
  check('Compartilhamento alternativo real por cópia', share.includes(profile.name) && !share.includes('127.0.0.1'));
  check('Copiar URL explicitamente pendente', await page.locator('#copy-url').isDisabled());
  await page.locator('#open-vehicle').click();
  check('Smart Share abre modal', await page.locator('#vehicle-dialog').evaluate(dialog => dialog.open));
  const vehicleAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  report.accessibility.push({ state: 'vehicle-modal', violations: vehicleAxe.violations });
  const artWait = page.waitForEvent('download'); await page.locator('#download-share').click();
  const art = await readFile(await (await artWait).path(), 'utf8');
  check('Arte baixada com assinatura e aviso demonstrativo', art.includes(profile.name) && art.includes('Sem oferta, preço ou disponibilidade'));
  check('Arte inclui veículo real e logo local autocontidos', art.includes(profile.vehicleName) && (art.match(/data:image\/jpeg;base64,/g) || []).length === 2 && !art.includes('concept-gt.svg'));
  check('Modal apresenta a mesma fotografia da vitrine', await page.locator('#vehicle-dialog .share-preview').getAttribute('src') === profile.vehicleImage);
  await page.keyboard.press('Escape');
  check('Escape fecha modal e devolve foco', !(await page.locator('#vehicle-dialog').evaluate(dialog => dialog.open)) && await page.locator('#open-vehicle').evaluate(element => element === document.activeElement));
  await page.locator('#open-privacy').click();
  const privacyAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  report.accessibility.push({ state: 'privacy-modal', violations: privacyAxe.violations });
  check('Privacidade acessível e modal funcional', await page.locator('#privacy-dialog').evaluate(dialog => dialog.open));
  await page.locator('#privacy-dialog [data-close]').click();
  const whatsapp = new URL(await page.locator('#ot-whatsapp').getAttribute('href'));
  check('Único WhatsApp real aponta à OT e contexto B2B', whatsapp.hostname === 'wa.me' && whatsapp.pathname === '/5511912459144' && whatsapp.searchParams.get('text').includes('OT SALES PRO') && await page.locator('a[href*="wa.me"]').count() === 1);
  await page.locator('#ot-whatsapp').evaluate(element => element.addEventListener('click', event => event.preventDefault()));
  await page.locator('#ot-whatsapp').click();
  const events = await page.evaluate(() => window.testEvents);
  for (const event of ['click_whatsapp', 'select_interest', 'share_profile', 'save_contact', 'click_vehicle', 'click_ot_sales_pro']) check(`Evento interno: ${event}`, events.some(item => item.name === event));
  check('Sem requisições de terceiros ou telemetria', report.requests.every(request => request.url.startsWith(url) || request.url.startsWith('blob:')));
  check('Sem cookies ou armazenamento local', (await context.cookies()).length === 0 && await page.evaluate(() => localStorage.length === 0 && sessionStorage.length === 0));

  for (const width of [320, 360, 390, 412, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    check(`Sem rolagem horizontal em ${width}px`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  const brands = page.locator('#brand-history');
  const pause = page.getByRole('checkbox', { name: 'Pausar movimento das marcas' });
  check('Marcas disponíveis uma vez na árvore acessível', await page.getByRole('list', { name: 'Passagens profissionais' }).count() === 1 &&
    (await brands.locator('li').allTextContents()).join() === profile.trajectory.brands.join() &&
    await page.locator('.brand-history[aria-hidden="true"]').count() === 1);
  check('Aviso de ausência de vínculo atual permanece', (await page.locator('.trajectory-intro .small-note').innerText()).includes('Sem vínculo atual'));
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    check(`Ciclo contínuo das marcas em ${width}px`, await page.locator('.brand-track').evaluate(async track => {
      const animation = track.getAnimations()[0];
      await animation.ready;
      const [first, copy] = track.children;
      const duration = animation.effect.getTiming().duration;
      const previousTime = animation.currentTime;
      animation.currentTime = 0;
      const start = first.firstElementChild.getBoundingClientRect().x;
      animation.currentTime = duration - 1;
      const end = copy.firstElementChild.getBoundingClientRect().x;
      animation.currentTime = previousTime;
      return Math.abs(start - end) < 0.25 && first.offsetWidth === copy.offsetWidth &&
        first.offsetWidth >= track.parentElement.clientWidth;
    }));
  }
  await pause.focus();
  await page.keyboard.press('Space');
  check('Teclado pausa a faixa', await pause.isChecked() && await page.locator('.brand-track').evaluate(async track => {
    const animation = track.getAnimations()[0];
    await animation.ready;
    const time = animation.currentTime;
    await new Promise(resolve => requestAnimationFrame(resolve));
    return animation.playState === 'paused' && animation.currentTime === time;
  }));
  await page.keyboard.press('Space');
  check('Teclado retoma o movimento', !await pause.isChecked() && await page.locator('.brand-track').evaluate(async track => {
    const animation = track.getAnimations()[0];
    await animation.ready;
    const time = animation.currentTime;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return animation.playState === 'running' && animation.currentTime > time;
  }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  check('Preferência por movimento reduzido respeitada', await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior === 'auto'));
  check('Movimento reduzido mostra uma lista estática completa', !await pause.isVisible() && await brands.isVisible() &&
    await page.locator('.brand-track').evaluate(track => getComputedStyle(track).animationName === 'none' &&
      track.scrollWidth <= track.parentElement.clientWidth));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(url); await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'docs/evidence/mobile-390.png', fullPage: true });
  await page.screenshot({ path: 'docs/evidence/mobile-hero-390.png' });
  check('Retrato e nome visíveis na primeira tela mobile', await page.evaluate(() => {
    const portrait = document.querySelector('.hero-portrait').getBoundingClientRect();
    const name = document.querySelector('.hero h1').getBoundingClientRect();
    return name.top >= 0 && portrait.top > name.bottom && portrait.top < innerHeight * .55 && portrait.bottom <= innerHeight;
  }));
  const mobileAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  report.accessibility.push({ state: 'mobile-390', violations: mobileAxe.violations });

  const android = await browser.newContext({ ...devices['Pixel 7'] });
  const androidPage = await android.newPage(); await androidPage.goto(url);
  await androidPage.locator('[value="test-drive"]').check(); await androidPage.locator('#prepare-lead').click();
  check('Fluxo em emulação Android com toque', (await androidPage.locator('#lead-message').inputValue()).includes('Test-drive'));
  await android.close();

  for (const result of ['success', 'cancel', 'failure']) {
    const nativeContext = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
    await nativeContext.addInitScript(mode => {
      window.testShareCalls = []; window.testEvents = []; window.addEventListener('ot:event', event => window.testEvents.push(event.detail));
      Object.defineProperty(navigator, 'share', { configurable: true, value: async data => { window.testShareCalls.push(data); if (mode === 'cancel') throw new DOMException('cancel', 'AbortError'); if (mode === 'failure') throw new Error('unavailable'); } });
    }, result);
    const nativePage = await nativeContext.newPage(); await nativePage.goto(url); await nativePage.locator('#share-profile').click();
    await nativePage.waitForFunction(() => window.testEvents.some(event => ['completed', 'cancelled', 'pending'].includes(event.properties.status)));
    check(`Web Share ${result}: tratado sem erro`, await nativePage.evaluate(mode => {
      if (mode === 'cancel') return window.testEvents.some(event => event.properties.status === 'cancelled');
      return window.testEvents.some(event => event.properties.status === 'completed');
    }, result));
    check(`Web Share ${result}: sem URL não homologada`, await nativePage.evaluate(() => window.testShareCalls.every(call => !call.url)));
    await nativeContext.close();
  }
  const fallbackContext = await browser.newContext();
  await fallbackContext.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: undefined }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('denied'); } } }); });
  const fallback = await fallbackContext.newPage(); await fallback.goto(url); await fallback.locator('#share-profile').click();
  check('Permissão de cópia negada oferece seleção manual', await fallback.locator('#manual-copy').isVisible() && (await fallback.locator('#manual-copy-text').inputValue()).includes(profile.name));
  check('Seleção manual recebe foco e seleciona o conteúdo', await fallback.locator('#manual-copy-text').evaluate(element => element === document.activeElement && element.selectionEnd === element.value.length));
  await fallback.locator('#close-copy').click(); await fallback.locator('#open-vehicle').click(); await fallback.locator('#share-vehicle').click();
  check('Cópia manual também acessível dentro do modal', await fallback.locator('#vehicle-dialog #manual-copy').isVisible() && await fallback.locator('#manual-copy-text').evaluate(element => element === document.activeElement));
  await fallbackContext.close();

  const nojs = await browser.newContext({ javaScriptEnabled: false }); const staticPage = await nojs.newPage(); await staticPage.goto(url);
  check('Conteúdo e canal B2B acessíveis sem JavaScript', await staticPage.locator('h1').innerText().then(text => text.includes(profile.name)) && await staticPage.locator('#ot-whatsapp').isVisible());
  await nojs.close();
  check('URL rejeita protocolos inseguros', approvedUrl('javascript:alert(1)') === null && approvedUrl('http://example.com') === null);
  check('vCard preserva acentos e limite de linha', vcard(profile).split('\r\n').every(line => Buffer.byteLength(line) <= 75));
  check('Fotografia original preservada', (await readFile('assets/images/alexandre-olegario.png')).length === 2086483);
  check('Nenhum erro JavaScript ou console no fluxo principal', report.errors.length === 0);
  const violations = report.accessibility.flatMap(result => result.violations.map(item => ({ state: result.state, id: item.id, impact: item.impact, nodes: item.nodes.map(node => node.target) })));
  await writeFile('docs/evidence/accessibility.json', JSON.stringify(report.accessibility, null, 2));
  console.log(JSON.stringify({ checks: report.checks.length, errors: report.errors, violations }, null, 2));
  check('Zero violações automatizadas WCAG A/AA nos estados testados', violations.length === 0);
} finally {
  await writeFile('docs/evidence/acceptance.json', JSON.stringify(report, null, 2));
  await browser.close(); server.close();
}
