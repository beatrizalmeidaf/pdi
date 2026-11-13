// Apresentação final da disciplina (PDI) — revisão sistemática + aplicação + artigo.
// Modelo visual: slide/referencia/slide_mestre_INF.pptx (fundo do Instituto de Informática - UFG, 4:3).
// Todos os gráficos entram como imagem (slide/figuras/g_*.png) para aparecerem em qualquer visualizador.
// Gerar (da raiz do repositório):
//   PYTHONPATH=src .venv/bin/python slide/gerar_figuras_slide.py   # amostras e dados
//   .venv/bin/python slide/gerar_graficos_slide.py                 # gráficos em PNG
//   NODE_PATH=<node_modules com pptxgenjs> node slide/gerar_slides.js
// Saídas: slide/apresentacao.pptx e slide/roteiro_apresentacao.md
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");

const ROOT = path.resolve(__dirname, "..");
const FIG = (f) => path.join(ROOT, "slide", "figuras", f);
const ART = (f) => path.join(ROOT, "artigo", "figuras", f);
const OUT = path.join(ROOT, "slide", "apresentacao.pptx");
const ROTEIRO = path.join(ROOT, "slide", "roteiro_apresentacao.md");
const DADOS = JSON.parse(fs.readFileSync(path.join(ROOT, "slide", "dados.json"), "utf8"));
const APPLY_THEME = process.env.APPLY_THEME;

// Quem apresenta cada parte (troque os nomes aqui se a divisão mudar).
const P1 = "Beatriz", P2 = "Júlio", P3 = "Kamilla";

// ---------------------------------------------------------------- tema
const THEME = {
  name: "INF-UFG PDI",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1E1E1E", lt1: "FFFFFF", dk2: "0A3D6B", lt2: "EAF1F8",
    accent1: "005CA1", accent2: "E0661F", accent3: "16A06F",
    accent4: "6B7787", accent5: "F2B132", accent6: "7D4CC9",
    hlink: "005CA1", folHlink: "7D4CC9",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_4x3"; // 10 x 7.5 in, como o modelo
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Quando melhorar piora";
pres.author = "Beatriz Almeida Felicio; Júlio Cesar Alves Pereira; Kamilla Jordana R. de Moura";
pres.company = "Instituto de Informática - UFG";
const C = pres.SchemeColor;
const X0 = 0.5, W = 9.0;

// ---------------------------------------------------------------- layouts
pres.defineSlideMaster({
  title: "CAPA",
  background: { path: FIG("fundo_inf.jpg") },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.0, w: 8.8, h: 1.1,
      fontSize: 44, bold: true, color: C.text2, align: "center", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 2.1, w: 8.4, h: 0.9,
      fontSize: 20, color: C.accent1, align: "center", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTEUDO",
  background: { path: FIG("fundo_inf.jpg") },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: X0, y: 0.7, w: W, h: 0.65,
      fontSize: 28, bold: true, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 9.1, y: 7.08, w: 0.5, h: 0.3, fontSize: 11, color: "FFFFFF", align: "right" },
});
pres.defineSlideMaster({
  title: "SECAO",
  background: { path: FIG("fundo_inf.jpg") },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.55, w: 8.4, h: 1.0,
      fontSize: 36, bold: true, color: C.accent1, align: "center", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 1.0, y: 3.6, w: 8.0, h: 1.0,
      fontSize: 20, color: C.text2, align: "center", valign: "top", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 9.1, y: 7.08, w: 0.5, h: 0.3, fontSize: 11, color: "FFFFFF", align: "right" },
});

// ---------------------------------------------------------------- utilitários
let secao = null;
const roteiro = []; // {n, titulo, quem, tempo, fala}
// Complementos de fala (explicações extras para o ritmo de ~30 minutos), por título do slide.
const EXTRA = {
  "Três entregas, uma pergunta":
    "Ao longo da apresentação, vamos parar em alguns slides chamados 'Desmistificando' para explicar com calma os " +
    "conceitos mais técnicos, como frequência, limiar e fase. A ideia é que todo mundo consiga acompanhar, mesmo " +
    "sem ter trabalhado com redes neurais.",
  "A pergunta":
    "Pensem em casos reais: um aplicativo que reconhece plantas e aplica filtros na foto, uma câmera de segurança que " +
    "comprime o vídeo, um sistema médico que realça o contraste do exame antes de classificar. Em todos, alguém decidiu " +
    "'melhorar' a imagem antes da rede, e raramente alguém mediu se isso ajudou.",
  "Um exemplo vale mais que mil números":
    "Olhem a segunda foto de cima, com sigma 0,5: dá para ver diferença? Quase nada. Mesmo assim, ela já custa meio ponto. " +
    "É essa distância entre o que o nosso olho percebe e o que a rede percebe que vamos explorar.",
  "Como buscamos":
    "As bases ACM, ScienceDirect, Scopus e SpringerLink não trouxeram nada novo que já não estivesse no arXiv ou no IEEE, " +
    "o que faz sentido: essa área publica muito em pré-prints e em conferências como CVPR e NeurIPS. A planilha de extração " +
    "e o protocolo completo estão no repositório.",
  "Quatro perguntas de pesquisa":
    "A terceira pergunta foi a menos coberta: só 13 dos 20 estudos com extração formal tocavam nela. Isso já era um sinal " +
    "da lacuna que acabou virando o centro do nosso artigo.",
  "Desmistificando: frequência":
    "Um jeito prático de pensar: se você aperta os olhos olhando uma foto, ela fica borrada, mas você ainda reconhece o " +
    "cachorro. Isso são as frequências baixas. Os pelos, o brilho do olho, a textura do tapete, isso são as altas.",
  "O que a literatura responde":
    "Em resumo, a literatura dizia que o problema existe e dava explicações razoáveis, mas não tinha uma régua para medir. " +
    "Ninguém conseguia dizer, antes de testar, quanto uma técnica nova ia atrapalhar.",
  "Quatro lacunas viraram nossas hipóteses":
    "No total, formulamos sete hipóteses a partir dessas lacunas. Kamilla vai mostrar no final quais foram confirmadas.",
  "Como a aplicação funciona":
    "Um detalhe importante do desenho: as mesmas imagens passam por todas as técnicas e por todas as redes. Assim, " +
    "qualquer diferença vem da técnica, e não de termos sorteado imagens mais fáceis para uma delas. Na estatística, " +
    "isso se chama desenho pareado.",
  "O que testamos":
    "Usar três bases foi importante porque o comportamento muda muito com o tamanho da imagem. Muitas conclusões que " +
    "valiam no CIFAR, com 32 pixels, não valiam no ImageNet, com 224.",
  "Técnicas implementadas do zero, e conferidas":
    "O JPEG foi o que mais diferiu, quase 2 níveis de cinza, porque a biblioteca libjpeg usa uma DCT com números inteiros " +
    "e a nossa usa ponto flutuante. Mesmo assim, o PSNR passa de 37 decibéis, uma diferença invisível.",
  "Desmistificando: dose e limiar":
    "A vantagem desse vocabulário é poder comparar técnicas diferentes. Em vez de dizer 'o gaussiano piora', a gente diz " +
    "'o gaussiano começa a piorar em meio pixel', e isso vale para qualquer rede.",
  "Toda técnica tem um limiar, e ele chega cedo":
    "Reparem no gaussiano, o primeiro gráfico: nas imagens pequenas, a curva azul despenca para menos 80 pontos. Nas " +
    "grandes, cai devagar. Mas o ponto em que começa a cair é praticamente o mesmo, em torno de meio pixel.",
  "Aguçar parecia ajudar, mas era ilusão":
    "Para confirmar, pegamos as imagens dessas mesmas 10 classes dentro do ImageNet completo e aplicamos a mesma dose. " +
    "Nenhuma rede teve ganho estatisticamente significativo.",
  "Qual frequência a rede usa?":
    "Esse filtro ideal é um experimento de laboratório: ninguém usaria na prática, mas ele isola uma faixa de cada vez e " +
    "mostra onde está a informação que a rede usa.",
  "Re-treinar a rede resolve?":
    "Isso tem uma consequência prática: se o seu sistema precisa desfocar ou aguçar as imagens, vale re-treinar a rede " +
    "com elas. Se precisa comprimir muito, re-treinar ajuda pouco, porque a informação já foi embora.",
  "A tese do artigo":
    "Ou seja: em vez de dizer 'apliquei um gaussiano com sigma 1', a gente passa a dizer 'essa técnica mexeu tanto na " +
    "estrutura da imagem', e é isso que permite comparar e prever.",
  "Desmistificando: amplitude e fase":
    "Esse experimento é de 1981, de Oppenheim e Lim, e é um clássico de processamento de sinais. O que fizemos foi " +
    "mostrar que ele também explica quando uma rede neural muda de ideia.",
  "Nossa fórmula: o Índice de Risco Espectral":
    "Por que essa forma, 1 menos exponencial? Porque ela transforma uma soma que pode crescer sem limite numa " +
    "probabilidade entre zero e um. É a mesma ideia usada em modelos de risco em estatística.",
  "Funciona? Melhor que as métricas conhecidas":
    "O LPIPS, que é uma métrica de percepção feita com outra rede neural, é o concorrente mais forte, e nas imagens " +
    "pequenas ele até ganha por pouco. Nas grandes, o IRE fica bem à frente.",
  "De onde vem o dano: o caso do JPEG":
    "Ou seja, aqui a fórmula não só previu o dano, como apontou a causa e a solução, e conferimos que a solução " +
    "funciona.",
  "Dose segura sem rodar a rede":
    "Por que não rodar a rede, se é barato? Porque às vezes a rede ainda não existe, ou é de outra empresa, ou a " +
    "técnica vai ser usada em vários modelos. A fórmula responde antes.",
};
function novo(master, titulo, quem, tempo, fala) {
  if (EXTRA[titulo]) fala = fala + " " + EXTRA[titulo];
  const s = pres.addSlide({ masterName: master, sectionTitle: secao });
  if (titulo && master === "CONTEUDO") s.addText(titulo, { placeholder: "title" });
  s.addNotes(`[${quem} · ${tempo}] ${fala}`);
  roteiro.push({ n: roteiro.length + 1, titulo, quem, tempo, fala });
  return s;
}
function sec(t) { secao = t; pres.addSection({ title: t }); }
function txt(s, text, o) {
  s.addText(text, Object.assign({ isTextBox: true, fontSize: 16, color: C.text1, margin: 0, valign: "top" }, o));
}
function card(s, x, y, w, h, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12,
    fill: { color: o.fill || C.background2 }, line: { color: o.fill || C.background2, width: 1 } });
}
function circulo(s, x, y, d, cor, rotulo, fs = 16) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: cor }, line: { color: cor } });
  s.addText(rotulo, { isTextBox: true, x, y, w: d, h: d, fontSize: fs, bold: true, color: C.background1,
    align: "center", valign: "middle", margin: 0 });
}
function seta(s, x, y, w = 0.26, h = 0.3) {
  s.addShape(pres.shapes.RIGHT_ARROW, { x, y, w, h, fill: { color: C.accent4 }, line: { color: C.accent4 } });
}
function pngSize(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  // JPEG: procura marcador SOF
  let i = 2;
  while (i < b.length) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  throw new Error("tamanho desconhecido: " + file);
}
// imagem inteira dentro da caixa, centralizada, sem distorcer
function img(s, file, x, y, w, h, alt, alinhar = "centro") {
  const [pw, ph] = pngSize(file);
  const r = Math.min(w / pw, h / ph);
  const iw = pw * r, ih = ph * r;
  const ix = alinhar === "esquerda" ? x : x + (w - iw) / 2;
  s.addImage({ path: file, x: ix, y: y + (h - ih) / 2, w: iw, h: ih, altText: alt });
}
// tabela feita de formas (aparece igual em qualquer visualizador)
function grade(s, x, y, larguras, alturaLinha, linhas, o = {}) {
  let yy = y;
  linhas.forEach((lin, i) => {
    let xx = x;
    const cab = i === 0;
    const h = Array.isArray(alturaLinha) ? alturaLinha[i] : alturaLinha;
    lin.forEach((cel, j) => {
      const c = typeof cel === "string" ? { t: cel } : cel;
      s.addShape(pres.shapes.RECTANGLE, { x: xx, y: yy, w: larguras[j], h,
        fill: { color: c.fill || (cab ? C.accent1 : (i % 2 ? C.background1 : C.background2)) },
        line: { color: "FFFFFF", width: 1 } });
      txt(s, c.t, { x: xx + 0.08, y: yy, w: larguras[j] - 0.16, h, fontSize: c.fs || o.fs || 13,
        bold: cab || c.b, color: cab ? C.background1 : (c.cor || C.text1), valign: "middle",
        align: c.al || (o.alinhar ? o.alinhar[j] : (j === 0 ? "left" : "center")) });
      xx += larguras[j];
    });
    yy += h;
  });
}
function fmt(v) { return (v > 0 ? "+" : "") + v.toFixed(1).replace(".", ",") + " p.p."; }

