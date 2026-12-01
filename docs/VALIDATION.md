# V0.1 — Validação e recibo técnico

**Parecer: GO técnico para publicação demonstrativa, condicionado à revisão e autorização posterior da direção OT.** Nenhum merge, deploy, domínio ou ativação de GitHub Pages integra esta entrega. Homologação física e GO comercial permanecem pendentes.

## Medição local efetiva

Medição em 30/11/2026 às 23:58:27 (São Paulo), Lighthouse 13.6.0, Chromium 158.0.8127.0. Perfil mobile 412 × 823, DPR 1,75, rede e CPU simuladas pelos padrões do Lighthouse (RTT 150 ms, throughput 1.638,4 Kbps e CPU 4×). Servidor estático local; não equivale a medição de campo nem da futura hospedagem pública.

| Indicador | Resultado |
| --- | --- |
| Desempenho Mobile | 99/100 |
| Acessibilidade | 100/100 |
| Boas práticas | 100/100 |
| FCP | 0.92 s |
| LCP | 2.12 s |
| TBT | 0 ms |
| CLS | 0 |

Relatórios completos: [HTML Lighthouse](evidence/lighthouse-mobile.html), [JSON Lighthouse](evidence/lighthouse-mobile.json) e [resumo](evidence/lighthouse-summary.json).

## Testes efetivamente executados

**52 verificações de aceitação aprovadas**, zero erros JavaScript/console no fluxo principal e zero violações automatizadas WCAG A/AA nas quatro amostras: desktop, mobile 390 px, modal Smart Share e modal de privacidade. O total conta verificações objetivas de aceitação; não representa auditoria manual completa de acessibilidade.

- Seis interesses: selecionar, preparar mensagem correspondente, voltar e copiar. Nenhuma requisição de envio, cadastro ou coleta pessoal.
- vCard baixado e inspecionado: nome, especialidade e aviso de demonstração; sem telefone, e-mail ou endereço inventados. Linhas dobradas em UTF-8 para vCard 3.0.
- Smart Share: modal, Escape, devolução de foco, SVG baixado com nome do perfil e aviso demonstrativo.
- Compartilhamento nativo: sucesso, cancelamento e falha exercitados com implementações de teste da API. Cópia real do texto exercitada no clipboard do Chromium; permissão negada exercitada com seleção manual e foco, inclusive dentro do modal. Não foi aberto nem homologado o seletor nativo real de Android/iOS.
- Destino B2B confirmado: WhatsApp institucional +55 11 91245-9144 e mensagem sobre OT SALES PRO. O clique foi testado com navegação externa impedida; não houve conversa ou mensagem enviada.
- Seis contratos de eventos internos verificados. Nenhum request de terceiros, cookie, localStorage ou sessionStorage observado no fluxo principal.
- Nenhuma rolagem horizontal em 320, 360, 390, 412, 768, 1024 e 1440 px. Movimento reduzido confirmado e conteúdo essencial acessível sem JavaScript.
- Emulação Android Pixel 7 com toque: seleção de Test-drive e preparação de mensagem aprovadas. Não é teste em aparelho físico.
- Fotografia original: 2.086.483 bytes e blob Git **08343188d5bf602119acfcdff24d6763fe5b2798**, idêntico à main de origem. WebP gerados por redimensionamento e compressão, sem IA.
- Replicação adicional em cópia temporária: nome, iniciais, metadados e módulo de trajetória desativado sincronizados pelo build. Comando de QR recusou gerar arquivo sem publicUrl; nenhum QR provisório foi criado.

Evidências: [aceitação](evidence/acceptance.json) e [acessibilidade](evidence/accessibility.json).

## Capturas e revisão visual

- [Desktop completo, 1440 px](evidence/desktop-1440.png)
- [Hero desktop, 1440 × 1000](evidence/desktop-hero-1440.png)
- [Mobile completo, 390 px](evidence/mobile-390.png)
- [Hero mobile, 390 × 844](evidence/mobile-hero-390.png)

Capturas reais do navegador, não mockups. O Edge conectado e o navegador de nuvem não conseguiram acessar o servidor isolado (conexão recusada); a verificação usou Playwright com Chromium local. O executável padrão do sistema estava ausente e o CDN do Playwright indisponível; usou-se a distribuição Chromium empacotada via npm, registrada na configuração de testes. Nenhum contorno de autenticação ou publicação externa foi necessário.

| Ponto de revisão | Evidência e decisão |
| --- | --- |
| Identidade e hierarquia | Retrato original em cor, nome em destaque e dois caminhos de navegação no hero. Nenhuma métrica comercial inventada. |
| Paleta | Obsidiana e grafite alternadas com faixas marfim; champagne em fundo escuro e variante marrom em fundo claro. |
| Tipografia | Cormorant Garamond nos títulos e Manrope nos controles; ambas locais e licenciadas. |
| Composição | Áreas abertas, histórico por marcas e formulário funcional; sem repetição de grade de cards decorativos. |
| Fotografia | Recorte responsivo sem distorção ou filtro facial; original preservado e três tamanhos WebP. |
| Mobile | Hierarquia em coluna, foto ampla, controles com áreas de toque e todas as seções acessíveis por rolagem. |
| Clareza comercial | Interesse automotivo termina em prévia local; WhatsApp real restrito à seção B2B da OT. |
| Ajustes da revisão | Nome acessível do monograma passou a incluir AO; cópia manual passou a selecionar texto após tornar o painel visível, inclusive dentro do modal. |

A composição foi conferida diretamente contra a direção artística e o conteúdo do briefing. Não foram gerados conceitos alternativos, imagens de IA ou uma especificação visual externa. As capturas finais foram inspecionadas visualmente.

## Limitações e próxima homologação

1. Sem publicação autorizada: URL permanente, canonical, og:url, imagem social absoluta e QR definitivo continuam pendentes. O botão de copiar endereço explica a pendência; compartilhar usa texto. Após publicação autorizada, configure e teste os metadados com a URL efetiva antes de distribuir.
2. Sem teste em Android físico, iPhone, Safari ou Microsoft Edge da máquina do usuário. Validar seletor nativo, importação do vCard e download do SVG no aparelho real antes de GO comercial.
3. Os resultados Lighthouse são de laboratório. Cache, compressão, cabeçalhos e HTTPS da hospedagem ainda não foram homologados. Permanecem recomendações de otimização de cache, compressão e imagem no relatório, sem impedimento local à meta >90.
4. A vitrine contém uma ilustração autoral de veículo conceitual. Não há catálogo, estoque, anúncio, preço, financiamento, agendamento ou oferta real. A arte é exportada em SVG; exportação PNG/JPEG e compartilhamento de imagem nativo não fazem parte desta versão.
5. Não há encaminhamento automotivo real, CRM, backend, painel ou produto SaaS. O campo company é reservado, sem renderização de marcas. Outros segmentos exigem adaptação de conteúdo e módulos; a base replicável está preparada.
6. Testes automatizados e revisão visual não substituem ensaio manual com leitores de tela nem garantem compatibilidade universal.

## Estado de governança

Repositório exclusivo: olegariotech-site/ot-sales-pro. Branch de trabalho: feat/v01-signature-automotive. Base da main preservada: **60db3e381c25dc939fc03fab428f56a2c996d146**. A fotografia original não aparece como alteração no diff. A referência exata de commit e a PR de revisão são entregues no recibo do GitHub.

**GO de implementação local e revisão. GO técnico condicionado para demonstração pública. Publicação e GO comercial não autorizados nesta entrega.**
