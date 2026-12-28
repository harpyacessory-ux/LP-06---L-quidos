# LP 06 PROFILTRO: Processos, Líquidos

Landing page do grupo **03 | Líquidos** da campanha de Google Ads "03 Processos" (Brasil, exceto RJ). Vende filtros Parker para líquidos de processo. Segue a estrutura de 12 blocos da LP Valorenz (`PROMPT-NOVA-LP-ESTRUTURA.md`), com o conteúdo do briefing "LP06-Profiltro-Liquidos" de 22/12/2026. Em 28/12/2026, o topo e a cotação passaram a seguir a LP 01 da PROFILTRO (github.com/harpyacessory-ux/LP-01-da-Profiltro), a pedido do usuário.

## Desenvolvimento

Requer Node.js 22.12 ou superior.

```sh
npm ci
npm run dev
npm run build
npm run preview
PLAYWRIGHT_CHANNEL=chrome npm run test:e2e
```

## Como as 12 seções do template foram adaptadas

| Template | Nesta LP | Conteúdo do briefing |
|---|---|---|
| Header | Header | logo PROFILTRO, âncoras #solucoes, #integridade, #aplicacoes, CTA → #cotacao |
| Hero | Topo no padrão da LP 01 | eyebrow, H1 com a palavra-chave, subtítulo, 2 CTAs, aviso de público e foto em curva com os produtos; faixa com 3 provas |
| (novo) | O que você precisa resolver? (#necessidades) | 5 cartões que abrem a cotação com o produto já escrito: PEPLYN PLUS, PREPOR GP, BEVPOR PH, PORECHECK IV e reposição |
| Desafios | O ponto de partida | 5 preocupações do comitê de compra (Produção, Qualidade, Engenharia, Manutenção, Compras) |
| Abordagem (escura) | Nossa abordagem | os 5 DIFERENCIAIS |
| Soluções | Linhas de produto (#solucoes) | 4 produtos na ordem do processo + TABELA TÉCNICA |
| Como trabalhamos | Etapas do atendimento | 4 etapas (sem prazos) + DADOS QUE O CLIENTE PODE ENVIAR |
| Fundador(a) | Teste de integridade (#integridade) | bloco do PORECHECK IV |
| Internacional | Aplicações (#aplicacoes) | 4 aplicações + 6 segmentos |
| Recomendações | Frase de autoridade | "Partículas e microrganismos podem afetar…" + link ao site |
| FAQ | Perguntas frequentes | 4 do briefing + 2 tiradas dos próprios dados (esterilização a vapor, tabela; uso residencial/automotivo, aviso de público) |
| Contato | Cotação no padrão da LP 01 (#cotacao) | painel azul com o texto e 3 itens de confiança; cartão branco com o espaço do formulário. O endereço virou link do mapa no rodapé |
| Rodapé + cookies | Rodapé + cookies | política de privacidade do site da Profiltro |

## Regras do briefing aplicadas

- Nenhum dos claims proibidos aparece na página. O teste E2E verifica isso. O aviso de público sugerido usava "exclusivo" e foi reescrito como "Atendimento voltado a indústrias".
- As normas (FDA/CFR 21 177, EC 1935/2004, USP Classe VI, ISO 10993, 21 CFR Parte 11) aparecem só como dado técnico, nunca como selo.
- Não há telefone, WhatsApp, preço, prazo fixo, depoimentos nem clientes.
- **Formulário:** o padrão prevê um shortcode. O `<form>` em `#cotacao` (`data-shortcode-slot="formulario-cotacao"`) é um marcador visual: ele valida os campos, mas não envia nem salva nada, e avisa isso ao visitante. Na publicação, troque esse `<form>` pelo shortcode.
- **Chat:** o shortcode do chat (~310×460) ainda não foi integrado. Há um comentário abaixo dos cartões "O que você precisa resolver?" marcando o lugar, como na LP 01.
- **Formulário no WordPress:** o shortcode entra dentro do cartão branco. Se o plugin trouxer fundo ou borda próprios, desligue no plugin, para não ficar um cartão dentro do outro.

## Imagens

Originais em `src-assets/`. Os derivados em `public/` são só redimensionados e comprimidos (`node tools/prepare-images.mjs <node_modules com @napi-rs/canvas>`).

- **Foto do topo**, em duas camadas geradas por `node tools/hero-images.mjs <node_modules com @napi-rs/canvas>`:
  - `hero-ambiente`: **ilustrativa.** É o ambiente da LP 01 (`src/assets/heroBg.jpg` daquele repositório), com o azul das tubulações puxado para o índigo da marca. Não mostra uma instalação da PROFILTRO.
  - `hero-produtos`: **montagem** com as fotos do pacote do cliente (PREPOR GP e PORECHECK IV recortados do fundo, BEVPOR PH e PEPLYN PLUS já vinham sem fundo), com sombra e reflexo. Os produtos ficam numa camada separada para a curva nunca cortá-los.
  - Troque pelas fotos reais quando o cliente enviar. Para nitidez em telas de alta densidade, os produtos precisariam de originais com o dobro da resolução atual (cerca de 1000 px de altura).
- `logo-profiltro.png`: o original, sem alteração. O arquivo é de baixa resolução, então peça o vetor ao cliente.
- `parker.png`: uso autorizado, segundo o usuário.
- PEPLYN PLUS: foto genérica de grupo da Parker, com a legenda "Imagem ilustrativa".
- BEVPOR PH: imagem da família BEVPOR.
- `aplicacao-agua-bebidas-v2`: versão enviada pelo usuário em 28/12, recortada sem o fundo do site que vinha nas bordas (513×405, sem ampliação). Continua sendo foto de banco provisória, e a licença ainda precisa ser confirmada.
- A paleta vem do azul do logo (`#5466b0`), com `--brand: #3f51a3` para manter o contraste AA. Os tons do template foram remapeados com `tools/recolor.mjs`.

## Pendências (marcadas com `<!-- TODO -->` no HTML)

1. Como dizer a área atendida (hoje: "Atendimento a indústrias de todo o país").
2. Texto padrão de CTA da B2 (hoje: "Solicitar cotação técnica").
3. Foto específica do PEPLYN PLUS.
4. Comprimentos, códigos de conexão e a linha mais vendida.
5. Licença da foto de água e bebidas, e fotos reais de aplicação.
6. Domínio e URL final (/processo-liquidos), CEP, documento de autorização da logo Parker.
7. Foto real para o topo (hoje é montagem sobre ambiente ilustrativo) e shortcodes de chat e de formulário.

## Mensuração

Sem `VITE_GA_MEASUREMENT_ID`, nenhum script de análise é carregado. Com o ID, o GA4 só carrega depois do consentimento. Eventos: `contact_cta_click`, `site_click`, `address_click`, `quote_form_submit_attempt`. O evento DOM `profiltro:conversion` permite conectar o shortcode. Dados do formulário nunca vão para o Analytics.

## Publicação

O deploy é feito na Vercel (`vercel.json`). O domínio canônico vem de `SITE_URL` ou de `VERCEL_PROJECT_PRODUCTION_URL`.