// ======================================================================================
// PARTE 0 — ABERTURA (P1)
// ======================================================================================
sec("Abertura");
{
  const s = novo("CAPA", "Capa", P1, "0:30",
    "Boa tarde, pessoal. Meu nome é Beatriz, e comigo estão Júlio e Kamilla. O nosso trabalho responde a uma " +
    "pergunta que parece simples: quando a gente 'melhora' uma imagem antes de entregar para uma rede neural, " +
    "a rede acerta mais? Vamos mostrar as três entregas da disciplina, a revisão de literatura, a aplicação e o " +
    "artigo, e já adianto: quase nunca melhora.");
  s.addText("Quando melhorar piora", { placeholder: "title" });
  s.addText("Deixar a imagem mais bonita ajuda a rede neural a acertar?", { placeholder: "body" });
  const fotos = [["cao_original.png", "original"], ["cao_unsharp_3.png", "mais nítida"],
    ["cao_gauss_1.png", "suavizada"], ["cao_gauss_3.png", "muito suavizada"]];
  fotos.forEach(([f, r], i) => {
    const x = 0.95 + i * 2.1;
    img(s, FIG(f), x, 3.05, 1.9, 1.9, `Cachorro: ${r}`);
    txt(s, r, { x, y: 5.0, w: 1.9, h: 0.3, fontSize: 13, color: C.accent4, align: "center" });
  });
  txt(s, "Beatriz Almeida Felicio · Júlio Cesar Alves Pereira · Kamilla Jordana R. de Moura",
    { x: 0.5, y: 5.55, w: 9, h: 0.35, fontSize: 15, bold: true, color: C.text2, align: "center" });
  txt(s, "Processamento Digital de Imagens · Instituto de Informática - UFG · 2026",
    { x: 0.5, y: 5.92, w: 9, h: 0.35, fontSize: 13, color: C.accent4, align: "center" });
}
{
  const s = novo("CONTEUDO", "Três entregas, uma pergunta", P1, "0:45",
    "A apresentação segue a ordem em que o trabalho foi feito. Primeiro, a revisão sistemática: o que a " +
    "literatura já sabia e onde estavam as lacunas. Depois, a aplicação: o sistema que construímos para medir " +
    "o efeito de cada técnica, que Júlio apresenta. Por fim, o artigo: a fórmula que propomos para prever o " +
    "dano, que Kamilla apresenta. Cada parte responde a uma pergunta diferente.");
  const e = [["1", "Revisão sistemática", "O que a literatura já sabe?", "29 estudos analisados", P1, C.accent1],
    ["2", "Aplicação", "O que acontece de verdade?", "14 técnicas, 12 redes, 50 mil imagens", P2, C.accent3],
    ["3", "Artigo", "Dá para prever o dano?", "uma fórmula nova: o IRE", P3, C.accent2]];
  e.forEach(([n, t, q, d, quem, cor], i) => {
    const x = 0.5 + i * 3.07;
    card(s, x, 1.6, 2.85, 4.2);
    circulo(s, x + 1.03, 1.8, 0.8, cor, n, 26);
    txt(s, t, { x: x + 0.1, y: 2.75, w: 2.65, h: 0.45, fontSize: 20, bold: true, color: C.text2, align: "center" });
    txt(s, q, { x: x + 0.15, y: 3.3, w: 2.55, h: 0.8, fontSize: 16, italic: true, color: cor, align: "center" });
    txt(s, d, { x: x + 0.15, y: 4.2, w: 2.55, h: 0.8, fontSize: 14, align: "center" });
    txt(s, quem, { x: x + 0.15, y: 5.2, w: 2.55, h: 0.4, fontSize: 14, bold: true, color: C.accent4, align: "center" });
    if (i < 2) seta(s, x + 2.88, 3.55, 0.17, 0.3);
  });
  txt(s, "A revisão gerou as hipóteses; a aplicação as testou; o artigo transformou os resultados numa ferramenta.",
    { x: 0.5, y: 6.05, w: 9, h: 0.55, fontSize: 15, color: C.text2, align: "center", valign: "middle" });
}
{
  const s = novo("CONTEUDO", "A pergunta", P1, "1:00",
    "Em muitos sistemas de visão, a foto passa por uma etapa de 'melhoria' antes de chegar na rede: tira ruído, " +
    "deixa mais nítida, aumenta o contraste, comprime para mandar pela internet. A suposição é que, se a imagem " +
    "fica melhor para o nosso olho, ela fica melhor para a rede. Parece óbvio, mas quase ninguém testa isso de " +
    "forma sistemática. Foi o que fizemos.");
  const etapas = [["1", "Foto", "a câmera captura a imagem", C.accent4],
    ["2", "\"Melhorar\"", "tirar ruído, deixar nítida, mais contraste, comprimir", C.accent1],
    ["3", "Rede neural", "classifica a imagem", C.text2], ["4", "\"Cachorro\"", "acertou ou errou?", C.accent3]];
  etapas.forEach(([n, t, d, cor], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.75, 2.0, 2.3);
    circulo(s, x + 0.7, 1.95, 0.6, cor, n, 20);
    txt(s, t, { x: x + 0.1, y: 2.7, w: 1.8, h: 0.4, fontSize: 18, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x: x + 0.15, y: 3.1, w: 1.7, h: 0.9, fontSize: 13, align: "center" });
    if (i < 3) seta(s, x + 2.02, 2.75);
  });
  card(s, 0.5, 4.45, 9.0, 1.9, { fill: C.accent1 });
  txt(s, "Se a imagem fica melhor para nós, ela fica melhor para a rede?",
    { x: 0.8, y: 4.65, w: 8.4, h: 0.8, fontSize: 24, bold: true, color: C.background1, align: "center", valign: "middle" });
  txt(s, "Testamos isso técnica por técnica, intensidade por intensidade.",
    { x: 0.8, y: 5.5, w: 8.4, h: 0.6, fontSize: 16, color: C.background1, align: "center" });
}
{
  const s = novo("CONTEUDO", "Um exemplo vale mais que mil números", P1, "1:15",
    "Antes da teoria, um exemplo. É a mesma foto com doses crescentes de desfoque, em cima, e de nitidez, embaixo. " +
    "Embaixo de cada uma está quanto a acurácia mudou, na média de 7 redes, nas 50 mil imagens do ImageNet. " +
    "p.p. quer dizer pontos percentuais: menos 5,5 p.p. significa que, a cada 100 imagens, umas 5 que a rede " +
    "acertava passam a errar. Repare que o desfoque de sigma 1 quase não se percebe e já custa 5,5 pontos. E a " +
    "nitidez forte, que a gente acharia 'melhor', também atrapalha.");
  const A = DADOS.amostras_inet;
  const lin1 = [["cao_original.png", "original", null], ["cao_gauss_0.5.png", "σ = 0,5", A["gauss_0.5"]],
    ["cao_gauss_1.png", "σ = 1", A["gauss_1"]], ["cao_gauss_2.png", "σ = 2", A["gauss_2"]], ["cao_gauss_3.png", "σ = 3", A["gauss_3"]]];
  const lin2 = [["cao_original.png", "original", null], ["cao_unsharp_0.3.png", "força 0,3", A["unsharp_0.3"]],
    ["cao_unsharp_1.png", "força 1", A["unsharp_1"]], ["cao_unsharp_3.png", "força 3", A["unsharp_3"]]];
  txt(s, "Desfoque gaussiano", { x: X0, y: 1.45, w: 4, h: 0.3, fontSize: 15, bold: true, color: C.accent1 });
  lin1.forEach(([f, r, v], i) => {
    const x = 0.5 + i * 1.82;
    img(s, FIG(f), x, 1.8, 1.64, 1.64, `Desfoque ${r}`);
    txt(s, r, { x, y: 3.47, w: 1.64, h: 0.25, fontSize: 12, color: C.accent4, align: "center" });
    if (v !== null) txt(s, fmt(v), { x, y: 3.7, w: 1.64, h: 0.3, fontSize: 15, bold: true, color: C.accent2, align: "center" });
  });
  txt(s, "Aguçamento (unsharp masking)", { x: X0, y: 4.1, w: 5, h: 0.3, fontSize: 15, bold: true, color: C.accent1 });
  lin2.forEach(([f, r, v], i) => {
    const x = 0.5 + i * 1.82;
    img(s, FIG(f), x, 4.45, 1.64, 1.64, `Aguçamento ${r}`);
    txt(s, r, { x, y: 6.12, w: 1.64, h: 0.25, fontSize: 12, color: C.accent4, align: "center" });
    if (v !== null) txt(s, fmt(v), { x, y: 6.35, w: 1.64, h: 0.3, fontSize: 15, bold: true, color: C.accent2, align: "center" });
  });
  card(s, 7.85, 4.45, 1.65, 2.2);
  txt(s, "p.p. = pontos percentuais. −5,5 p.p.: a cada 100 imagens, ~5 a mais erradas",
    { x: 7.95, y: 4.55, w: 1.45, h: 2.0, fontSize: 12, color: C.text2 });
}

