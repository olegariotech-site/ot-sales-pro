# Validação V0.2 — pendente

Base: 5c7f32ccd3195a775acd92f90a471271ab6f1a99. A revisão inclui layout responsivo, CTA B2B, marca pessoal e foto Fiat no Smart Share. Testes existentes preservados e novos asserts acrescentados.

Executar npm ci, npm run build, npm test, npm run measure. Revisar capturas desktop/mobile, contraste e acessibilidade, 320–1440 px sem overflow, download SVG autocontido aberto fora do site, favicon, fluxo de seis interesses, vCard, cópia, foco e saída exclusiva B2B. Comparar desempenho com evidências históricas V0.1; alvo Lighthouse mobile >= 95, LCP <= 2,5 s, CLS <= 0,1 (metas de laboratório, não resultados medidos).

Não houve execução de navegador nesta preparação: o ambiente de execução local não resolve GitHub e o repositório base não tem workflow de CI. A aprovação visual e funcional e a confirmação dos direitos da foto são condições de publicação. Nenhum resultado V0.1 é reaproveitado como evidência V0.2.

## Homologação automatizada

Workflow de revisão em `.github/workflows/validation.yml`: build determinístico, sintaxe, aceitação/WCAG, Lighthouse mobile e gate de métricas. Um único job Chromium; não publica nem altera a main. Artefatos limpos de resultados anteriores e vinculados ao HEAD validado. A aprovação exige resultado real do workflow, revisão das capturas e confirmação dos direitos da foto.

## Revisão visual e autorização — 10/12/2026

HEAD anterior 5eed742ed1b155a3976c14e13a47d49cd227d867, workflow 48469197675, artefato 16364548702: 58 asserts registrados, zero erros/violações automatizadas, Lighthouse mobile 100/100/100, LCP 903 ms, CLS 0. Capturas desktop e mobile inspecionadas. Desktop aprovado quanto à composição. No mobile de 390×844, o retrato aparecia apenas após os CTAs, contrariando a prioridade comercial da imagem pessoal. Ajuste CSS pontual para colocar retrato imediatamente após o nome na primeira tela; novo assert de geometria. A direção confirmou autorização de uso comercial da foto Fiat. O novo HEAD exige nova validação; resultados anteriores são históricos.
