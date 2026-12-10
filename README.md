# OT SALES PRO · V0.2 (candidata)

**Seu nome. Sua marca. Sua performance.**

Signature Automotive — perfil demonstrativo de Alexandre Olegario, desenvolvido pela OLEGARIO TECH. Landing page estática, sem framework, backend ou rastreadores. Implementação preparada para revisão em branch separada; publicação depende de autorização da direção OT.

## Executar

Para apenas visualizar, execute `python3 -m http.server 4173` na raiz e abra `http://localhost:4173`. Não abra o HTML por `file://`: módulos JavaScript precisam de HTTP. A página em produção precisa apenas dos arquivos estáticos, sem instalar Node.

Para desenvolvimento e validação, use Node 22.19+ (medido com Node 24) e execute:

```sh
npm ci
npm run build
npm test
npm run measure
```

Os testes iniciam e encerram seu próprio servidor local. Use `npx playwright install chromium` em um ambiente de desenvolvimento comum. Há alternativa de Chromium empacotado para Linux e suporte a `CHROME_PATH`; dependências de testes nunca são enviadas ao visitante.

## Arquitetura

```text
index.html                    HTML semântico, fallback e metadados
assets/css/styles.css         Tokens, composição e responsividade
assets/js/profile.js          Configuração central do profissional, módulos e OT
assets/js/app.js              Interações, renderização e estados
assets/js/events.js           Contrato de eventos internos, sem transmissão
assets/js/utils.js            Cópia, URL autorizada, download e vCard
assets/images/                Original, WebP responsivos e ilustração autoral
assets/fonts/                 Fontes locais e licenças OFL
scripts/sync-profile.mjs      Sincroniza fallback estático e metadados
scripts/optimize_portrait.py  Gera WebP sem modificar o original
scripts/prepare-qr.mjs        Geração futura de QR para URL homologada
scripts/measure.mjs           Medição local Lighthouse Mobile
tests/                       Aceitação funcional, emulação e acessibilidade
docs/ASSETS.md                Origem e condições de uso dos ativos
docs/DESIGN.md                Decisões e critérios visuais
docs/VALIDATION.md            Resultados medidos e limites
docs/evidence/                Capturas e relatórios de execução
```

## O que funciona

- Identidade profissional e trajetória por Fiat, Honda, Renault, Peugeot e Citroën, sem afirmar vínculo atual ou usar logotipos.
- Seis interesses no Smart Lead, seleção acessível, mensagem contextualizada, cópia e nova escolha. Nenhum lead é enviado.
- Smart Card com download vCard 3.0, compartilhamento nativo quando disponível, cópia alternativa e seleção manual se a permissão for negada.
- Vitrine conceitual e Smart Share com modal, compartilhamento de texto e download de SVG personalizado com nome e aviso de demonstração.
- Canal B2B real para o WhatsApp institucional da OT, independente da experiência automotiva.
- Informações de demonstração e privacidade, diálogos acessíveis, teclado, Escape, movimento reduzido e conteúdo essencial sem JavaScript.
- Eventos `ot:event`: click_whatsapp, select_interest, share_profile, save_contact, click_vehicle e click_ot_sales_pro. Sem transmissão, histórico persistente ou identificador pessoal.

## Replicar para outro consultor

1. Faça uma nova branch dentro do projeto autorizado. Obtenha autorização para nome, biografia, fotografia e contatos. Não reaproveite o retrato de Alexandre.
2. Edite `assets/js/profile.js`: identidade, fotografia, cores, trajetória, contatos, redes autorizadas e módulos. O objeto `company` reserva a configuração para uma empresa autorizada; a V0.1 não renderiza marcas de empresas.
3. Gere três WebP nas larguras 480, 800 e 1254. O script de otimização exige Pillow e pode ser adaptado ao novo arquivo. Preserve o original. Ajuste `photograph.base`, `sizes`, `alt` e, se necessário, as dimensões do elemento de imagem.
4. Execute `npm run build` para sincronizar nome, biografia, trajetória, foto, navegação e metadados no HTML estático. Revise os textos de demonstração. O atendimento automotivo real **não é habilitado por alterar `demo` ou informar um telefone**; exige uma evolução autorizada de roteamento e privacidade.
5. Redes sociais aceitam somente HTTPS. `contact.phone` e `contact.email` alimentam o vCard se autorizados; nenhum contato pessoal está configurado nesta entrega. Revise os avisos do cartão ao configurar contatos reais.
6. Mantenha `publicUrl: null` até homologar a URL pública. Depois de autorização e publicação, defina o HTTPS aprovado e execute `npm run qr`. Teste a leitura do SVG gerado, o endereço, o compartilhamento e os metadados de preview antes de distribuir. O QR não é gerado nem exibido nesta V0.1.
7. Execute a validação e revise no Android físico. Para outros segmentos, reutilize configuração, cartão, eventos e layout; adapte interesses, trajetória, vitrine e textos antes de oferecer o produto. Não há pacote imobiliário, consórcio ou seguros pronto nesta versão.

## Privacidade e governança

Nenhum GA4, Meta Pixel, cookies de marketing, localStorage, sessionStorage, banco, autenticação ou CRM. O perfil não pede nome do visitante, CPF, renda ou documentos. Seleções permanecem somente na memória da página. O clipboard e os downloads dependem de clique. O envio no WhatsApp depende do usuário na plataforma externa.

`publicUrl` ausente bloqueia explicitamente copiar endereço; compartilhar usa somente texto. Não há domínio inventado, canonical, og:url ou QR provisório. `noindex, nofollow` é intencional nesta demonstração. A CSP usa apenas ativos locais; em hospedagem definitiva, complemente a política com cabeçalhos HTTP quando disponíveis.

**Sem merge, GitHub Pages, domínio ou deploy nesta entrega.**


## V0.2 — candidata à homologação

Ver docs/DESIGN.md e docs/VALIDATION-V02.md. Não confundir relatórios históricos da V0.1 com resultados da V0.2. Não publicar nem distribuir a arte do veículo até confirmar os direitos de uso da fotografia.