// ======================================================================================
// PARTE 1 — REVISÃO SISTEMÁTICA (P1)
// ======================================================================================
sec("Parte 1 — Revisão sistemática");
{
  const s = novo("SECAO", "Parte 1 — Revisão sistemática", P1, "0:15",
    "Começando pela primeira entrega: a revisão sistemática da literatura.");
  s.addText("Parte 1 — Revisão sistemática", { placeholder: "title" });
  s.addText("O que a literatura já sabia, e o que faltava", { placeholder: "body" });
}
{
  const s = novo("CONTEUDO", "Como buscamos", P1, "1:30",
    "Uma revisão sistemática é uma busca com regras fixas, para não escolher só os artigos que confirmam o que " +
    "a gente acha. Delimitamos o escopo com o PICOC: população, intervenção, comparação, desfecho e contexto. " +
    "Montamos uma string de busca com três blocos: redes neurais, técnicas de pré-processamento e o efeito na " +
    "classificação. Buscamos em sete bases. Vieram 76 estudos, quase todos do arXiv e do IEEE. Depois dos " +
    "critérios de inclusão e exclusão e da leitura integral, ficaram 29 estudos, e 20 deles passaram por um " +
    "formulário estruturado de extração de dados e por um questionário de qualidade.");
  const pic = [["P", "População", "redes neurais já treinadas"], ["I", "Intervenção", "técnicas de \"melhoria\" da imagem"],
    ["C", "Comparação", "imagem original × processada"], ["O", "Desfecho", "acurácia e energia espectral"],
    ["C", "Contexto", "pré-processamento antes da rede"]];
  txt(s, "Escopo (PICOC)", { x: X0, y: 1.45, w: 4, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  pic.forEach(([l, t, d], i) => {
    const y = 1.85 + i * 0.62;
    circulo(s, 0.5, y, 0.48, C.accent1, l, 16);
    txt(s, [{ text: t + ": ", options: { bold: true, color: C.text2 } }, { text: d, options: {} }],
      { x: 1.1, y, w: 3.4, h: 0.5, fontSize: 13, valign: "middle" });
  });
  card(s, 0.5, 5.05, 4.0, 1.6);
  txt(s, "7 bases: arXiv (36), IEEE Xplore (38), Google Scholar (2), ACM, ScienceDirect, Scopus, SpringerLink",
    { x: 0.65, y: 5.15, w: 3.75, h: 1.4, fontSize: 13 });
  txt(s, "Funil de seleção", { x: 4.8, y: 1.45, w: 4, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  [[76, "importados (7 bases)", C.accent1], [34, "lidos na íntegra", C.accent1],
    [29, "incluídos na revisão", C.accent2], [20, "com extração formal", C.accent3]].forEach(([n, t, cor], i) => {
    const y = 1.95 + i * 0.82, w = 2.4 * n / 76, cx = 6.05;
    s.addShape(pres.shapes.RECTANGLE, { x: cx - w / 2, y, w, h: 0.62, fill: { color: cor }, line: { color: cor } });
    txt(s, String(n), { x: cx - w / 2, y, w, h: 0.62, fontSize: 20, bold: true, color: C.background1, align: "center", valign: "middle" });
    txt(s, t, { x: 7.35, y, w: 2.15, h: 0.62, fontSize: 14, color: C.text2, valign: "middle" });
  });
  card(s, 4.8, 5.4, 4.7, 1.25, { fill: C.background2 });
  txt(s, "String com 3 blocos ligados por AND: (redes neurais) AND (técnicas de pré-processamento) AND (efeito na classificação)",
    { x: 4.95, y: 5.48, w: 4.45, h: 1.1, fontSize: 12, color: C.text2 });
}
{
  const s = novo("CONTEUDO", "Quatro perguntas de pesquisa", P1, "1:00",
    "A revisão foi guiada por quatro perguntas encadeadas. A primeira verifica se o fenômeno existe: as técnicas " +
    "pioram a rede? A segunda busca a causa. A terceira testa se essa causa dá para medir em números, ligando a " +
    "energia espectral removida à queda de acerto. A quarta procura as exceções: quando o pré-processamento ajuda.");
  const q = [["QP1", "Existe?", "As técnicas de \"melhoria\" pioram classificadores pré-treinados?", C.accent1],
    ["QP2", "Por quê?", "Que mecanismo explica: perda de alta frequência, de textura, mudança de domínio?", C.accent6],
    ["QP3", "Dá para medir?", "A energia espectral removida prevê, em números, a queda de acerto?", C.accent2],
    ["QP4", "Quando ajuda?", "Em que condições o pré-processamento melhora a rede?", C.accent3]];
  q.forEach(([id, t, d, cor], i) => {
    const y = 1.55 + i * 1.17;
    card(s, 0.5, y, 9.0, 1.02);
    circulo(s, 0.7, y + 0.11, 0.8, cor, id, 15);
    txt(s, t, { x: 1.7, y: y + 0.07, w: 2.2, h: 0.88, fontSize: 19, bold: true, color: cor, valign: "middle" });
    txt(s, d, { x: 3.9, y: y + 0.07, w: 5.45, h: 0.88, fontSize: 15, valign: "middle" });
  });
  txt(s, "Encadeadas: verificar o fenômeno → achar a causa → testar se é previsível → delimitar exceções",
    { x: 0.5, y: 6.3, w: 9, h: 0.35, fontSize: 13, color: C.accent4, align: "center" });
}
{
  const s = novo("CONTEUDO", "Desmistificando: frequência", P1, "1:30",
    "Para entender as respostas, precisamos de um conceito: frequência. Toda imagem pode ser escrita como uma " +
    "soma de ondas, como uma música é soma de notas graves e agudas. As frequências baixas, os graves, guardam as " +
    "formas e as manchas grandes. As altas, os agudos, guardam bordas, pelos e texturas. O espectro de Fourier, " +
    "à direita, mostra quanto de cada frequência a imagem tem: o centro são as baixas, as bordas são as altas. " +
    "Desfocar é tirar os agudos; aguçar é aumentá-los; comprimir joga fora os que o olho não nota.");
  const q = [["freq_cinza.png", "Imagem", "= baixas + altas"], ["freq_baixa.png", "Frequências baixas", "formas, manchas"],
    ["freq_alta.png", "Frequências altas", "bordas, pelos, textura"], ["freq_espectro.png", "Espectro de Fourier", "centro = baixas"]];
  q.forEach(([f, t, d], i) => {
    const x = 0.5 + i * 2.3;
    img(s, FIG(f), x, 1.55, 2.1, 2.1, t);
    txt(s, t, { x, y: 3.72, w: 2.1, h: 0.32, fontSize: 15, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x, y: 4.04, w: 2.1, h: 0.3, fontSize: 13, color: C.accent4, align: "center" });
  });
  card(s, 0.5, 4.6, 9.0, 2.05);
  txt(s, [
    { text: "Como uma música: ", options: { bold: true, color: C.accent1 } },
    { text: "graves = formas; agudos = detalhes.", options: { breakLine: true } },
    { text: "Desfocar ", options: { bold: true, color: C.accent2 } }, { text: "tira os agudos. ", options: {} },
    { text: "Aguçar ", options: { bold: true, color: C.accent3 } }, { text: "aumenta os agudos. ", options: {} },
    { text: "Comprimir ", options: { bold: true, color: C.accent6 } }, { text: "joga fora os que o olho não nota.", options: {} },
  ], { x: 0.75, y: 4.75, w: 8.5, h: 1.8, fontSize: 17, valign: "middle", paraSpaceAfter: 8 });
}
{
  const s = novo("CONTEUDO", "O que a literatura responde", P1, "1:30",
    "O que os 29 estudos dizem? Primeiro: sim, as técnicas pioram, mas a intensidade varia muito com o protocolo. " +
    "Num exemplo, o desfoque derrubou o top-5 da VGG-16 de 91 para 61%. Segundo: há quatro explicações " +
    "complementares: perda de alta frequência, perda de textura, a imagem cair numa região que a rede não conhece, " +
    "e um erro pequeno que cresce camada a camada. Terceiro, e mais importante para nós: só um estudo, o de Yin e " +
    "colegas, relaciona a energia espectral à queda de forma quantitativa, e não existe uma curva de dose para as " +
    "técnicas de melhoria. Quarto: o pré-processamento ajuda quando redistribui a informação em vez de descartá-la. " +
    "O exemplo citado é o CLAHE, que melhorava um pouco a ResNet-50. Guardem esse: a gente testou.");
  const r = [["QP1", "Sim, pioram", "mas a magnitude depende do protocolo. Desfoque: top-5 da VGG-16 de 91% para 61%", C.accent1],
    ["QP2", "4 mecanismos", "alta frequência, textura, mudança de domínio, erro que cresce nas camadas", C.accent6],
    ["QP3", "Quase nada", "1 estudo quantitativo (Yin et al.); nenhuma curva de dose para técnicas de melhoria", C.accent2],
    ["QP4", "Quando redistribui", "em vez de descartar. Ex.: CLAHE melhorava um pouco a ResNet-50", C.accent3]];
  r.forEach(([id, t, d, cor], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.55 + Math.floor(i / 2) * 2.6;
    card(s, x, y, 4.4, 2.4);
    circulo(s, x + 0.18, y + 0.18, 0.75, cor, id, 14);
    txt(s, t, { x: x + 1.05, y: y + 0.2, w: 3.2, h: 0.7, fontSize: 19, bold: true, color: cor, valign: "middle" });
    txt(s, d, { x: x + 0.22, y: y + 1.05, w: 3.95, h: 1.25, fontSize: 14 });
  });
}
{
  const s = novo("CONTEUDO", "Quatro lacunas viraram nossas hipóteses", P1, "1:00",
    "A revisão mostrou quatro lacunas. Equalização, aguçamento e super-resolução quase não foram testados. A " +
    "dose é sempre medida pelo botão do algoritmo, como o sigma, e não pelo que acontece com a imagem. Ninguém " +
    "separa a rede 'estranhar' a imagem da informação ter sido perdida. E a explicação espectral fica só no " +
    "discurso. Cada lacuna virou uma hipótese, e para testá-las construímos a aplicação, que Júlio vai mostrar agora.");
  const l = [["Técnicas pouco testadas", "equalização, aguçamento e super-resolução quase sem evidência", "14 técnicas, densas em dose"],
    ["Dose pelo \"botão\"", "σ, qualidade… não comparáveis entre técnicas", "medir a dose no espectro"],
    ["Estranhar × perder", "rede estranha a imagem ou a informação sumiu?", "re-treinar e comparar"],
    ["Espectro só no discurso", "hipótese espectral qualitativa", "uma fórmula que prevê o dano"]];
  txt(s, "Lacuna na literatura", { x: 0.5, y: 1.45, w: 5.2, h: 0.35, fontSize: 15, bold: true, color: C.accent2 });
  txt(s, "O que fizemos", { x: 6.35, y: 1.45, w: 3.1, h: 0.35, fontSize: 15, bold: true, color: C.accent3 });
  l.forEach(([t, d, f], i) => {
    const y = 1.85 + i * 1.2;
    card(s, 0.5, y, 5.4, 1.05);
    txt(s, t, { x: 0.65, y: y + 0.08, w: 5.1, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
    txt(s, d, { x: 0.65, y: y + 0.5, w: 5.1, h: 0.5, fontSize: 13 });
    seta(s, 5.97, y + 0.37);
    card(s, 6.3, y, 3.2, 1.05, { fill: C.accent3 });
    txt(s, f, { x: 6.42, y, w: 2.96, h: 1.05, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
  });
}

// ======================================================================================
// PARTE 2 — APLICAÇÃO (P2)
// ======================================================================================
sec("Parte 2 — Aplicação");
{
  const s = novo("SECAO", "Parte 2 — A aplicação", P2, "0:15",
    "Valeu, Beatriz. Meu nome é Júlio e vou mostrar a segunda entrega: a aplicação que construímos para medir " +
    "tudo isso.");
  s.addText("Parte 2 — A aplicação", { placeholder: "title" });
  s.addText("Um laboratório para medir o efeito de cada técnica", { placeholder: "body" });
}
{
  const s = novo("CONTEUDO", "Como a aplicação funciona", P2, "1:15",
    "Este é o fluxo da aplicação. Pegamos uma imagem limpa, aplicamos uma técnica numa certa dose, ou um filtro " +
    "de laboratório que tira uma única faixa de frequência. Depois medimos duas coisas no par original e " +
    "processada: o espectro de Fourier e a decisão da rede, que fica congelada, sem re-treino, como no uso real. " +
    "Com isso fazemos a análise de dose e resposta, testamos a adaptação da rede e calibramos a fórmula do artigo, " +
    "que no fim dá uma dose segura sem precisar rodar a rede.");
  img(s, FIG("pipeline.png"), 0.5, 1.5, 9.0, 2.6, "Fluxo da aplicação");
  const c = [["Entrada", "imagem limpa + técnica numa dose", C.accent1], ["Medição", "espectro de Fourier e decisão da rede congelada", C.accent2],
    ["Saída", "limiares, testes de adaptação e a dose segura", C.accent3]];
  c.forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 4.4, 2.85, 2.25);
    txt(s, t, { x: x + 0.15, y: 4.55, w: 2.55, h: 0.45, fontSize: 19, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 5.05, w: 2.55, h: 1.5, fontSize: 15 });
  });
}
{
  const s = novo("CONTEUDO", "O que testamos", P2, "1:00",
    "Testamos 14 técnicas clássicas, das cinco famílias que vimos na disciplina, cada uma em várias intensidades: " +
    "106 combinações. Usamos 12 redes já treinadas: 10 CNNs e 2 transformers, o ViT e o Swin. E três bases: " +
    "CIFAR-10, com imagens minúsculas de 32 pixels; Imagenette, com 10 classes; e o ImageNet completo, com 50 mil " +
    "imagens e mil classes. Na base completa foram mais de 37 milhões de classificações, umas 8 horas em duas GPUs.");
  const nums = [["14", "técnicas"], ["106", "intensidades"], ["12", "redes neurais"], ["50 mil", "imagens do ImageNet"]];
  nums.forEach(([n, r], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.55, 2.1, 1.35);
    txt(s, n, { x, y: 1.6, w: 2.1, h: 0.8, fontSize: 36, bold: true, color: C.accent1, align: "center", valign: "middle" });
    txt(s, r, { x, y: 2.4, w: 2.1, h: 0.4, fontSize: 14, align: "center" });
  });
  const fam = [["Suavizar", "gaussiano, mediana, bilateral, Wiener", C.accent1], ["Aguçar", "unsharp masking, laplaciano", C.accent3],
    ["Equalizar", "histograma global, CLAHE", C.accent5], ["Comprimir", "JPEG (com e sem subamostragem de cor)", C.accent2],
    ["Reduzir e ampliar", "bicúbica, ESPCN, FSRCNN (super-resolução)", C.accent6]];
  fam.forEach(([t, d, cor], i) => {
    const y = 3.2 + i * 0.7;
    circulo(s, 0.6, y + 0.05, 0.45, cor, String(i + 1), 14);
    txt(s, t, { x: 1.25, y: y + 0.05, w: 2.3, h: 0.45, fontSize: 17, bold: true, color: C.text2, valign: "middle" });
    txt(s, d, { x: 3.5, y: y + 0.05, w: 6.0, h: 0.45, fontSize: 15, valign: "middle" });
  });
}
{
  const s = novo("CONTEUDO", "Técnicas implementadas do zero, e conferidas", P2, "1:15",
    "Todas as técnicas foram implementadas do zero, em NumPy, como fizemos nas aulas, e depois comparadas com as " +
    "bibliotecas de referência, OpenCV, PIL e SciPy, em todas as doses. A diferença média ficou abaixo de 2 níveis " +
    "de cinza numa escala de 0 a 255. Essa conferência encontrou problemas reais, inclusive nas bibliotecas: o " +
    "Wiener do SciPy deixava bordas escuras, o bilateral do OpenCV usa outra distância de cor e fica mais fraco, e " +
    "o CLAHE em imagens pequenas ignora qualquer valor de clip abaixo de 2.");
  grade(s, 0.5, 1.55, [2.9, 1.55, 1.25], 0.55, [
    ["Técnica", "Diferença média*", "PSNR mín."],
    ["Gaussiano, unsharp, laplaciano, mediana, Wiener", "0,00–0,10", "≥ 58 dB"],
    ["Equalização, CLAHE", "0,33", "52,9 dB"],
    ["Bilateral", "0,39", "47,4 dB"],
    ["Super-resolução", "0,73–0,78", "45,7 dB"],
    ["JPEG", "1,61–1,73", "37,1 dB"],
  ], { fs: 12 });
  txt(s, "* níveis de cinza (0–255), do zero × OpenCV/PIL/SciPy", { x: 0.5, y: 4.9, w: 5.7, h: 0.3, fontSize: 11, color: C.accent4 });
  card(s, 6.45, 1.55, 3.05, 5.1);
  txt(s, "O que a conferência achou", { x: 6.6, y: 1.65, w: 2.8, h: 0.6, fontSize: 16, bold: true, color: C.accent2 });
  txt(s, [
    { text: "Wiener (SciPy): bordas escuras em regiões planas", options: { bullet: true, breakLine: true } },
    { text: "Bilateral (OpenCV): outra distância de cor, filtro ~3,5 dB mais fraco", options: { bullet: true, breakLine: true } },
    { text: "CLAHE em 32 px: todo clip < 2 gera a mesma imagem", options: { bullet: true, breakLine: true } },
    { text: "Uma imagem branca no ImageNet distorcia as médias", options: { bullet: true } },
  ], { x: 6.6, y: 2.3, w: 2.8, h: 4.2, fontSize: 13, paraSpaceAfter: 8 });
  card(s, 0.5, 5.35, 5.7, 1.3, { fill: C.accent1 });
  txt(s, "Implementar do zero não é só exercício: foi o que revelou esses problemas.",
    { x: 0.7, y: 5.35, w: 5.3, h: 1.3, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
}
{
  const s = novo("CONTEUDO", "Desmistificando: dose e limiar", P2, "1:00",
    "Para analisar os resultados, pegamos emprestado o vocabulário da farmacologia. Dose é a intensidade da " +
    "técnica, como o sigma do desfoque. O limiar é a dose em que a rede perde 1 ponto de acerto. No gráfico, a " +
    "acurácia cai conforme o desfoque aumenta, no ImageNet. Ela cruza a linha de menos 1 ponto em sigma 0,55: " +
    "meio pixel, algo que ninguém percebe olhando. Calculamos também um intervalo de confiança, o que dá uma dose " +
    "segura conservadora.");
  img(s, FIG("g_limiar.png"), 0.4, 1.45, 5.8, 5.2, "Desfoque contra variação de acerto, com o limiar em sigma 0,55");
  const box = [["Dose", "a intensidade da técnica: o σ do desfoque, a força da nitidez, a qualidade do JPEG", C.accent1],
    ["Limiar", "a dose em que a rede perde 1 ponto de acerto. Aqui: σ ≈ 0,55 px", C.accent2],
    ["Limiar com margem", "com intervalo de confiança: a dose segura conservadora", C.accent3]];
  box.forEach(([t, d, cor], i) => {
    const y = 1.55 + i * 1.7;
    card(s, 6.4, y, 3.1, 1.5);
    txt(s, t, { x: 6.55, y: y + 0.12, w: 2.8, h: 0.35, fontSize: 17, bold: true, color: cor });
    txt(s, d, { x: 6.55, y: y + 0.5, w: 2.8, h: 0.95, fontSize: 13 });
  });
}
{
  const s = novo("CONTEUDO", "Toda técnica tem um limiar, e ele chega cedo", P2, "1:00",
    "Este gráfico mostra seis técnicas. Cada linha é uma base. Acima de zero, a técnica ajudaria; abaixo, " +
    "atrapalha. Em azul, as imagens pequenas: o dano começa cedo e cresce rápido. Nas imagens grandes, as redes " +
    "aguentam doses maiores, mas todas as técnicas acabam prejudicando. Inclusive as que só adicionam detalhe, " +
    "como o aguçamento, e as que só redistribuem o brilho, como a equalização.");
  img(s, ART("curvas_dose.png"), 0.5, 1.45, 9.0, 4.47, "Curvas dose-resposta de seis técnicas nas três bases");
  card(s, 0.5, 6.0, 9.0, 0.7);
  txt(s, "Nenhuma dose de nenhuma técnica melhorou a rede nas imagens de 32 px. Nas de 224 px, só o aguçamento leve pareceu ajudar…",
    { x: 0.7, y: 6.05, w: 8.6, h: 0.6, fontSize: 15, color: C.text2, valign: "middle" });
}
{
  const s = novo("CONTEUDO", "Aguçar parecia ajudar, mas era ilusão", P2, "1:15",
    "No Imagenette, deixar a imagem levemente mais nítida aumentou o acerto em todas as 7 redes, até 2,7 pontos. " +
    "Parecia a exceção que a literatura sugeria. Mas o Imagenette tem só 10 classes, e a rede escolhe entre mil. " +
    "Quando olhamos só a escolha entre as 10 classes, as barras verdes, o ganho some. A nitidez só tirou a rede " +
    "de classes vizinhas que nem estavam na prova, como outra raça de cachorro. No ImageNet completo, onde essas " +
    "classes estão na prova, a mesma dose custa até 1,5 ponto. E o CLAHE, que a literatura apontava como exceção, " +
    "só piorou. Uma lição sobre avaliação: o jeito de medir pode criar um ganho que não existe.");
  img(s, FIG("g_hormese.png"), 0.4, 1.45, 5.8, 5.2, "Ganho com nitidez leve: 1000 classes contra 10 classes");
  card(s, 6.4, 1.55, 3.1, 2.4);
  txt(s, "O truque", { x: 6.55, y: 1.65, w: 2.8, h: 0.35, fontSize: 17, bold: true, color: C.accent2 });
  txt(s, "A prova tinha 10 classes, mas a rede escolhe entre 1000. A nitidez só a tirou de classes vizinhas que nem estavam na prova.",
    { x: 6.55, y: 2.05, w: 2.85, h: 1.85, fontSize: 13 });
  card(s, 6.4, 4.15, 3.1, 2.5, { fill: C.accent1 });
  txt(s, "No ImageNet completo", { x: 6.55, y: 4.25, w: 2.8, h: 0.35, fontSize: 17, bold: true, color: C.background1 });
  txt(s, "a mesma dose custa até 1,5 p.p. E o CLAHE, que a revisão apontava como exceção, só piorou.",
    { x: 6.55, y: 4.7, w: 2.85, h: 1.8, fontSize: 14, color: C.background1 });
}
{
  const s = novo("CONTEUDO", "Qual frequência a rede usa?", P2, "1:00",
    "Para descobrir qual frequência a rede usa, removemos uma faixa de cada vez, com um filtro ideal, e medimos " +
    "o estrago. Nas imagens pequenas, à esquerda, qualquer faixa custa pouco. Nas grandes, quase tudo está nos " +
    "graves: tirar a faixa mais baixa derruba de 30 a 64 pontos. O ViT, a linha cinza escura, depende quase só " +
    "dela, e é por isso que ele aguenta melhor o desfoque, que mexe nos agudos.");
  img(s, ART("bandas_criticas.png"), 0.5, 1.45, 9.0, 2.46, "Queda de acerto ao remover cada faixa de frequência");
  const c = [["32 px", "Qualquer faixa custa pouco (4–7 p.p.): a rede usa um pouco de tudo.", C.accent1],
    ["224 px", "Quase tudo está nos graves: tirar a faixa mais baixa custa 30–64 p.p.", C.accent2],
    ["ViT", "Depende quase só dos graves, por isso é a rede que mais aguenta o desfoque.", C.text2]];
  c.forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 4.15, 2.85, 2.5);
    txt(s, t, { x: x + 0.15, y: 4.3, w: 2.55, h: 0.45, fontSize: 22, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 4.85, w: 2.55, h: 1.7, fontSize: 15 });
  });
}
{
  const s = novo("CONTEUDO", "Re-treinar a rede resolve?", P2, "1:00",
    "E se a gente re-treinar a rede com as imagens processadas? Depende. No aguçamento e no desfoque, sim: a rede " +
    "só estava estranhando as imagens, o que se chama mudança de domínio. No desfoque, só reajustar as estatísticas " +
    "internas da rede, sem treinar nada, já leva o acerto de 39 para 85%. Já no JPEG forte e na mediana, a " +
    "informação foi jogada fora: mesmo re-treinando, falta até 13 pontos.");
  img(s, FIG("g_retreino.png"), 0.4, 1.45, 6.2, 5.25, "Acerto da rede original, reajustada e re-treinada");
  card(s, 6.8, 1.55, 2.7, 2.45);
  txt(s, "Só estranhamento", { x: 6.95, y: 1.65, w: 2.45, h: 0.35, fontSize: 16, bold: true, color: C.accent3 });
  txt(s, "Aguçamento e desfoque: re-treinando, volta quase tudo. A informação continua na imagem.",
    { x: 6.95, y: 2.05, w: 2.45, h: 1.9, fontSize: 13 });
  card(s, 6.8, 4.2, 2.7, 2.45);
  txt(s, "Informação perdida", { x: 6.95, y: 4.3, w: 2.45, h: 0.35, fontSize: 16, bold: true, color: C.accent2 });
  txt(s, "JPEG forte e mediana: mesmo re-treinando, falta até 13 p.p. O detalhe foi jogado fora.",
    { x: 6.95, y: 4.7, w: 2.45, h: 1.9, fontSize: 13 });
}
{
  const s = novo("CONTEUDO", "Tudo reproduzível", P2, "1:00",
    "Por fim, a aplicação foi feita para ser reproduzida. Cada etapa é um comando. Tem 68 testes automáticos, " +
    "que conferem as técnicas e as contas do espectro, um site com os resultados interativos, e até um kit pronto " +
    "para um estudo com pessoas, que ainda não aplicamos. O comando safe-dose calcula a dose segura de uma técnica " +
    "para uma rede sem rodar a rede, que é justamente o que o artigo propõe. Com isso, passo para Kamilla.");
  card(s, 0.5, 1.55, 5.3, 5.1, { fill: C.text2 });
  txt(s, [
    { text: "make setup && make download", options: { breakLine: true } },
    { text: "make test && make verify", options: { breakLine: true } },
    { text: "make sweep", options: { breakLine: true } },
    { text: "make sweep DATASETS=imagenette", options: { breakLine: true } },
    { text: "make report", options: { breakLine: true } },
    { text: " ", options: { breakLine: true } },
    { text: "# dose segura sem rodar a rede", options: { color: "9FC3E7", breakLine: true } },
    { text: "make safe-dose T=gaussian \\", options: { breakLine: true } },
    { text: "  M=cifar10_resnet20 TAU=0.01", options: {} },
  ], { x: 0.75, y: 1.75, w: 4.9, h: 4.7, fontSize: 14, fontFace: "Courier New", color: C.background1, paraSpaceAfter: 4 });
  const st = [["68", "testes automáticos"], ["1 site", "com os resultados interativos"], ["1 kit", "para estudo com pessoas (pronto)"]];
  st.forEach(([n, d], i) => {
    const y = 1.55 + i * 1.75;
    card(s, 6.0, y, 3.5, 1.55);
    txt(s, n, { x: 6.1, y, w: 1.5, h: 1.55, fontSize: 28, bold: true, color: C.accent1, align: "center", valign: "middle" });
    txt(s, d, { x: 7.65, y, w: 1.75, h: 1.55, fontSize: 14, valign: "middle" });
  });
}

// ======================================================================================
// PARTE 3 — ARTIGO (P3)
// ======================================================================================
sec("Parte 3 — Artigo");
{
  const s = novo("SECAO", "Parte 3 — O artigo", P3, "0:15",
    "Valeu, Júlio. Meu nome é Kamilla e vou falar da terceira entrega: o artigo, que transforma esses resultados " +
    "numa ferramenta.");
  s.addText("Parte 3 — O artigo", { placeholder: "title" });
  s.addText("Prever o dano pelo espectro, sem rodar a rede", { placeholder: "body" });
}
{
  const s = novo("CONTEUDO", "A tese do artigo", P3, "1:00",
    "A tese do artigo cabe numa frase: a dose de um pré-processamento deve ser medida pelo que ele faz com a " +
    "imagem, e não pelo botão do algoritmo. Medindo assim, técnicas muito diferentes ficam na mesma régua, o dano " +
    "vira previsível e a previsão vira uma dose segura. O artigo está no formato do IEEE, pensado para eventos " +
    "como o SIBGRAPI e o BRACIS, e tem quatro contribuições: os limiares, a fórmula, a dose segura e três achados " +
    "práticos.");
  card(s, 0.5, 1.55, 9.0, 1.5, { fill: C.accent1 });
  txt(s, "A dose deve ser medida no sinal, e não no parâmetro do algoritmo.",
    { x: 0.75, y: 1.55, w: 8.5, h: 1.5, fontSize: 22, bold: true, color: C.background1, align: "center", valign: "middle" });
  const c = [["1", "Limiares", "para 14 técnicas em 12 redes", C.accent1], ["2", "O IRE", "fórmula que prevê o dano", C.accent2],
    ["3", "Dose segura", "com margem calibrada", C.accent3], ["4", "Achados", "práticos: aguçamento, JPEG, re-treino", C.accent6]];
  c.forEach(([n, t, d, cor], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 3.35, 2.1, 2.3);
    circulo(s, x + 0.75, 3.5, 0.6, cor, n, 18);
    txt(s, t, { x: x + 0.1, y: 4.2, w: 1.9, h: 0.45, fontSize: 17, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x: x + 0.12, y: 4.7, w: 1.86, h: 0.85, fontSize: 13, align: "center" });
  });
  txt(s, "Formato IEEE (conferência), pensado para SIBGRAPI ou BRACIS", { x: 0.5, y: 5.9, w: 9, h: 0.4, fontSize: 14, color: C.accent4, align: "center" });
}
{
  const s = novo("CONTEUDO", "Desmistificando: amplitude e fase", P3, "1:15",
    "Para entender a fórmula, um último conceito. Cada onda de Fourier tem duas informações: a amplitude, que é " +
    "quanto daquela onda existe, e a fase, que é onde ela está posicionada. Um experimento clássico: pegamos a " +
    "amplitude do cachorro e a fase da igreja. O resultado parece... a igreja! E o contrário parece o cachorro. " +
    "Ou seja, a estrutura da imagem mora na fase. Guardem isso, porque é a peça-chave da fórmula.");
  [["cao_original.png", "Cachorro"], ["igreja_original.png", "Igreja"]].forEach(([f, t], i) => {
    img(s, FIG(f), 0.5 + i * 2.0, 1.6, 1.8, 1.8, t);
    txt(s, t, { x: 0.5 + i * 2.0, y: 3.45, w: 1.8, h: 0.3, fontSize: 14, bold: true, color: C.text2, align: "center" });
  });
  seta(s, 4.45, 2.25, 0.5, 0.5);
  [["troca_amp_cao_fase_igreja.png", "amplitude do cachorro\n+ fase da igreja"],
    ["troca_amp_igreja_fase_cao.png", "amplitude da igreja\n+ fase do cachorro"]].forEach(([f, t], i) => {
    img(s, FIG(f), 5.2 + i * 2.2, 1.6, 1.8, 1.8, t);
    txt(s, t, { x: 5.05 + i * 2.2, y: 3.45, w: 2.1, h: 0.55, fontSize: 12, color: C.accent4, align: "center" });
  });
  [["Amplitude", "quanto de cada onda existe", C.accent1], ["Fase", "onde cada onda está: a estrutura", C.accent2]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 4.6;
    card(s, x, 4.2, 4.4, 1.15);
    txt(s, t, { x: x + 0.2, y: 4.3, w: 4.0, h: 0.4, fontSize: 18, bold: true, color: cor });
    txt(s, d, { x: x + 0.2, y: 4.72, w: 4.0, h: 0.5, fontSize: 15 });
  });
  card(s, 0.5, 5.55, 9.0, 1.1, { fill: C.accent1 });
  txt(s, "A imagem com a fase da igreja vira igreja: a estrutura mora na fase.",
    { x: 0.7, y: 5.6, w: 8.6, h: 1.0, fontSize: 19, bold: true, color: C.background1, align: "center", valign: "middle" });
}
{
  const s = novo("CONTEUDO", "Nossa fórmula: o Índice de Risco Espectral", P3, "1:15",
    "Juntando tudo, criamos o IRE. Ele compara a imagem antes e depois da técnica e soma três coisas: quanta " +
    "energia mudou em cada frequência, quanto a cor mudou, e quanto a estrutura, a fase, deixou de coincidir com " +
    "a original. Essa soma é o risco. A chance de a rede mudar de ideia é 1 menos e elevado a menos o risco: " +
    "risco zero dá chance zero, risco grande dá chance perto de 100%. Os pesos de cada termo são aprendidos uma vez " +
    "para cada rede. E o mais importante: não precisa rodar a rede para calcular.");
  const t = [["Energia", "que mudou em cada frequência", C.accent1], ["Cor", "que mudou (canais de cor)", C.accent5],
    ["Estrutura", "a fase que deixou de coincidir", C.accent2]];
  t.forEach(([n, d, cor], i) => {
    const x = 0.5 + i * 2.55;
    card(s, x, 1.6, 2.15, 1.75);
    circulo(s, x + 0.78, 1.72, 0.6, cor, String(i + 1), 18);
    txt(s, n, { x, y: 2.4, w: 2.15, h: 0.4, fontSize: 19, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x: x + 0.1, y: 2.8, w: 1.95, h: 0.5, fontSize: 13, align: "center" });
    if (i < 2) txt(s, "+", { x: x + 2.15, y: 2.1, w: 0.4, h: 0.6, fontSize: 32, bold: true, color: C.accent4, align: "center", valign: "middle" });
  });
  txt(s, "=", { x: 8.15, y: 2.1, w: 0.4, h: 0.6, fontSize: 32, bold: true, color: C.accent4, align: "center", valign: "middle" });
  card(s, 8.55, 1.6, 0.95, 1.75, { fill: C.text2 });
  txt(s, "Risco", { x: 8.55, y: 1.6, w: 0.95, h: 1.75, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle" });
  card(s, 0.5, 3.6, 9.0, 1.3);
  txt(s, [{ text: "Chance de a rede mudar de ideia = 1 − e", options: {} }, { text: "−Risco", options: { superscript: true } }],
    { x: 0.7, y: 3.65, w: 8.6, h: 0.7, fontSize: 24, bold: true, color: C.text2, align: "center", valign: "middle" });
  txt(s, "risco 0 → chance 0;  risco grande → chance perto de 100%",
    { x: 0.7, y: 4.3, w: 8.6, h: 0.45, fontSize: 15, color: C.accent4, align: "center" });
  [["Não precisa rodar a rede", "só compara a imagem antes e depois"], ["Explica o dano", "diz se veio da estrutura, da energia ou da cor"],
    ["Pesos aprendidos", "uma vez para cada rede (perfil de vulnerabilidade)"]].forEach(([t1, d], i) => {
    const y = 5.1 + i * 0.52;
    circulo(s, 0.55, y + 0.06, 0.32, C.accent3, String(i + 1), 12);
    txt(s, [{ text: t1 + ": ", options: { bold: true, color: C.text2 } }, { text: d, options: {} }],
      { x: 1.05, y, w: 8.4, h: 0.45, fontSize: 15, valign: "middle" });
  });
}
{
  const s = novo("CONTEUDO", "Funciona? Melhor que as métricas conhecidas", P3, "1:00",
    "Testamos de forma justa: a fórmula prevê cada técnica sem nunca ter visto ela, aprendendo só com as outras 13, " +
    "e as outras métricas receberam o mesmo tipo de ajuste. O R ao quadrado mede quanto da variação a gente " +
    "consegue explicar: zero é nada, um é tudo. O parâmetro da técnica, que é como a literatura mede a dose, explica " +
    "menos da metade. O PSNR, quase nada. O IRE chega a 0,91, acima do LPIPS e do SSIM. A barra cinza usa a " +
    "própria rede para medir, então é um teto, não um concorrente.");
  img(s, FIG("g_preditores.png"), 0.4, 1.5, 6.1, 4.55, "R² dos preditores no ImageNet");
  txt(s, "* precisa rodar a rede em cada imagem: serve de teto", { x: 0.5, y: 6.15, w: 6, h: 0.3, fontSize: 11, color: C.accent4 });
  card(s, 6.65, 1.55, 2.85, 2.3);
  txt(s, "O que é R²?", { x: 6.8, y: 1.65, w: 2.6, h: 0.35, fontSize: 17, bold: true, color: C.accent1 });
  txt(s, "Quanto da variação do dano a previsão explica. 0 = nada; 1 = tudo.", { x: 6.8, y: 2.05, w: 2.6, h: 1.7, fontSize: 14 });
  card(s, 6.65, 4.05, 2.85, 2.6, { fill: C.accent1 });
  txt(s, "Teste justo", { x: 6.8, y: 4.15, w: 2.6, h: 0.35, fontSize: 17, bold: true, color: C.background1 });
  txt(s, "Cada técnica é prevista sem ter sido vista. As outras métricas recebem o mesmo ajuste.",
    { x: 6.8, y: 4.55, w: 2.6, h: 2.0, fontSize: 14, color: C.background1 });
}
{
  const s = novo("CONTEUDO", "O segredo é a fase", P3, "0:45",
    "Como chegamos na fórmula? Começamos só com a energia que mudou: explicava 13%. A curva não linear ajudou pouco: " +
    "23%. Quando acrescentamos a perda de fase, saltou para 85%. A cor fechou em 87%. O que muda a decisão da rede " +
    "não é quanta energia saiu, é o quanto a estrutura deixou de bater com a original. Exatamente o que vimos na " +
    "troca entre o cachorro e a igreja.");
  img(s, FIG("g_ablacao.png"), 0.4, 1.45, 6.0, 5.2, "R² ao adicionar cada ingrediente da fórmula");
  card(s, 6.6, 1.55, 2.9, 5.1);
  txt(s, "0,23 → 0,85", { x: 6.7, y: 1.75, w: 2.7, h: 0.7, fontSize: 30, bold: true, color: C.accent2, align: "center" });
  txt(s, "só por acrescentar a perda de fase", { x: 6.75, y: 2.45, w: 2.6, h: 0.6, fontSize: 14, align: "center" });
  txt(s, "O que muda a decisão da rede não é quanta energia saiu, mas o quanto a estrutura deixou de bater com a original.",
    { x: 6.8, y: 3.4, w: 2.55, h: 3.1, fontSize: 15, color: C.text2 });
}
{
  const s = novo("CONTEUDO", "De onde vem o dano: o caso do JPEG", P3, "1:00",
    "Como a fórmula é uma soma, dá para ver de onde vem o risco. No JPEG padrão, uma parte grande vem da cor. O " +
    "JPEG normalmente guarda a cor com metade da resolução, porque o olho quase não nota: é a subamostragem 4:2:0. " +
    "Aqui, ampliado, dá para ver o vermelho do telhado vazando no céu. No gráfico, a parte verde, da cor, cresce " +
    "com o tamanho da imagem: no ImageNet, é um terço do risco. Mesmo na qualidade 100, onde ninguém vê diferença, " +
    "isso já custa até 0,6 ponto. Guardando a cor inteira, o 4:4:4, o custo é praticamente zero. Dica de graça.");
  [["jpeg_original_zoom.png", "original"], ["jpeg_jpeg_q20.png", "JPEG 4:2:0 (padrão)"], ["jpeg_jpeg444_q20.png", "JPEG 4:4:4 (cor inteira)"]].forEach(([f, t], i) => {
    const x = 0.5 + i * 2.05;
    img(s, FIG(f), x, 1.55, 1.85, 1.85, t);
    txt(s, t, { x: x - 0.1, y: 3.45, w: 2.05, h: 0.3, fontSize: 13, bold: true, color: C.text2, align: "center" });
  });
  txt(s, "Zoom 6×, qualidade 20 (para ficar visível)", { x: 0.5, y: 3.8, w: 6, h: 0.3, fontSize: 11, color: C.accent4 });
  card(s, 6.75, 1.55, 2.75, 2.55);
  txt(s, "Na qualidade 100", { x: 6.9, y: 1.65, w: 2.5, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  txt(s, [{ text: "4:2:0: até −0,6 p.p.", options: { color: C.accent2, bold: true, breakLine: true } },
    { text: "4:4:4: ≈ 0", options: { color: C.accent3, bold: true, breakLine: true } },
    { text: "Invisível para o olho, não para a rede.", options: {} }],
    { x: 6.9, y: 2.05, w: 2.5, h: 1.95, fontSize: 15, paraSpaceAfter: 6 });
  img(s, FIG("g_jpeg_risco.png"), 0.5, 4.2, 9.0, 2.5, "De onde vem o risco do JPEG padrão em cada base");
}
{
  const s = novo("CONTEUDO", "Dose segura sem rodar a rede", P3, "1:00",
    "Na prática: aplicamos a técnica em doses crescentes, medimos só o espectro, calculamos o risco e paramos quando " +
    "ele passa do limite. Como a fórmula pode errar numa técnica nova, usamos uma margem de segurança, como um " +
    "elevador para 10 pessoas com uma placa dizendo 8. Essa margem foi calibrada com um método estatístico chamado " +
    "predição conformal. Resultado: a dose recomendada foi segura em 13 de 14 técnicas testadas fora da calibração " +
    "e em todas as 6 técnicas novas que escolhemos depois. O preço é ser conservadora: ela recomenda de um terço a " +
    "metade da dose que seria realmente segura.");
  [["Aplicar", "a técnica em doses crescentes"], ["Medir", "só o espectro (antes × depois)"], ["Calcular", "o risco com o IRE"],
    ["Parar", "quando passar do limite com margem"]].forEach(([t, d], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.55, 2.05, 1.95);
    circulo(s, x + 0.73, 1.68, 0.6, C.accent1, String(i + 1), 18);
    txt(s, t, { x, y: 2.35, w: 2.05, h: 0.4, fontSize: 18, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x: x + 0.12, y: 2.75, w: 1.8, h: 0.7, fontSize: 13, align: "center" });
    if (i < 3) seta(s, x + 2.07, 2.35, 0.21, 0.3);
  });
  card(s, 0.5, 3.8, 4.35, 2.85);
  txt(s, "Margem de segurança", { x: 0.7, y: 3.9, w: 4.0, h: 0.4, fontSize: 18, bold: true, color: C.accent1 });
  txt(s, "Como um elevador para 10 pessoas com placa dizendo 8: aceitamos menos risco do que o limite, porque a fórmula pode errar numa técnica nova. A folga é calibrada com predição conformal.",
    { x: 0.7, y: 4.35, w: 4.0, h: 2.2, fontSize: 14 });
  [["13 de 14", "técnicas seguras, testadas fora da calibração"], ["6 de 6", "técnicas novas, escolhidas depois"]].forEach(([n, d], i) => {
    const y = 3.8 + i * 1.47;
    card(s, 5.1, y, 4.4, 1.33, { fill: C.accent3 });
    txt(s, n, { x: 5.2, y, w: 1.9, h: 1.33, fontSize: 30, bold: true, color: C.background1, align: "center", valign: "middle" });
    txt(s, d, { x: 7.15, y, w: 2.25, h: 1.33, fontSize: 14, color: C.background1, valign: "middle" });
  });
}
{
  const s = novo("CONTEUDO", "As hipóteses da revisão, testadas", P3, "1:00",
    "Voltando às lacunas que Beatriz mostrou: cada uma virou uma hipótese, e aqui está o resultado. Seis foram " +
    "confirmadas: as técnicas pioram com a dose; medir no espectro prevê muito melhor que o parâmetro; a frequência " +
    "importante depende da resolução e da rede; desfoque e aguçamento são estranhamento, enquanto JPEG e mediana " +
    "perdem informação; a fase melhora a previsão; e a fórmula funciona em técnicas novas. Só a da janela segura " +
    "ficou parcial: em algumas técnicas existe uma faixa em que a imagem melhora sem custo, em outras não.");
  const S = { t: "Confirmada", fill: C.accent3, cor: C.background1, b: true };
  const Pc = { t: "Parcial", fill: C.accent5, cor: C.text1, b: true };
  grade(s, 0.5, 1.5, [0.6, 5.6, 1.35, 1.45], [0.5, 0.58, 0.58, 0.58, 0.58, 0.58, 0.58, 0.58], [
    ["#", "Hipótese", "Resultado", "Número"],
    ["H1", "As técnicas pioram a rede, mais quanto maior a dose", S, "14 de 14"],
    ["H2", "Medir a dose no espectro prevê melhor que o parâmetro e o PSNR", S, "R² 0,2 → 0,9"],
    ["H3", "A frequência importante depende da resolução e da rede", S, "graves em 224 px"],
    ["H4", "Desfoque/aguçamento = estranhamento; JPEG/mediana = perda", S, "até 13 p.p."],
    ["H5", "A fase acrescenta poder de previsão", S, "+0,09 a +0,32"],
    ["H6", "Existe uma faixa em que a imagem melhora sem custo", Pc, "só algumas"],
    ["H7", "A fórmula prevê técnicas nunca vistas", S, "R² 0,86–0,91"],
  ], { fs: 13, alinhar: ["center", "left", "center", "center"] });
  txt(s, "Lacunas da revisão → hipóteses → aplicação → artigo", { x: 0.5, y: 6.25, w: 9, h: 0.35, fontSize: 13, color: C.accent4, align: "center" });
}
{
  const s = novo("CONTEUDO", "O que levar para casa", P3, "1:00",
    "Para fechar, quatro lições e três limites. Em imagens limpas, não melhore a imagem sem testar. Se precisar " +
    "processar, fique abaixo do limiar ou use a dose segura. No JPEG, guarde a cor inteira. E meça a dose pelo que " +
    "a técnica faz à imagem. Os limites: não fizemos o estudo com pessoas, então 'melhorar' aqui é cumprir o que a " +
    "técnica promete; a garantia da margem foi testada com poucas técnicas; e tudo vale para imagens limpas, em " +
    "imagens realmente ruins processar pode ajudar.");
  [["Não \"melhore\" sem testar", "em imagens limpas, quase nada ajudou", C.accent2], ["Respeite o limiar", "ou use a dose segura do IRE", C.accent1],
    ["JPEG: cor inteira", "o 4:4:4 é melhoria grátis", C.accent3], ["Meça no sinal", "a fase, não o botão do algoritmo", C.accent6]].forEach(([t, d, cor], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.55 + Math.floor(i / 2) * 1.35;
    card(s, x, y, 4.4, 1.2);
    circulo(s, x + 0.15, y + 0.3, 0.6, cor, String(i + 1), 18);
    txt(s, t, { x: x + 0.9, y: y + 0.12, w: 3.4, h: 0.45, fontSize: 17, bold: true, color: C.text2 });
    txt(s, d, { x: x + 0.9, y: y + 0.6, w: 3.4, h: 0.45, fontSize: 14 });
  });
  card(s, 0.5, 4.35, 9.0, 2.3);
  txt(s, "Limites", { x: 0.7, y: 4.45, w: 8, h: 0.4, fontSize: 17, bold: true, color: C.accent4 });
  txt(s, [
    { text: "Sem estudo com pessoas: \"melhorar\" = cumprir o que a técnica promete + métrica automática", options: { bullet: true, breakLine: true } },
    { text: "A margem de segurança foi testada com 14 a 20 técnicas: pouco para uma garantia forte", options: { bullet: true, breakLine: true } },
    { text: "Só imagens limpas: em imagens realmente degradadas, processar pode ajudar", options: { bullet: true } },
  ], { x: 0.7, y: 4.9, w: 8.6, h: 1.65, fontSize: 14, paraSpaceAfter: 6 });
}
{
  const s = novo("SECAO", "Encerramento", P3, "0:30",
    "Resumindo numa frase: o que deixa a imagem bonita para nós pode atrapalhar a rede, e dá para prever o quanto " +
    "olhando a fase da imagem. A revisão, a aplicação e o artigo estão no repositório. Agradecemos a atenção e ficamos " +
    "à disposição para perguntas.");
  s.addText("Agradecemos a atenção!", { placeholder: "title" });
  s.addText("Bonito para nós ≠ melhor para a rede, e dá para prever o quanto pela fase da imagem.", { placeholder: "body" });
  txt(s, "Revisão · Aplicação · Artigo: github.com/beatrizalmeidaf/pdi",
    { x: 0.8, y: 4.9, w: 8.4, h: 0.4, fontSize: 18, bold: true, color: C.accent1, align: "center" });
  txt(s, "Beatriz Almeida Felicio · Júlio Cesar Alves Pereira · Kamilla Jordana R. de Moura",
    { x: 0.5, y: 5.45, w: 9, h: 0.4, fontSize: 14, color: C.text2, align: "center" });
  txt(s, "Perguntas?", { x: 0.5, y: 5.95, w: 9, h: 0.5, fontSize: 22, bold: true, color: C.accent2, align: "center" });
}

// ---------------------------------------------------------------- roteiro de fala
function seg(t) { const [m, s] = t.split(":").map(Number); return m * 60 + s; }
function mmss(x) { return `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, "0")}`; }
function escreverRoteiro() {
  const porPessoa = {};
  roteiro.forEach((r) => { porPessoa[r.quem] = (porPessoa[r.quem] || 0) + seg(r.tempo); });
  const total = Object.values(porPessoa).reduce((a, b) => a + b, 0);
  const L = [];
  L.push("# Roteiro de fala — Quando melhorar piora", "");
  L.push("Apresentação final de Processamento Digital de Imagens (revisão sistemática + aplicação + artigo).", "");
  L.push(`**Duração planejada:** ${mmss(total)} de fala, mais perguntas.`, "");
  L.push("| Parte | Quem | Slides | Tempo |", "|---|---|---|---|");
  const partes = [[P1, "Abertura e revisão sistemática"], [P2, "Aplicação"], [P3, "Artigo e encerramento"]];
  partes.forEach(([q, nome]) => {
    const ns = roteiro.filter((r) => r.quem === q).map((r) => r.n);
    L.push(`| ${nome} | ${q} | ${Math.min(...ns)}–${Math.max(...ns)} | ${mmss(porPessoa[q])} |`);
  });
  L.push("", "Dicas: o texto foi escrito para cerca de 120 palavras por minuto, com pausas; nos slides de \"Desmistificando\", aponte para a imagem enquanto fala; " +
    "nas passagens de bastão, quem sai chama quem entra pelo nome.", "");
  let acum = 0, ultimo = null;
  roteiro.forEach((r) => {
    if (r.quem !== ultimo) { L.push(`## ${r.quem}`, ""); ultimo = r.quem; }
    L.push(`### Slide ${r.n} — ${r.titulo}  ·  ${r.tempo} (aos ${mmss(acum)})`, "", r.fala, "");
    acum += seg(r.tempo);
  });
  fs.writeFileSync(ROTEIRO, L.join("\n"));
  console.log("roteiro:", ROTEIRO, "total", mmss(total), JSON.stringify(Object.fromEntries(Object.entries(porPessoa).map(([k, v]) => [k, mmss(v)]))));
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  if (APPLY_THEME) {
    const { applyTheme } = require(APPLY_THEME);
    await applyTheme(OUT, THEME);
  }
  escreverRoteiro();
  console.log("ok:", OUT, roteiro.length, "slides");
})();
