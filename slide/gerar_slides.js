// Apresentação final da disciplina (PDI): revisão sistemática + aplicação + artigo (~30 min, 3 pessoas).
// Modelo visual: slide/referencia/slide_mestre_INF.pptx (fundo do Instituto de Informática - UFG, 4:3).
// Cada parte tem cor própria (revisão = azul, aplicação = verde, artigo = laranja), divisor e rodapé.
// Gráficos entram como imagem, para aparecerem em qualquer visualizador.
// Gerar (da raiz do repositório):
//   PYTHONPATH=src .venv/bin/python slide/gerar_figuras_slide.py   # amostras e dados.json
//   .venv/bin/python slide/gerar_graficos_slide.py                 # gráficos g_*.png
//   PYTHONPATH=src .venv/bin/python slide/gerar_demos_slide.py     # demonstrações da fórmula e extras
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
const DEMO = JSON.parse(fs.readFileSync(path.join(ROOT, "slide", "dados_demos.json"), "utf8"));
const APPLY_THEME = process.env.APPLY_THEME;

// Quem apresenta cada parte (troque aqui se a divisão mudar).
const P1 = "Júlio", P2 = "Beatriz", P3 = "Kamilla";

// ---------------------------------------------------------------- tema
const THEME = {
  name: "INF-UFG PDI", headFontFace: "Calibri", bodyFontFace: "Calibri",
  colors: {
    dk1: "1E1E1E", lt1: "FFFFFF", dk2: "0A3D6B", lt2: "EEF3F8",
    accent1: "005CA1", accent2: "E0661F", accent3: "16A06F",
    accent4: "6B7787", accent5: "F2B132", accent6: "7D4CC9", hlink: "005CA1", folHlink: "7D4CC9",
  },
};
const pres = new pptxgen();
pres.layout = "LAYOUT_4x3";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Quando melhorar piora";
pres.author = "Beatriz Almeida Felicio; Júlio Cesar Alves Pereira; Kamilla Jordana R. de Moura";
pres.company = "Instituto de Informática - UFG";
const C = pres.SchemeColor;
const X0 = 0.5, W = 9.0;

// cor e rótulo de cada parte
const PARTE = {
  ab: { cor: C.text2, rot: "QUANDO MELHORAR PIORA" },
  rev: { cor: C.accent1, rot: "PARTE 1 · REVISÃO SISTEMÁTICA", n: "01" },
  apl: { cor: C.accent3, rot: "PARTE 2 · APLICAÇÃO", n: "02" },
  art: { cor: C.accent2, rot: "PARTE 3 · ARTIGO: A FÓRMULA", n: "03" },
  res: { cor: C.text2, rot: "PARTE 4 · RESULTADOS", n: "04" },
  aplres: { cor: C.accent3, rot: "PARTE 4 · RESULTADOS DA APLICAÇÃO" },
  artres: { cor: C.accent2, rot: "PARTE 4 · RESULTADOS DO ARTIGO" },
};

// ---------------------------------------------------------------- layouts
pres.defineSlideMaster({
  title: "CAPA", background: { path: FIG("fundo_inf.jpg") },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.95, w: 8.8, h: 1.1,
      fontSize: 46, bold: true, color: C.text2, align: "center", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 2.05, w: 8.4, h: 0.9,
      fontSize: 20, color: C.accent1, align: "center", valign: "top", margin: 0 }, text: "" } },
  ],
});
for (const [k, p] of Object.entries(PARTE)) {
  pres.defineSlideMaster({
    title: "CONTEUDO_" + k, background: { path: FIG("fundo_inf.jpg") },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: X0, y: 0.68, w: W, h: 0.66,
        fontSize: 26, bold: true, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "" } },
      { text: { text: p.rot, options: { x: 0.5, y: 7.07, w: 3.7, h: 0.28, fontSize: 10, bold: true,
        color: "FFFFFF", charSpacing: 1, margin: 0, valign: "middle" } } },
    ],
    slideNumber: { x: 9.1, y: 7.08, w: 0.5, h: 0.3, fontSize: 11, color: "FFFFFF", align: "right" },
  });
}
pres.defineSlideMaster({ title: "LIVRE", background: { path: FIG("fundo_inf.jpg") }, objects: [] });

// ---------------------------------------------------------------- utilitários
let secao = null;
const roteiro = [];
function novo(parte, titulo, quem, tempo, fala) {
  const master = parte === "capa" ? "CAPA" : parte === "livre" ? "LIVRE" : "CONTEUDO_" + parte;
  const s = pres.addSlide({ masterName: master, sectionTitle: secao });
  if (titulo && master.startsWith("CONTEUDO")) s.addText(titulo, { placeholder: "title" });
  s.addNotes(`[${quem} · ${tempo}] ${fala}`);
  roteiro.push({ n: roteiro.length + 1, titulo, quem, tempo, fala, parte });
  return s;
}
function sec(t) { secao = t; pres.addSection({ title: t }); }
function txt(s, text, o) {
  s.addText(text, Object.assign({ isTextBox: true, fontSize: 15, color: C.text1, margin: 0, valign: "top" }, o));
}
function card(s, x, y, w, h, fill) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1,
    fill: { color: fill || C.background2 }, line: { color: fill || C.background2, width: 1 } });
}
function circulo(s, x, y, d, cor, rot, fs = 16) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: cor }, line: { color: cor } });
  s.addText(rot, { isTextBox: true, x, y, w: d, h: d, fontSize: fs, bold: true, color: C.background1,
    align: "center", valign: "middle", margin: 0 });
}
function seta(s, x, y, w = 0.26, h = 0.3) {
  s.addShape(pres.shapes.RIGHT_ARROW, { x, y, w, h, fill: { color: C.accent4 }, line: { color: C.accent4 } });
}
// faixa de mensagem no pé do conteúdo (fundo tingido, texto em negrito)
function mensagem(s, texto, y = 6.12, h = 0.6) {
  card(s, 0.5, y, 9.0, h, C.background2);
  txt(s, texto, { x: 0.7, y, w: 8.6, h, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
}
function fonte(s, t, y = 6.42) {
  txt(s, t, { x: 0.5, y, w: 9, h: 0.25, fontSize: 10, color: C.accent4 });
}
function imgSize(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  let i = 2;
  while (i < b.length) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + len;
  }
  throw new Error("tamanho desconhecido: " + file);
}
function img(s, file, x, y, w, h, alt) {
  const [pw, ph] = imgSize(file);
  const r = Math.min(w / pw, h / ph), iw = pw * r, ih = ph * r;
  s.addImage({ path: file, x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih, altText: alt });
}
function grade(s, x, y, larg, alt, linhas, o = {}) {
  let yy = y;
  linhas.forEach((lin, i) => {
    let xx = x;
    const cab = i === 0, h = Array.isArray(alt) ? alt[i] : alt;
    lin.forEach((cel, j) => {
      const c = typeof cel === "string" ? { t: cel } : cel;
      s.addShape(pres.shapes.RECTANGLE, { x: xx, y: yy, w: larg[j], h,
        fill: { color: c.fill || (cab ? (o.cab || C.accent1) : (i % 2 ? C.background1 : C.background2)) },
        line: { color: "FFFFFF", width: 1 } });
      txt(s, c.t, { x: xx + 0.07, y: yy, w: larg[j] - 0.14, h, fontSize: c.fs || o.fs || 12,
        bold: cab || c.b, color: cab ? C.background1 : (c.cor || C.text1), valign: "middle",
        align: c.al || (o.al ? o.al[j] : (j === 0 ? "left" : "center")) });
      xx += larg[j];
    });
    yy += h;
  });
}
function fmt(v) { return (v > 0 ? "+" : "") + v.toFixed(1).replace(".", ",") + " p.p."; }
const br = (v, n = 1) => v.toFixed(n).replace(".", ",");

// divisor de parte: painel na cor da parte, com número, pergunta, tópicos e trilha das três partes
function divisor(parte, titulo, pergunta, topicos, quem, tempo, fala) {
  const p = PARTE[parte];
  const s = novo("livre", titulo, quem, tempo, fala);
  card(s, 0.5, 0.85, 9.0, 5.85, p.cor);
  txt(s, p.n, { x: 0.85, y: 0.95, w: 2.0, h: 1.55, fontSize: 76, bold: true, color: C.background1, valign: "middle" });
  txt(s, titulo, { x: 2.9, y: 1.15, w: 6.3, h: 0.7, fontSize: 32, bold: true, color: C.background1, valign: "middle" });
  txt(s, pergunta, { x: 2.9, y: 1.85, w: 6.3, h: 0.55, fontSize: 18, italic: true, color: C.background1, valign: "middle" });
  txt(s, topicos.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < topicos.length - 1 } })),
    { x: 0.95, y: 2.8, w: 8.1, h: 2.4, fontSize: 17, color: C.background1, paraSpaceAfter: 6 });
  txt(s, "Apresenta: " + quem, { x: 0.95, y: 5.25, w: 5, h: 0.35, fontSize: 14, bold: true, color: C.background1 });
  [["rev", "Revisão"], ["apl", "Aplicação"], ["art", "A fórmula"], ["res", "Resultados"]].forEach(([k, r], i) => {
    const x = 0.95 + i * 2.05, ativo = k === parte;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 5.8, w: 1.9, h: 0.55, rectRadius: 0.08,
      fill: { color: ativo ? C.background1 : p.cor }, line: { color: C.background1, width: 1.25 } });
    txt(s, `${i + 1}  ${r}`, { x, y: 5.8, w: 1.9, h: 0.55, fontSize: 13, bold: true,
      color: ativo ? p.cor : C.background1, align: "center", valign: "middle" });
  });
  return s;
}

// ======================================================================================
// ABERTURA (P1)
// ======================================================================================
sec("Abertura");
{
  const s = novo("capa", "Capa", P1, "0:30",
    "Boa tarde, pessoal. Meu nome é Júlio, e comigo estão Beatriz e Kamilla. O nosso trabalho parte de uma " +
    "pergunta que parece simples: quando a gente 'melhora' uma imagem antes de entregar para uma rede neural, a " +
    "rede acerta mais? Nos próximos trinta minutos, vamos apresentar as três entregas da disciplina, a revisão " +
    "sistemática, a aplicação e o artigo, e mostrar por que a resposta, quase sempre, é não.");
  s.addText("Quando melhorar piora", { placeholder: "title" });
  s.addText("Pré-processamento, espectro de Fourier e o acerto de redes neurais", { placeholder: "body" });
  [["cao_original.png", "original"], ["cao_unsharp_3.png", "mais nítida"], ["cao_gauss_1.png", "suavizada"],
    ["cao_gauss_3.png", "muito suavizada"]].forEach(([f, r], i) => {
    const x = 0.95 + i * 2.1;
    img(s, FIG(f), x, 3.0, 1.9, 1.9, `Cachorro: ${r}`);
    txt(s, r, { x, y: 4.95, w: 1.9, h: 0.3, fontSize: 13, color: C.accent4, align: "center" });
  });
  txt(s, "Beatriz Almeida Felicio · Júlio Cesar Alves Pereira · Kamilla Jordana R. de Moura",
    { x: 0.5, y: 5.5, w: 9, h: 0.35, fontSize: 15, bold: true, color: C.text2, align: "center" });
  txt(s, "Processamento Digital de Imagens · Instituto de Informática - UFG · 2026",
    { x: 0.5, y: 5.88, w: 9, h: 0.35, fontSize: 13, color: C.accent4, align: "center" });
}
{
  const s = novo("ab", "O problema: \"melhorar\" a imagem antes da rede", P1, "0:50",
    "Em muitos sistemas de visão computacional, a foto passa por uma etapa de 'melhoria' antes de chegar na " +
    "rede: tira ruído, deixa mais nítida, aumenta o contraste, comprime para mandar pela internet. Pensem num " +
    "aplicativo que reconhece plantas, numa câmera de segurança que comprime o vídeo, num sistema médico que " +
    "realça o contraste do exame antes de classificar. A suposição é que, se a imagem fica melhor para o nosso " +
    "olho, ela fica melhor para a rede. Parece óbvio, mas quase ninguém testa isso de forma sistemática.");
  [["1", "Foto", "a câmera captura a imagem", C.accent4], ["2", "\"Melhorar\"", "tirar ruído, deixar nítida, mais contraste, comprimir", C.accent1],
    ["3", "Rede neural", "classifica a imagem", C.text2], ["4", "\"Cachorro\"", "acertou ou errou?", C.accent3]].forEach(([n, t, d, cor], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.6, 2.0, 2.3);
    circulo(s, x + 0.7, 1.8, 0.6, cor, n, 20);
    txt(s, t, { x: x + 0.1, y: 2.55, w: 1.8, h: 0.4, fontSize: 18, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x: x + 0.15, y: 2.95, w: 1.7, h: 0.9, fontSize: 13, align: "center" });
    if (i < 3) seta(s, x + 2.02, 2.6);
  });
  card(s, 0.5, 4.2, 9.0, 2.45, C.text2);
  txt(s, "Se a imagem fica melhor para nós, ela fica melhor para a rede?",
    { x: 0.8, y: 4.35, w: 8.4, h: 0.9, fontSize: 24, bold: true, color: C.background1, align: "center", valign: "middle" });
  txt(s, "Suposição comum em pipelines de visão, raramente testada: uma imagem com menos ruído, mais nitidez ou mais contraste seria uma entrada melhor para a rede.",
    { x: 0.9, y: 5.3, w: 8.2, h: 1.1, fontSize: 15, color: C.background1, align: "center" });
}
{
  const s = novo("ab", "Um exemplo vale mais que mil números", P1, "1:00",
    "Antes da teoria, um exemplo. É a mesma foto com doses crescentes de desfoque, em cima, e de nitidez, embaixo. " +
    "Embaixo de cada uma está quanto a acurácia mudou, na média de sete redes, nas cinquenta mil imagens do " +
    "ImageNet. p.p. quer dizer pontos percentuais: menos 5,5 p.p. significa que, a cada cem imagens, umas cinco " +
    "que a rede acertava passam a errar. Olhem a segunda foto de cima, com sigma 0,5: dá para ver diferença? Quase " +
    "nada, e ela já custa meio ponto. Com sigma 1, que ainda parece a mesma foto, são 5,5 pontos. E a nitidez forte, " +
    "que a gente acharia 'melhor', também atrapalha.");
  const A = DADOS.amostras_inet;
  const lin1 = [["cao_original.png", "original", null], ["cao_gauss_0.5.png", "σ = 0,5", A["gauss_0.5"]],
    ["cao_gauss_1.png", "σ = 1", A["gauss_1"]], ["cao_gauss_2.png", "σ = 2", A["gauss_2"]], ["cao_gauss_3.png", "σ = 3", A["gauss_3"]]];
  const lin2 = [["cao_original.png", "original", null], ["cao_unsharp_0.3.png", "força 0,3", A["unsharp_0.3"]],
    ["cao_unsharp_1.png", "força 1", A["unsharp_1"]], ["cao_unsharp_3.png", "força 3", A["unsharp_3"]]];
  txt(s, "Desfoque gaussiano", { x: X0, y: 1.42, w: 4, h: 0.3, fontSize: 15, bold: true, color: C.accent1 });
  lin1.forEach(([f, r, v], i) => {
    const x = 0.5 + i * 1.82;
    img(s, FIG(f), x, 1.77, 1.64, 1.64, `Desfoque ${r}`);
    txt(s, r, { x, y: 3.44, w: 1.64, h: 0.25, fontSize: 12, color: C.accent4, align: "center" });
    if (v !== null) txt(s, fmt(v), { x, y: 3.67, w: 1.64, h: 0.3, fontSize: 15, bold: true, color: C.accent2, align: "center" });
  });
  txt(s, "Aguçamento (unsharp masking)", { x: X0, y: 4.07, w: 5, h: 0.3, fontSize: 15, bold: true, color: C.accent1 });
  lin2.forEach(([f, r, v], i) => {
    const x = 0.5 + i * 1.82;
    img(s, FIG(f), x, 4.42, 1.64, 1.64, `Aguçamento ${r}`);
    txt(s, r, { x, y: 6.09, w: 1.64, h: 0.25, fontSize: 12, color: C.accent4, align: "center" });
    if (v !== null) txt(s, fmt(v), { x, y: 6.32, w: 1.64, h: 0.3, fontSize: 15, bold: true, color: C.accent2, align: "center" });
  });
  card(s, 7.85, 4.42, 1.65, 2.25);
  txt(s, "Variação de acerto, média de 7 redes, 50 mil imagens. −5,5 p.p.: a cada 100 imagens, ~5 a mais erradas.",
    { x: 7.95, y: 4.52, w: 1.45, h: 2.05, fontSize: 12, color: C.text2 });
}
{
  const s = novo("ab", "Três entregas, uma linha de raciocínio", P1, "0:40",
    "A apresentação segue a ordem em que o trabalho foi feito, e cada entrega tem uma cor. Em azul, a revisão " +
    "sistemática: o que a literatura já sabia e onde estavam as lacunas, que eu apresento. Em verde, a aplicação: o " +
    "laboratório que construímos para medir o efeito de cada técnica. Em laranja, o artigo, com a fórmula que propomos " +
    "para prever o dano. Beatriz apresenta a aplicação e a fórmula, e Kamilla fecha com os resultados de tudo. A " +
    "revisão gerou as hipóteses, a aplicação as testou e o artigo transformou os resultados numa ferramenta.");
  [["1", "Revisão sistemática", "O que a literatura já sabe?", ["29 estudos analisados", "4 perguntas de pesquisa", "4 lacunas → 7 hipóteses"], P1, C.accent1],
    ["2", "Aplicação", "O que acontece de verdade?", ["14 técnicas, 106 doses", "12 redes, 3 bases", "50 mil imagens do ImageNet"], P2, C.accent3],
    ["3", "Artigo", "Dá para prever o dano?", ["uma fórmula nova: o IRE", "dose segura sem rodar a rede", "formato IEEE"], P2 + " e " + P3, C.accent2]].forEach(([n, t, q, it, quem, cor], i) => {
    const x = 0.5 + i * 3.07;
    card(s, x, 1.55, 2.85, 4.55, cor);
    txt(s, n, { x: x + 0.2, y: 1.65, w: 1, h: 0.8, fontSize: 40, bold: true, color: C.background1 });
    txt(s, t, { x: x + 0.2, y: 2.45, w: 2.55, h: 0.45, fontSize: 17, bold: true, color: C.background1 });
    txt(s, q, { x: x + 0.2, y: 2.9, w: 2.5, h: 0.65, fontSize: 15, italic: true, color: C.background1 });
    txt(s, it.map((t1, k) => ({ text: t1, options: { bullet: true, breakLine: k < it.length - 1 } })),
      { x: x + 0.2, y: 3.65, w: 2.5, h: 1.6, fontSize: 13, color: C.background1, paraSpaceAfter: 4 });
    txt(s, quem, { x: x + 0.2, y: 5.55, w: 2.5, h: 0.4, fontSize: 14, bold: true, color: C.background1 });
  });
  mensagem(s, "Júlio: revisão   ·   Beatriz: aplicação e fórmula   ·   Kamilla: resultados e conclusão", 6.25, 0.45);
}
// ======================================================================================
// PARTE 1 — REVISÃO SISTEMÁTICA (P1)
// ======================================================================================
sec("Parte 1 — Revisão sistemática");
divisor("rev", "Revisão sistemática", "O que a literatura já sabia, e o que faltava?",
  ["Protocolo: escopo, string de busca, bases e critérios", "Os 29 estudos: seleção, perfil e qualidade",
    "Respostas às 4 perguntas de pesquisa", "As lacunas que viraram as nossas hipóteses"], P1, "0:20",
  "Começando pela primeira entrega, a revisão sistemática da literatura. Vou mostrar como buscamos, o que " +
  "encontramos, as respostas às quatro perguntas de pesquisa e as lacunas que deram origem às nossas hipóteses.");
{
  const s = novo("rev", "Protocolo: uma busca com regras fixas", P1, "1:00",
    "Uma revisão sistemática é uma busca com regras definidas antes, para não escolher só os artigos que " +
    "confirmam o que a gente acha. Delimitamos o escopo com o PICOC: população, intervenção, comparação, desfecho " +
    "e contexto. A string de busca tem três blocos ligados por AND: redes neurais, técnicas de pré-processamento " +
    "e o efeito na classificação ou no espectro. Buscamos em sete bases. Incluímos estudos a partir de 2015, em " +
    "inglês ou português, que medissem o efeito na acurácia; excluímos duplicatas, trabalhos só de detecção ou " +
    "segmentação, ataques adversariais e estudos sem números. Pré-prints muito citados entraram como exceção controlada.");
  txt(s, "Escopo (PICOC)", { x: X0, y: 1.42, w: 4, h: 0.32, fontSize: 15, bold: true, color: C.accent1 });
  [["P", "População", "redes já treinadas, só inferência"], ["I", "Intervenção", "técnicas de \"melhoria\" da imagem"],
    ["C", "Comparação", "original × processada"], ["O", "Desfecho", "acurácia e energia espectral"],
    ["C", "Contexto", "pré-processamento antes da rede"]].forEach(([l, t, d], i) => {
    const y = 1.8 + i * 0.58;
    circulo(s, 0.5, y, 0.44, C.accent1, l, 15);
    txt(s, [{ text: t + ": ", options: { bold: true, color: C.text2 } }, { text: d, options: {} }],
      { x: 1.05, y, w: 3.5, h: 0.46, fontSize: 13, valign: "middle" });
  });
  card(s, 0.5, 4.8, 4.1, 1.85, C.text2);
  txt(s, [{ text: "String de busca", options: { bold: true, breakLine: true } },
    { text: "(CNN OR deep neural network …)", options: { breakLine: true } },
    { text: "AND (denoising OR CLAHE OR sharpening OR blurring OR super-resolution …)", options: { breakLine: true } },
    { text: "AND (high-frequency OR spectral energy OR classification accuracy …)", options: {} }],
    { x: 0.65, y: 4.9, w: 3.85, h: 1.7, fontSize: 11, fontFace: "Courier New", color: C.background1, paraSpaceAfter: 3 });
  txt(s, "Bases", { x: 4.85, y: 1.42, w: 4, h: 0.32, fontSize: 15, bold: true, color: C.accent1 });
  card(s, 4.85, 1.8, 4.65, 1.25);
  txt(s, "ACM · arXiv · Google Scholar · IEEE Xplore · ScienceDirect · Scopus · SpringerLink (busca em setembro de 2026)",
    { x: 5.0, y: 1.85, w: 4.4, h: 1.15, fontSize: 13, valign: "middle" });
  txt(s, "Critérios", { x: 4.85, y: 3.2, w: 4, h: 0.32, fontSize: 15, bold: true, color: C.accent1 });
  card(s, 4.85, 3.55, 2.25, 3.1);
  txt(s, [{ text: "Inclusão", options: { bold: true, color: C.accent3, breakLine: true } },
    { text: "desde 2015", options: { bullet: true, breakLine: true } }, { text: "inglês ou português", options: { bullet: true, breakLine: true } },
    { text: "revisado por pares*", options: { bullet: true, breakLine: true } }, { text: "mede o efeito na acurácia", options: { bullet: true } }],
    { x: 4.95, y: 3.65, w: 2.1, h: 2.9, fontSize: 12, paraSpaceAfter: 3 });
  card(s, 7.25, 3.55, 2.25, 3.1);
  txt(s, [{ text: "Exclusão", options: { bold: true, color: C.accent2, breakLine: true } },
    { text: "duplicatas", options: { bullet: true, breakLine: true } }, { text: "só detecção ou segmentação", options: { bullet: true, breakLine: true } },
    { text: "ataques adversariais", options: { bullet: true, breakLine: true } }, { text: "sem avaliação numérica", options: { bullet: true } }],
    { x: 7.35, y: 3.65, w: 2.1, h: 2.9, fontSize: 12, paraSpaceAfter: 3 });
}
{
  const s = novo("rev", "Seleção: de 76 estudos para 29", P1, "0:50",
    "Vieram setenta e seis estudos, quase todos do arXiv e do IEEE Xplore: essa área publica muito em pré-prints " +
    "e em conferências como CVPR e NeurIPS. Depois da triagem e da leitura integral, ficaram vinte e nove estudos, e " +
    "vinte deles passaram por um formulário estruturado de extração de dados. À direita, o perfil desses vinte: a " +
    "maioria relata efeito misto, ou seja, a técnica ajuda em algumas condições e atrapalha em outras; cinco relatam " +
    "só piora e apenas um relata melhora. A maior parte é de 2019 a 2021.");
  [[76, "importados", "arXiv 36 · IEEE 38 · Scholar 2", C.accent1], [34, "lidos na íntegra", "5 excluídos na leitura", C.accent1],
    [29, "incluídos", "28 empíricos + 1 teórico", C.accent2], [20, "extração formal", "formulário + qualidade", C.accent3]].forEach(([n, t, d, cor], i) => {
    const y = 1.55 + i * 1.18, w = 2.5 * n / 76, cx = 1.75;
    s.addShape(pres.shapes.RECTANGLE, { x: cx - w / 2, y, w, h: 0.9, fill: { color: cor }, line: { color: cor } });
    txt(s, String(n), { x: cx - w / 2, y, w, h: 0.9, fontSize: 24, bold: true, color: C.background1, align: "center", valign: "middle" });
    txt(s, t, { x: 3.1, y: y + 0.05, w: 1.9, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
    txt(s, d, { x: 3.1, y: y + 0.45, w: 1.9, h: 0.4, fontSize: 11, color: C.accent4 });
  });
  txt(s, "Perfil dos 20 estudos com extração formal", { x: 5.1, y: 1.42, w: 4.4, h: 0.32, fontSize: 14, bold: true, color: C.accent1 });
  img(s, FIG("r_corpus.png"), 5.05, 1.8, 4.45, 2.4, "Efeito relatado e ano de publicação");
  card(s, 5.1, 4.4, 4.4, 1.6);
  txt(s, "17 dos 20 avaliam a técnica em várias intensidades, mas sempre pelo parâmetro do algoritmo (σ, qualidade…), nunca pelo que acontece com a imagem.",
    { x: 5.25, y: 4.5, w: 4.1, h: 1.4, fontSize: 13 });
  mensagem(s, "A maioria relata efeito misto: ajuda em umas condições, atrapalha em outras.", 6.2, 0.5);
}
{
  const s = novo("rev", "Qualidade: forte em números, fraca em espectro", P1, "0:40",
    "Também avaliamos a qualidade de cada estudo com seis perguntas. Todos reportam números e propõem um " +
    "mecanismo. Mas só doze fazem análise no domínio da frequência, e só metade disponibiliza código ou dados. " +
    "Ou seja: muita gente fala que o problema é a alta frequência, mas pouca gente mede isso de fato.");
  img(s, FIG("r_qualidade.png"), 0.4, 1.45, 5.9, 4.6, "Instrumento de qualidade: respostas Sim, Parcial e Não");
  card(s, 6.5, 1.55, 3.0, 2.2);
  txt(s, "12 de 20", { x: 6.6, y: 1.65, w: 2.8, h: 0.7, fontSize: 32, bold: true, color: C.accent2, align: "center" });
  txt(s, "analisam de fato o espectro, embora quase todos citem a \"alta frequência\" como causa",
    { x: 6.65, y: 2.4, w: 2.7, h: 1.3, fontSize: 13, align: "center" });
  card(s, 6.5, 3.95, 3.0, 2.1);
  txt(s, "10 de 20", { x: 6.6, y: 4.05, w: 2.8, h: 0.7, fontSize: 32, bold: true, color: C.accent4, align: "center" });
  txt(s, "disponibilizam código ou dados", { x: 6.65, y: 4.8, w: 2.7, h: 1.1, fontSize: 13, align: "center" });
  mensagem(s, "A hipótese espectral é muito citada, mas pouco medida.", 6.2, 0.5);
}
{
  const s = novo("rev", "Desmistificando: o que é frequência numa imagem", P1, "1:10",
    "Para entender as respostas da literatura, precisamos de um conceito: frequência. Toda imagem pode ser " +
    "escrita como uma soma de ondas, como uma música é uma soma de notas graves e agudas. As frequências baixas, " +
    "os graves, guardam as formas e as manchas grandes. As altas, os agudos, guardam bordas, pelos e texturas. Um " +
    "jeito prático de sentir isso: se você aperta os olhos olhando a foto, ela fica borrada, mas você ainda " +
    "reconhece o cachorro; isso são as baixas. O espectro de Fourier, à direita, mostra quanto de cada frequência a " +
    "imagem tem: o centro são as baixas, as bordas são as altas. Desfocar é tirar os agudos, aguçar é aumentá-los, " +
    "comprimir é jogar fora os que o olho não nota.");
  [["freq_cinza.png", "Imagem", "= baixas + altas"], ["freq_baixa.png", "Frequências baixas", "formas, manchas"],
    ["freq_alta.png", "Frequências altas", "bordas, pelos, textura"], ["freq_espectro.png", "Espectro de Fourier", "centro = baixas"]].forEach(([f, t, d], i) => {
    const x = 0.5 + i * 2.3;
    img(s, FIG(f), x, 1.5, 2.1, 2.1, t);
    txt(s, t, { x, y: 3.67, w: 2.1, h: 0.32, fontSize: 15, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x, y: 3.99, w: 2.1, h: 0.3, fontSize: 13, color: C.accent4, align: "center" });
  });
  [["Desfocar", "tira os agudos", C.accent2], ["Aguçar", "aumenta os agudos", C.accent3], ["Comprimir", "joga fora o que o olho não nota", C.accent6]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 4.5, 2.85, 1.35);
    txt(s, t, { x: x + 0.15, y: 4.58, w: 2.55, h: 0.45, fontSize: 18, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 5.05, w: 2.55, h: 0.7, fontSize: 14 });
  });
  mensagem(s, "Como numa música: graves = formas; agudos = detalhes.", 6.05, 0.6);
}
{
  const s = novo("rev", "QP1: as técnicas pioram a rede?  Sim", P1, "0:50",
    "Primeira pergunta: as técnicas pioram a rede? Sim, e de forma consistente, mas com magnitudes muito " +
    "diferentes conforme o protocolo. O desfoque derrubou o top-5 da VGG-16 de 91 para 61%, e para 17% com desfoque " +
    "forte. Um removedor de ruído aplicado em imagens limpas tirou 18 pontos de uma Inception. Um filtro passa-baixa " +
    "só no teste levou o CIFAR-10 de 93 para 27%. E repare na última linha: o CLAHE, uma equalização local, aparece " +
    "como a única técnica que melhorava um pouco. Guardem esse resultado, porque a aplicação vai testá-lo.");
  grade(s, 0.5, 1.5, [3.0, 2.6, 3.4], 0.6, [
    ["Técnica (estudo)", "Modelo / dados", "Efeito relatado"],
    ["Desfoque, raio 8 (Vasiljevic et al.)", "VGG-16 / ImageNet", "top-5: 90,9% → 61,0%"],
    ["Gaussiano, σ = 8 (Vasiljevic et al.)", "VGG-16 / ImageNet", "top-5: 90,9% → 17,4%"],
    ["Autoencoder que tira ruído (Liao et al.)", "Inception-v3 / ImageNet", "76,7% → 58,3%"],
    ["Non-Local Means (Hendrycks e Dietterich)", "ResNet-50 / ImageNet-C", "erro médio: 76,7% → 82,1%"],
    ["Passa-baixa só no teste (Ortiz-Jiménez et al.)", "CIFAR-10", "≈ 93% → 27,5%"],
    [{ t: "CLAHE (Hendrycks e Dietterich)", b: true }, "ResNet-50 / ImageNet", { t: "erro: 23,87% → 23,55% (melhora)", b: true, cor: C.accent3 }],
  ], { fs: 12 });
  mensagem(s, "Piora é a regra, com magnitude que depende do protocolo. Exceção citada: o CLAHE.", 5.95, 0.6);
}
{
  const s = novo("rev", "QP2 e QP3: por que piora, e dá para medir?", P1, "0:50",
    "Segunda pergunta: por quê? A literatura propõe quatro mecanismos que se complementam: a técnica remove a alta " +
    "frequência que a rede usa como pista; destrói a textura, e redes treinadas no ImageNet são viciadas em textura; " +
    "a imagem processada cai numa região que a rede nunca viu, o que se chama mudança de domínio; e um erro pequeno " +
    "na entrada cresce camada a camada. Terceira pergunta: dá para medir em números? Quase nada. Só um estudo, o de " +
    "Yin e colegas, relaciona o espectro à queda de forma quantitativa, e ninguém construiu uma curva de dose para " +
    "as técnicas de melhoria.");
  txt(s, "QP2: quatro mecanismos", { x: X0, y: 1.42, w: 4.4, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  [["Alta frequência", "a técnica remove pistas finas que a rede usa"], ["Textura", "redes do ImageNet decidem muito pela textura"],
    ["Mudança de domínio", "a imagem cai onde a rede nunca treinou"], ["Erro que cresce", "resíduo pequeno vira grande nas camadas"]].forEach(([t, d], i) => {
    const y = 1.85 + i * 1.07;
    card(s, 0.5, y, 4.4, 0.95);
    circulo(s, 0.62, y + 0.2, 0.55, C.accent1, String(i + 1), 16);
    txt(s, t, { x: 1.3, y: y + 0.08, w: 3.5, h: 0.4, fontSize: 15, bold: true, color: C.text2 });
    txt(s, d, { x: 1.3, y: y + 0.47, w: 3.5, h: 0.42, fontSize: 12 });
  });
  txt(s, "QP3: relação quantitativa", { x: 5.1, y: 1.42, w: 4.4, h: 0.35, fontSize: 16, bold: true, color: C.accent2 });
  card(s, 5.1, 1.85, 4.4, 4.13, C.accent2);
  txt(s, "1", { x: 5.25, y: 1.95, w: 1.2, h: 1.1, fontSize: 60, bold: true, color: C.background1 });
  txt(s, "único estudo mede, em números, a relação entre o espectro e a queda (Yin et al., 2019)",
    { x: 6.4, y: 2.05, w: 3.0, h: 1.1, fontSize: 14, bold: true, color: C.background1 });
  txt(s, [{ text: "Nenhuma curva de dose para técnicas de melhoria", options: { bullet: true, breakLine: true } },
    { text: "A energia removida explica só parte do dano", options: { bullet: true, breakLine: true } },
    { text: "Depende dos dados de treino e do protocolo", options: { bullet: true } }],
    { x: 5.3, y: 3.4, w: 4.05, h: 2.4, fontSize: 14, color: C.background1, paraSpaceAfter: 8 });
  mensagem(s, "Explicações não faltam. Falta uma régua para medir o dano antes de testar.", 6.12, 0.55);
}
{
  const s = novo("rev", "QP4: quando o pré-processamento ajuda", P1, "0:40",
    "Quarta pergunta: quando o pré-processamento ajuda? A literatura aponta seis situações. O critério que une " +
    "todas é: ajuda quando redistribui a informação e atrapalha quando descarta. Por exemplo, quando a imagem está " +
    "realmente degradada, ou quando a versão filtrada entra como informação extra, e não no lugar da original.");
  [["Redistribui em vez de descartar", "CLAHE: erro 23,87% → 23,55%"], ["Imagem realmente degradada", "VGG-16: 94,6% → 97,0% com filtro casado ao ruído"],
    ["Filtrada como canal extra", "melhora em todas as degradações testadas"], ["Usada no treino, não no teste", "erro de corrupção 28,4% → 26,3%"],
    ["Descarte seletivo e adaptativo", "limiar wavelet: custo < 2 p.p."], ["Banda sem informação útil", "MNIST com passa-baixa: perda nula"]].forEach(([t, d], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.5 + Math.floor(i / 2) * 1.45;
    card(s, x, y, 4.4, 1.28);
    txt(s, t, { x: x + 0.18, y: y + 0.12, w: 4.05, h: 0.45, fontSize: 15, bold: true, color: C.accent3 });
    txt(s, d, { x: x + 0.18, y: y + 0.6, w: 4.05, h: 0.6, fontSize: 13 });
  });
  mensagem(s, "Regra geral da literatura: redistribuir ajuda, descartar atrapalha.", 5.95, 0.6);
}
{
  const s = novo("rev", "Quatro lacunas, sete hipóteses", P1, "0:50",
    "Em resumo, a revisão mostrou quatro lacunas. Equalização, aguçamento e super-resolução quase não foram " +
    "testados. A dose é sempre medida pelo botão do algoritmo, e não pelo que acontece com a imagem. Ninguém " +
    "separa a rede 'estranhar' a imagem da informação ter sido de fato perdida. E a explicação espectral fica só " +
    "no discurso. Dessas lacunas saíram sete hipóteses, que estão aqui à direita. Para testá-las, construímos a " +
    "aplicação, que Beatriz vai mostrar agora.");
  [["Técnicas pouco testadas", "equalização, aguçamento, super-resolução"], ["Dose pelo \"botão\"", "σ, qualidade… não comparáveis"],
    ["Estranhar × perder", "domínio ou informação perdida?"], ["Espectro só no discurso", "hipótese qualitativa"]].forEach(([t, d], i) => {
    const y = 1.5 + i * 1.12;
    card(s, 0.5, y, 4.0, 0.98);
    txt(s, t, { x: 0.65, y: y + 0.08, w: 3.7, h: 0.4, fontSize: 15, bold: true, color: C.accent2 });
    txt(s, d, { x: 0.65, y: y + 0.5, w: 3.7, h: 0.4, fontSize: 12 });
  });
  seta(s, 4.6, 3.2, 0.4, 0.5);
  card(s, 5.1, 1.5, 4.4, 4.36, C.accent1);
  txt(s, "Hipóteses", { x: 5.3, y: 1.6, w: 4, h: 0.4, fontSize: 17, bold: true, color: C.background1 });
  txt(s, [["H1", "as técnicas pioram, mais quanto maior a dose"], ["H2", "medir a dose no espectro prevê melhor que o parâmetro"],
    ["H3", "a frequência importante depende da resolução e da rede"], ["H4", "desfoque/aguçamento: estranhamento; JPEG/mediana: perda"],
    ["H5", "a fase (estrutura) melhora a previsão"], ["H6", "existe uma faixa em que a imagem melhora sem custo"],
    ["H7", "uma fórmula prevê técnicas nunca vistas"]].map(([h, d], i, a) => [
    { text: h + "  ", options: { bold: true } }, { text: d, options: { breakLine: i < a.length - 1 } }]).flat(),
    { x: 5.3, y: 2.05, w: 4.05, h: 3.75, fontSize: 13, color: C.background1, paraSpaceAfter: 5 });
  mensagem(s, "Cada lacuna virou uma hipótese, testada na aplicação.", 6.05, 0.6);
}
// ======================================================================================
// PARTE 2 — APLICAÇÃO (P2)
// ======================================================================================
sec("Parte 2 — Aplicação");
divisor("apl", "Aplicação", "O que acontece de verdade, técnica por técnica?",
  ["Como o sistema funciona: os cinco experimentos", "O tamanho do experimento: técnicas, redes e bases",
    "Técnicas implementadas do zero, e conferidas", "Tudo reproduzível (os resultados ficam para a parte 4)"], P2, "0:20",
  "Valeu, Júlio. Meu nome é Beatriz e vou mostrar a segunda entrega, a aplicação: como ela funciona, o tamanho " +
  "do experimento e como garantimos que as técnicas estavam certas. Depois sigo com a fórmula do artigo, e os " +
  "resultados ficam com Kamilla, no final.");
{
  const s = novo("apl", "Como a aplicação funciona: cinco experimentos", P2, "1:00",
    "Este é o fluxo da aplicação. Pegamos uma imagem limpa, aplicamos uma técnica numa certa dose, e medimos duas " +
    "coisas no par original e processada: o espectro de Fourier e a decisão da rede, que fica congelada, sem re-treino, " +
    "como no uso real. Isso é organizado em cinco experimentos. O E0 confere as implementações. O E1 é um oráculo: " +
    "filtros de laboratório que tiram uma única faixa de frequência, para ver qual importa. O E2 é o principal: dose e " +
    "resposta de cada técnica. O E3 testa se o dano é previsível e calibra a fórmula. E o E4 re-treina a rede para " +
    "separar estranhamento de informação perdida. Um detalhe importante: as mesmas imagens passam por todas as " +
    "técnicas e redes, o que se chama desenho pareado.");
  img(s, FIG("pipeline.png"), 0.5, 1.45, 9.0, 2.35, "Fluxo da aplicação");
  [["E0", "Validação", "do zero × bibliotecas"], ["E1", "Oráculo", "tira 1 faixa de frequência"], ["E2", "Dose–resposta", "o experimento principal"],
    ["E3", "Previsibilidade", "calibra a fórmula"], ["E4", "Adaptação", "re-treina a rede"]].forEach(([e, t, d], i) => {
    const x = 0.5 + i * 1.82;
    card(s, x, 4.0, 1.7, 1.95);
    circulo(s, x + 0.55, 4.1, 0.6, C.accent3, e, 14);
    txt(s, t, { x: x + 0.05, y: 4.78, w: 1.6, h: 0.4, fontSize: 14, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x: x + 0.1, y: 5.18, w: 1.5, h: 0.7, fontSize: 12, align: "center" });
  });
  mensagem(s, "Desenho pareado: as mesmas imagens passam por todas as técnicas e por todas as redes.", 6.12, 0.55);
}
{
  const s = novo("apl", "O tamanho do experimento", P2, "0:50",
    "Em números: catorze técnicas clássicas, das cinco famílias que vimos na disciplina, em cento e seis doses, mais " +
    "seis técnicas novas, escolhidas depois, só para validar a fórmula. Doze redes já treinadas: dez CNNs e dois " +
    "transformers, o ViT e o Swin. Três bases: CIFAR-10, com imagens de 32 pixels, Imagenette, com dez classes, e o " +
    "ImageNet completo. Nas bases menores, repetimos tudo com três sementes. Só no ImageNet foram mais de 37 milhões " +
    "de classificações, divididas em 80 fatias, rodando umas 8 horas em duas GPUs.");
  [["14", "técnicas"], ["106", "doses"], ["12", "redes"], ["37 mi", "classificações"]].forEach(([n, r], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.5, 2.1, 1.3, C.accent3);
    txt(s, n, { x, y: 1.52, w: 2.1, h: 0.8, fontSize: 34, bold: true, color: C.background1, align: "center", valign: "middle" });
    txt(s, r, { x, y: 2.3, w: 2.1, h: 0.4, fontSize: 14, color: C.background1, align: "center" });
  });
  grade(s, 0.5, 3.05, [2.2, 1.0, 1.5, 4.3], 0.48, [
    ["Base", "Imagem", "Imagens", "Redes"],
    ["CIFAR-10", "32 px", "2000 × 3", "ResNet-20/56, VGG-16, MobileNetV2, RepVGG"],
    ["Imagenette", "224 px", "2000 × 3", "ResNet-18/50, VGG-16, EffNet-B0, ConvNeXt, ViT, Swin"],
    ["ImageNet", "224 px", "50 000", "as mesmas 7"],
  ], { fs: 12, cab: C.accent3 });
  txt(s, [{ text: "Famílias: ", options: { bold: true, color: C.text2 } },
    { text: "suavizar (gaussiano, mediana, bilateral, Wiener) · aguçar (unsharp, laplaciano) · equalizar (global, CLAHE) · comprimir (JPEG 4:2:0 e 4:4:4) · reduzir e ampliar (bicúbica, ESPCN, FSRCNN)", options: {} }],
    { x: 0.5, y: 5.1, w: 9.0, h: 0.85, fontSize: 13 });
  mensagem(s, "+ 6 técnicas novas, escolhidas depois, só para validar a fórmula (filtro da média, Perona–Malik, gama, contraste, WebP, reamostragem).", 6.0, 0.7);
}
{
  const s = novo("apl", "Implementado do zero, e conferido", P2, "0:45",
    "Todas as técnicas foram implementadas do zero, em NumPy, como fizemos nas aulas, e comparadas com OpenCV, PIL e " +
    "SciPy em todas as doses. A diferença média ficou abaixo de dois níveis de cinza, numa escala de zero a 255. A " +
    "conferência encontrou problemas reais: o Wiener do SciPy deixava bordas escuras, o bilateral do OpenCV usa outra " +
    "distância de cor e fica mais fraco, o CLAHE em imagens pequenas ignora qualquer clip abaixo de dois, e uma única " +
    "imagem quase branca no ImageNet distorcia as médias. Implementar do zero foi o que revelou esses problemas.");
  grade(s, 0.5, 1.5, [2.95, 1.55, 1.2], 0.55, [
    ["Técnica", "Diferença média*", "PSNR mín."],
    ["Gaussiano, unsharp, laplaciano, mediana, Wiener", "0,00–0,10", "≥ 58 dB"], ["Equalização, CLAHE", "0,33", "52,9 dB"],
    ["Bilateral", "0,39", "47,4 dB"], ["Super-resolução", "0,73–0,78", "45,7 dB"], ["JPEG", "1,61–1,73", "37,1 dB"],
  ], { fs: 12, cab: C.accent3 });
  fonte(s, "* níveis de cinza (0–255), do zero × OpenCV/PIL/SciPy", 4.85);
  card(s, 6.45, 1.5, 3.05, 4.45);
  txt(s, "O que a conferência achou", { x: 6.6, y: 1.6, w: 2.8, h: 0.6, fontSize: 15, bold: true, color: C.accent2 });
  txt(s, [{ text: "Wiener (SciPy): bordas escuras", options: { bullet: true, breakLine: true } },
    { text: "Bilateral (OpenCV): filtro ~3,5 dB mais fraco", options: { bullet: true, breakLine: true } },
    { text: "CLAHE em 32 px: clip < 2 não muda nada", options: { bullet: true, breakLine: true } },
    { text: "1 imagem branca no ImageNet distorcia as médias", options: { bullet: true } }],
    { x: 6.6, y: 2.2, w: 2.8, h: 3.6, fontSize: 13, paraSpaceAfter: 8 });
  mensagem(s, "Implementar do zero não foi só exercício: foi o que revelou esses problemas.", 6.12, 0.55);
}
{
  const s = novo("apl", "Tudo reproduzível", P2, "0:35",
    "Por fim, tudo é reproduzível. Cada etapa é um comando; há 68 testes automáticos, um site com os resultados " +
    "interativos e um kit pronto para um estudo com pessoas, que ainda não aplicamos. O comando safe-dose calcula a dose " +
    "segura de uma técnica sem rodar a rede, que é justamente o que o artigo propõe. Com o laboratório montado, vamos à fórmula.");
  card(s, 0.5, 1.5, 5.3, 4.5, C.text2);
  txt(s, [{ text: "make setup && make download", options: { breakLine: true } }, { text: "make test && make verify", options: { breakLine: true } },
    { text: "make sweep DATASETS=imagenette", options: { breakLine: true } }, { text: "make report", options: { breakLine: true } },
    { text: " ", options: { breakLine: true } }, { text: "# dose segura sem rodar a rede", options: { color: "9FC3E7", breakLine: true } },
    { text: "make safe-dose T=gaussian \\", options: { breakLine: true } }, { text: "  M=cifar10_resnet20 TAU=0.01", options: {} }],
    { x: 0.75, y: 1.7, w: 4.9, h: 4.1, fontSize: 14, fontFace: "Courier New", color: C.background1, paraSpaceAfter: 4 });
  [["68", "testes automáticos"], ["1 site", "resultados interativos"], ["1 kit", "estudo com pessoas (pronto)"]].forEach(([n, d], i) => {
    const y = 1.5 + i * 1.55;
    card(s, 6.0, y, 3.5, 1.4);
    txt(s, n, { x: 6.1, y, w: 1.5, h: 1.4, fontSize: 28, bold: true, color: C.accent3, align: "center", valign: "middle" });
    txt(s, d, { x: 7.65, y, w: 1.75, h: 1.4, fontSize: 14, valign: "middle" });
  });
  mensagem(s, "Código, dados agregados, figuras e o site: github.com/beatrizalmeidaf/pdi", 6.12, 0.55);
}
// ======================================================================================
// PARTE 3 — ARTIGO: A FÓRMULA (P2)
// ======================================================================================
sec("Parte 3 — Artigo: a fórmula");
divisor("art", "Artigo: a fórmula", "Dá para prever o dano sem rodar a rede?",
  ["A tese e o que há de novo", "Por que o PSNR falha: mesmo PSNR, dano diferente",
    "A fórmula (IRE): como foi achada e o que significa", "Demonstrações numa foto de verdade"], P2, "0:20",
  "Seguindo para a terceira entrega, o artigo. Aqui vou mostrar a ideia central e a fórmula que propomos, com calma: " +
  "como chegamos nela, o que ela significa e uma demonstração numa foto de verdade.");
{
  const s = novo("art", "A tese do artigo e o que há de novo", P2, "0:50",
    "A tese do artigo cabe numa frase: a dose de um pré-processamento deve ser medida pelo que ele faz com a imagem, " +
    "e não pelo botão do algoritmo. Medindo assim, técnicas muito diferentes ficam na mesma régua, o dano vira previsível " +
    "e a previsão vira uma dose segura. A tabela compara com os trabalhos mais próximos: os estudos de qualidade medem " +
    "o dano, mas pelo parâmetro; os espectrais explicam a sensibilidade, mas não preveem uma técnica nova nem dão um " +
    "limite. O artigo está no formato do IEEE, pensado para o SIBGRAPI ou o BRACIS.");
  card(s, 0.5, 1.45, 9.0, 1.05, C.accent2);
  txt(s, "A dose deve ser medida no sinal, e não no parâmetro do algoritmo.",
    { x: 0.7, y: 1.45, w: 8.6, h: 1.05, fontSize: 21, bold: true, color: C.background1, align: "center", valign: "middle" });
  const v = { t: "sim", cor: C.accent3, b: true }, x_ = { t: "—", cor: C.accent4 }, p_ = { t: "parcial", cor: C.accent5, b: true, fs: 11 };
  grade(s, 0.5, 2.7, [3.0, 1.2, 1.2, 1.2, 1.2, 1.2], [0.62, 0.42, 0.42, 0.42, 0.42, 0.42, 0.48], [
    ["Trabalho", "Equaliza / aguça", "Dose no sinal", "Prevê técnica nova", "Dose segura", "Rede congelada"],
    ["Dodge e Karam (2016)", x_, x_, x_, x_, v], ["Vasiljevic et al. (2016)", x_, x_, x_, x_, v],
    ["ImageNet-C (2019)", p_, x_, x_, x_, v], ["Yin et al. (2019)", x_, v, x_, x_, p_], ["Chen et al. (2021)", x_, p_, x_, x_, x_],
    [{ t: "Este trabalho", b: true }, v, v, v, v, v],
  ], { fs: 12, cab: C.accent2 });
  fonte(s, "Formato IEEE (conferência), pensado para SIBGRAPI ou BRACIS", 5.9);
}
{
  const s = novo("art", "Por que não o PSNR? Mesmo PSNR, dano diferente", P2, "1:00",
    "Por que não usar simplesmente o PSNR, a métrica de diferença entre imagens que vimos na disciplina? Olhem estes " +
    "dois pares, com dados reais do ImageNet. À esquerda, uma equalização leve e um JPEG de qualidade 40 têm praticamente " +
    "o mesmo PSNR, cerca de 30,6 decibéis. Para o PSNR, estragaram a imagem igualmente. Mas a rede mudou de ideia em " +
    "quatro por cento das imagens com a equalização e em vinte e dois por cento com o JPEG: mais de cinco vezes. À " +
    "direita, aguçamento e bilateral, de novo com o mesmo PSNR, e o bilateral faz três vezes mais estrago. Agora olhem " +
    "a linha do IRE, a nossa fórmula: ela previu sete e vinte e dois por cento no primeiro par, seis e dezoito no " +
    "segundo. Ela acerta a ordem e quase acerta o valor. A pergunta é: o que ela vê que o PSNR não vê?");
  const D = DEMO.mesmo_psnr;
  const pares = [[["hist_eq@2", "Equalização (α 0,2)"], ["jpeg@10", "JPEG (qualidade 40)"]],
    [["unsharp@4", "Aguçamento (0,75)"], ["bilateral@4", "Bilateral (σs 3)"]]];
  pares.forEach((par, k) => {
    const x0 = 0.5 + k * 4.6;
    card(s, x0, 1.45, 4.4, 4.55);
    par.forEach(([c, nome], j) => {
      const x = x0 + 0.15 + j * 2.1, d = D[c];
      img(s, FIG(`demo_${c.replace("@", "_")}.png`), x, 1.55, 1.95, 1.95, nome);
      txt(s, nome, { x: x - 0.05, y: 3.55, w: 2.05, h: 0.3, fontSize: 12, bold: true, color: C.text2, align: "center" });
      txt(s, `PSNR ${br(d.psnr)} dB`, { x, y: 3.9, w: 1.95, h: 0.35, fontSize: 14, color: C.accent4, align: "center" });
      txt(s, `${br(d.flip)}%`, { x, y: 4.3, w: 1.95, h: 0.6, fontSize: 28, bold: true, color: d.flip > 15 ? C.accent2 : C.accent3, align: "center" });
      txt(s, "a rede mudou de ideia", { x, y: 4.88, w: 1.95, h: 0.3, fontSize: 11, color: C.accent4, align: "center" });
      txt(s, `IRE previu ${br(d.ire)}%`, { x, y: 5.3, w: 1.95, h: 0.4, fontSize: 14, bold: true, color: C.text2, align: "center" });
    });
  });
  mensagem(s, "O PSNR diz que são iguais; a rede discorda; o IRE acerta a diferença.", 6.12, 0.55);
}
{
  const s = novo("art", "Desmistificando: amplitude e fase", P2, "0:45",
    "A resposta passa por um conceito: cada onda de Fourier tem duas informações, a amplitude, que é quanto daquela " +
    "onda existe, e a fase, que é onde ela está posicionada. Um experimento clássico, de Oppenheim e Lim, de 1981: " +
    "pegamos a amplitude do cachorro e a fase da igreja. O resultado parece a igreja. O contrário parece o cachorro. Ou " +
    "seja, a estrutura da imagem mora na fase, e é isso que o PSNR não separa.");
  [["cao_original.png", "Cachorro"], ["igreja_original.png", "Igreja"]].forEach(([f, t], i) => {
    img(s, FIG(f), 0.5 + i * 2.0, 1.55, 1.8, 1.8, t);
    txt(s, t, { x: 0.5 + i * 2.0, y: 3.4, w: 1.8, h: 0.3, fontSize: 14, bold: true, color: C.text2, align: "center" });
  });
  seta(s, 4.45, 2.2, 0.5, 0.5);
  [["troca_amp_cao_fase_igreja.png", "amplitude do cachorro\n+ fase da igreja"], ["troca_amp_igreja_fase_cao.png", "amplitude da igreja\n+ fase do cachorro"]].forEach(([f, t], i) => {
    img(s, FIG(f), 5.2 + i * 2.2, 1.55, 1.8, 1.8, t);
    txt(s, t, { x: 5.05 + i * 2.2, y: 3.4, w: 2.1, h: 0.55, fontSize: 12, color: C.accent4, align: "center" });
  });
  [["Amplitude", "quanto de cada onda existe", C.accent1], ["Fase", "onde cada onda está: a estrutura", C.accent2]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 4.6;
    card(s, x, 4.15, 4.4, 1.15);
    txt(s, t, { x: x + 0.2, y: 4.23, w: 4.0, h: 0.4, fontSize: 18, bold: true, color: cor });
    txt(s, d, { x: x + 0.2, y: 4.65, w: 4.0, h: 0.5, fontSize: 15 });
  });
  card(s, 0.5, 5.5, 9.0, 1.15, C.accent2);
  txt(s, "A imagem com a fase da igreja vira igreja: a estrutura mora na fase.",
    { x: 0.7, y: 5.55, w: 8.6, h: 1.05, fontSize: 19, bold: true, color: C.background1, align: "center", valign: "middle" });
}
{
  const s = novo("art", "Como a fórmula foi achada", P2, "1:00",
    "Como chegamos na fórmula? Por tentativa e erro, mas com uma regra rígida: cada versão era testada prevendo uma " +
    "técnica que ela nunca tinha visto. Começamos pelo que a literatura sugeria, a energia que a técnica removeu em cada " +
    "frequência: explicava só 13 por cento. Deixar a resposta não linear ajudou pouco: 23. Olhando onde errava, vimos " +
    "que a equalização mexe em muita energia e quase não estraga, e o aguçamento acrescenta energia e também não. Faltava " +
    "a estrutura: quando acrescentamos a perda de fase, o acerto saltou para 85. Depois vimos que o JPEG era previsto " +
    "seis vezes menor do que era: faltava a cor. Com ela, 87. Também testamos ideias que não funcionaram, que estão à " +
    "direita, e mantivemos a forma mais simples que funcionou.");
  img(s, FIG("g_ablacao.png"), 0.4, 1.45, 5.3, 4.6, "R² ao adicionar cada ingrediente da fórmula");
  card(s, 5.9, 1.5, 3.6, 1.55, C.accent2);
  txt(s, "Regra do jogo", { x: 6.05, y: 1.57, w: 3.3, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "cada versão prevê uma técnica que nunca viu (deixa uma de fora)", { x: 6.05, y: 1.98, w: 3.35, h: 1.0, fontSize: 13, color: C.background1 });
  card(s, 5.9, 3.2, 3.6, 2.85);
  txt(s, "Tentado e descartado", { x: 6.05, y: 3.27, w: 3.3, h: 0.4, fontSize: 15, bold: true, color: C.accent4 });
  txt(s, [{ text: "confiança da rede: R² 0,22", options: { bullet: true, breakLine: true } },
    { text: "descontar a curva tonal: piorou", options: { bullet: true, breakLine: true } },
    { text: "separar amplitude e fase por banda: ganho mínimo", options: { bullet: true, breakLine: true } },
    { text: "calibrar só com filtros ideais: falha em 224 px", options: { bullet: true } }],
    { x: 6.05, y: 3.7, w: 3.35, h: 2.3, fontSize: 12, paraSpaceAfter: 5 });
  mensagem(s, "O salto veio da fase: 0,23 → 0,85. A cor corrigiu o JPEG (previsto/observado de 0,15 para ≈ 1).", 6.12, 0.55);
}
{
  const s = novo("art", "A fórmula, termo a termo", P2, "0:50",
    "Esta é a fórmula. O risco é uma soma de três partes. A primeira, em azul, é a energia da perturbação em cada anel " +
    "de frequência: quanto a técnica mexeu em cada faixa. A segunda, em verde, é o mesmo nos canais de cor. A terceira, " +
    "em laranja, é a perda de estrutura: um menos a coerência, que vale zero quando a fase continua igual e cresce " +
    "quando a estrutura deixa de bater. Os pesos w, c e u são aprendidos uma vez para cada rede, e formam o perfil de " +
    "vulnerabilidade dela: em quais faixas ela é sensível. E o expoente gama, menor que um, faz as primeiras mudanças " +
    "pesarem mais que as seguintes.");
  card(s, 0.5, 1.45, 9.0, 1.5, C.background2);
  txt(s, [
    { text: "Risco = ", options: { color: C.text2 } },
    { text: "Σ w·D", options: { color: C.accent1 } }, { text: "γ", options: { color: C.accent1, superscript: true } },
    { text: "  +  ", options: { color: C.text2 } },
    { text: "Σ c·D", options: { color: C.accent3 } }, { text: "cor", options: { color: C.accent3, subscript: true } },
    { text: "γ", options: { color: C.accent3, superscript: true } },
    { text: "  +  ", options: { color: C.text2 } },
    { text: "Σ u·(1 − ρ)", options: { color: C.accent2 } }, { text: "γ", options: { color: C.accent2, superscript: true } },
  ], { x: 0.6, y: 1.5, w: 8.8, h: 0.85, fontSize: 30, bold: true, align: "center", valign: "middle" });
  [["energia", 2.15, C.accent1], ["cor", 4.75, C.accent3], ["estrutura", 7.15, C.accent2]].forEach(([t, x, cor]) =>
    txt(s, t, { x, y: 2.38, w: 1.6, h: 0.4, fontSize: 14, bold: true, color: cor, align: "center" }));
  [["D", "energia que mudou em cada anel de frequência (luminância)", C.accent1],
    ["D cor", "o mesmo, nos canais de cor (Cb e Cr)", C.accent3],
    ["1 − ρ", "perda de coerência: 0 se a fase (estrutura) se mantém", C.accent2],
    ["w, c, u", "pesos ≥ 0 aprendidos por rede: o perfil de vulnerabilidade", C.text2],
    ["γ < 1", "as primeiras mudanças pesam mais que as seguintes", C.accent4],
    ["17 + 17 + 3", "anéis de energia, anéis de cor e 3 bandas de coerência", C.accent4]].forEach(([t, d, cor], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 3.15 + Math.floor(i / 2) * 1.0;
    card(s, x, y, 4.4, 0.88);
    txt(s, t, { x: x + 0.15, y, w: 1.25, h: 0.88, fontSize: 16, bold: true, color: cor, valign: "middle" });
    txt(s, d, { x: x + 1.4, y, w: 2.9, h: 0.88, fontSize: 12, valign: "middle" });
  });
  mensagem(s, "Não precisa rodar a rede: só compara a imagem antes e depois.", 6.2, 0.5);
}
{
  const s = novo("art", "De risco para probabilidade", P2, "0:40",
    "E como o risco vira uma probabilidade? Pela conta 1 menos e elevado a menos o risco. Pensem em andar na chuva: " +
    "cada gota é uma chance de se molhar, e a chance de continuar seco cai exponencialmente com o número de gotas. Aqui, " +
    "cada pedacinho de perturbação é uma chance de a rede mudar de ideia. Risco 0,01 dá um por cento; risco 1 dá 63. E " +
    "por que prever a mudança de ideia e não o erro? Porque uma imagem só passa de certa a errada se a decisão muda. " +
    "Então, se a chance de mudar for no máximo um por cento, a perda de acerto também será. Isso vira um orçamento.");
  img(s, FIG("d_risco_prob.png"), 0.4, 1.45, 5.5, 4.6, "Curva: risco para chance de a rede mudar de ideia");
  card(s, 6.1, 1.5, 3.4, 2.25, C.background2);
  txt(s, "Como andar na chuva", { x: 6.25, y: 1.58, w: 3.1, h: 0.4, fontSize: 16, bold: true, color: C.accent1 });
  txt(s, "cada gota é uma chance de se molhar; cada pedaço de perturbação, uma chance de a rede mudar de ideia",
    { x: 6.25, y: 2.0, w: 3.15, h: 1.65, fontSize: 13 });
  card(s, 6.1, 3.9, 3.4, 2.15, C.accent2);
  txt(s, "Orçamento", { x: 6.25, y: 3.98, w: 3.1, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "só muda de certa para errada quem muda de decisão: chance de mudar ≤ 1% → perda ≤ 1 p.p.",
    { x: 6.25, y: 4.4, w: 3.15, h: 1.55, fontSize: 13, color: C.background1 });
  mensagem(s, "P(mudar de ideia) = 1 − e^(−risco): risco 0 → 0%; risco 1 → 63%.", 6.12, 0.55);
}
{
  const s = novo("art", "Demonstração 1: o que a fórmula enxerga", P2, "0:45",
    "Voltando ao par do aguçamento com o bilateral, que têm o mesmo PSNR. Na primeira coluna, o que mudou na foto, " +
    "ampliado: o aguçamento mexe em muitas bordas. Na segunda, onde mudou no espectro. Na terceira, a perda de " +
    "estrutura por faixa de frequência. O aguçamento muda muita coisa, mas quase não mexe na estrutura: a perda fica " +
    "em milésimos. O bilateral apaga a textura fina e a estrutura em média e alta frequência se perde: treze centésimos " +
    "na faixa alta. É isso que o PSNR não separa e a fórmula separa.");
  img(s, FIG("d_anatomia.png"), 0.4, 1.42, 6.4, 4.6, "Diferença, espectro da diferença e perda de coerência");
  card(s, 7.0, 1.5, 2.5, 2.2, C.accent3);
  txt(s, "Aguçamento", { x: 7.12, y: 1.58, w: 2.3, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "mexe em muitas bordas, mas a estrutura quase não muda (≈ 0,004)", { x: 7.12, y: 2.0, w: 2.3, h: 1.6, fontSize: 12, color: C.background1 });
  card(s, 7.0, 3.85, 2.5, 2.2, C.accent2);
  txt(s, "Bilateral", { x: 7.12, y: 3.93, w: 2.3, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "apaga textura fina: a estrutura se perde na faixa alta (0,13)", { x: 7.12, y: 4.35, w: 2.3, h: 1.6, fontSize: 12, color: C.background1 });
  mensagem(s, "Mesmo PSNR, estruturas diferentes: o PSNR soma tudo junto; o IRE separa.", 6.12, 0.55);
}
{
  const s = novo("art", "Demonstração 2: a fórmula calculada numa foto", P2, "0:45",
    "Aqui a fórmula foi calculada de verdade, nesta foto do cachorro, com os pesos que ela aprendeu para a ResNet-50. " +
    "Para cada técnica, a barra mostra o risco e de onde ele vem: estrutura em laranja, energia em azul, cor em verde. " +
    "Para esta foto, a fórmula prevê seis, quatro, dezoito e vinte por cento de chance de a rede mudar de ideia. Na base " +
    "inteira, a ResNet-50 mudou de ideia em oito, cinco, vinte e três e vinte e um por cento. A ordem bate, e a escala " +
    "também. E repare: no JPEG aparece um pedaço verde, da cor, que é exatamente o achado da subamostragem, que Kamilla vai mostrar. Com isso, passo para Kamilla e os resultados.");
  img(s, FIG("d_calculadora.png"), 0.5, 1.42, 9.0, 3.85, "Risco do IRE na foto do cachorro, por técnica e por componente");
  grade(s, 0.5, 5.35, [3.0, 1.5, 1.5, 1.5, 1.5], 0.36, [
    ["ResNet-50", "Aguçamento", "Equalização", "Bilateral", "JPEG q40"],
    ["Previsto nesta foto", ...DEMO.calculadora.map((r) => br(r.p, 0) + "%")],
    ["Observado nas 50 mil imagens", ...DEMO.calculadora.map((r) => br(r.obs, 0) + "%")],
  ], { fs: 12, cab: C.accent2 });
}
// ======================================================================================
// PARTE 4 — RESULTADOS DA APLICAÇÃO E DO ARTIGO (P3)
// ======================================================================================
sec("Parte 4 — Resultados");
divisor("res", "Resultados", "O que medimos, e o que a fórmula consegue?",
  ["Da aplicação: limiares, a ilusão do aguçamento, frequências e redes", "Da aplicação: JPEG e cor; re-treinar resolve?",
    "Do artigo: precisão da fórmula, técnicas novas e outras redes", "Dose segura, hipóteses testadas e conclusões"], P3, "0:15",
  "Valeu, Beatriz. Meu nome é Kamilla e vou mostrar os resultados: primeiro os da aplicação, técnica por técnica, e " +
  "depois os da fórmula do artigo, terminando com as hipóteses da revisão e as conclusões.");
{
  const s = novo("aplres", "Desmistificando: dose, limiar e confiança", P3, "1:00",
    "Para ler os resultados, usamos o vocabulário da farmacologia. Dose é a intensidade da técnica, como o sigma do desfoque. " +
    "O limiar, que lá se chama benchmark dose, é a dose em que a rede perde um ponto de acerto. No gráfico, a acurácia " +
    "do ImageNet cai conforme o desfoque aumenta e cruza menos um ponto em sigma 0,55: meio pixel. Para saber se uma " +
    "diferença é real ou sorte, usamos o teste de McNemar, que compara as mesmas imagens antes e depois, e para dar a " +
    "margem de erro reamostramos as imagens centenas de vezes, o bootstrap. A vantagem desse vocabulário é comparar " +
    "técnicas diferentes: em vez de 'o gaussiano piora', dizemos 'o gaussiano começa a piorar em meio pixel'.");
  img(s, FIG("g_limiar.png"), 0.4, 1.45, 5.6, 5.0, "Desfoque contra variação de acerto, com o limiar");
  [["Dose", "a intensidade: σ, força, qualidade do JPEG", C.accent3], ["Limiar (BMD)", "dose em que a rede perde 1 ponto", C.accent2],
    ["Teste de McNemar", "a mudança é real ou sorte? compara as mesmas imagens", C.accent1], ["Bootstrap", "reamostra as imagens para dar a margem de erro", C.text2]].forEach(([t, d, cor], i) => {
    const y = 1.5 + i * 1.25;
    card(s, 6.2, y, 3.3, 1.1);
    txt(s, t, { x: 6.35, y: y + 0.08, w: 3.0, h: 0.38, fontSize: 15, bold: true, color: cor });
    txt(s, d, { x: 6.35, y: y + 0.48, w: 3.0, h: 0.55, fontSize: 12 });
  });
}
{
  const s = novo("aplres", "Resultado 1: toda técnica tem um limiar", P3, "0:45",
    "Primeiro resultado. Cada gráfico é uma técnica, e cada linha uma base. Acima de zero a técnica ajudaria; abaixo, " +
    "atrapalha. Em azul, as imagens pequenas: o dano começa cedo e cresce rápido; no gaussiano, despenca até menos " +
    "oitenta pontos. Nas imagens grandes, as redes aguentam doses maiores, mas todas as técnicas acabam prejudicando, " +
    "inclusive as que só adicionam detalhe, como o aguçamento, e as que só redistribuem o brilho, como a equalização.");
  img(s, ART("curvas_dose.png"), 0.5, 1.42, 9.0, 4.55, "Curvas dose-resposta de seis técnicas nas três bases");
  mensagem(s, "Em 32 px, nenhuma dose de nenhuma técnica melhorou a rede. Todas pioram a partir de algum ponto.", 6.07, 0.6);
}
{
  const s = novo("aplres", "Resultado 2: o mapa dos limiares", P3, "0:50",
    "Este mapa resume os limiares: cada linha é uma técnica, cada coluna uma rede, e o número é a dose em que a rede " +
    "perde um ponto. O verde indica que existe uma janela: a técnica cumpre o que promete, por exemplo dez por cento " +
    "mais nitidez, antes de prejudicar a rede. Repare na linha do gaussiano: o limiar fica em torno de meio pixel " +
    "em praticamente todas as colunas, das redes pequenas às grandes. Em 224 pixels há janela para o aguçamento leve; " +
    "na mediana, quase nunca, porque o menor filtro possível já custa mais de um ponto.");
  img(s, FIG("p_janelas_operacionais.png"), 0.5, 1.42, 9.0, 3.6, "Limiar de dano e janela operacional por técnica e rede");
  [["~0,5 px", "limiar do desfoque em todas as 12 redes"], ["verde", "a técnica cumpre o que promete antes de prejudicar"],
    ["mediana", "o menor filtro (k = 3) já passa do limiar"]].forEach(([n, d], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 5.15, 2.85, 1.5);
    txt(s, n, { x: x + 0.15, y: 5.22, w: 2.55, h: 0.5, fontSize: 20, bold: true, color: C.accent3 });
    txt(s, d, { x: x + 0.15, y: 5.72, w: 2.55, h: 0.85, fontSize: 13 });
  });
}
{
  const s = novo("aplres", "Resultado 3: aguçar parecia ajudar, mas era ilusão", P3, "0:50",
    "No Imagenette, deixar a imagem levemente mais nítida aumentou o acerto nas sete redes, até 2,7 pontos. Parecia a " +
    "exceção. Mas o Imagenette tem só dez classes, e a rede escolhe entre mil. Quando olhamos só a escolha entre as dez, " +
    "as barras verdes, o ganho some: todo ele veio de imagens que a rede chamava de uma classe vizinha fora da prova, " +
    "como outra raça de cachorro. Pegamos as mesmas dez classes dentro do ImageNet completo, e nenhuma rede ganhou. No " +
    "ImageNet inteiro, a mesma dose custa até 1,5 ponto. E o CLAHE, exceção apontada pela revisão, só piorou.");
  img(s, FIG("g_hormese.png"), 0.4, 1.45, 5.7, 4.55, "Ganho com nitidez leve: 1000 classes contra 10 classes");
  card(s, 6.3, 1.5, 3.2, 2.15);
  txt(s, "100% do ganho", { x: 6.45, y: 1.58, w: 2.9, h: 0.5, fontSize: 22, bold: true, color: C.accent2 });
  txt(s, "veio de imagens que a rede chamava de uma classe vizinha, fora da prova", { x: 6.45, y: 2.1, w: 2.95, h: 1.45, fontSize: 13 });
  card(s, 6.3, 3.85, 3.2, 2.15, C.accent3);
  txt(s, "No ImageNet", { x: 6.45, y: 3.93, w: 2.9, h: 0.5, fontSize: 20, bold: true, color: C.background1 });
  txt(s, "mesmas classes: nenhum ganho significativo. Base inteira: custa até 1,5 p.p.", { x: 6.45, y: 4.43, w: 2.95, h: 1.5, fontSize: 13, color: C.background1 });
  mensagem(s, "O jeito de medir pode criar um ganho que não existe. E o CLAHE, exceção da revisão, só piorou.", 6.12, 0.55);
}
{
  const s = novo("aplres", "Resultado 4: bonito para nós × bom para a rede", P3, "0:40",
    "E a qualidade que nós percebemos? Medimos com o BRISQUE, uma métrica automática de qualidade visual. Cada ponto " +
    "é uma dose, e o canto de cima à direita seria melhor para as pessoas e para a rede ao mesmo tempo. Em imagens " +
    "pequenas, a qualidade visual só sobe às custas da rede. Em imagens grandes, o aguçamento leve melhora a qualidade " +
    "visual quase sem custo: no ImageNet, dezesseis por cento melhor no BRISQUE, perdendo só 0,1 ponto.");
  img(s, FIG("p_tradeoff_brisque.png"), 0.5, 1.45, 9.0, 2.5, "Qualidade perceptual (BRISQUE) contra acurácia");
  [["32 px", "a qualidade visual só melhora às custas da rede", C.accent2], ["Imagenette", "o aguçamento leve melhora os dois (artefato visto antes)", C.accent4],
    ["ImageNet", "aguçamento leve: BRISQUE 16% melhor, custando 0,1 p.p.", C.accent3]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 4.15, 2.85, 1.75);
    txt(s, t, { x: x + 0.15, y: 4.23, w: 2.55, h: 0.45, fontSize: 18, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 4.7, w: 2.55, h: 1.1, fontSize: 13 });
  });
  mensagem(s, "Em alta resolução existe uma faixa de aguçamento neutra para a rede; em baixa, não.", 6.07, 0.6);
}
{
  const s = novo("aplres", "Resultado 5: qual frequência a rede usa", P3, "0:40",
    "Com o oráculo, tiramos uma faixa de frequência por vez e medimos o estrago. Nas imagens pequenas, qualquer faixa " +
    "custa pouco. Nas grandes, quase tudo está nos graves: tirar a faixa mais baixa derruba de 30 a 64 pontos. O ViT, " +
    "a linha cinza escura, depende quase só dela, e é por isso que ele aguenta melhor o desfoque, que mexe nos agudos.");
  img(s, ART("bandas_criticas.png"), 0.5, 1.45, 9.0, 2.46, "Queda de acerto ao remover cada faixa de frequência");
  [["32 px", "qualquer faixa custa pouco (4–7 p.p.): a rede usa um pouco de tudo", C.accent1],
    ["224 px", "quase tudo nos graves: tirar a faixa mais baixa custa 30–64 p.p.", C.accent2],
    ["ViT", "depende quase só dos graves: aguenta melhor o desfoque", C.text2]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 4.1, 2.85, 1.85);
    txt(s, t, { x: x + 0.15, y: 4.18, w: 2.55, h: 0.45, fontSize: 20, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 4.68, w: 2.55, h: 1.2, fontSize: 13 });
  });
  mensagem(s, "A frequência que importa depende da resolução e da arquitetura (H3).", 6.12, 0.55);
}
{
  const s = novo("aplres", "Resultado 6: quem aguenta mais", P3, "0:40",
    "Comparando as redes pela queda média em todas as doses: no ImageNet, o ViT é o mais robusto, perdendo em média " +
    "três pontos, seguido da ConvNeXt; a VGG e as ResNets são as que mais sofrem. Interessante que a arquitetura " +
    "importa mais que o rótulo: a ConvNeXt, que é uma CNN moderna, fica perto do ViT, e o Swin, que é transformer, " +
    "fica perto das CNNs.");
  img(s, ART("robustez_pub.png"), 0.5, 1.45, 9.0, 2.75, "Queda média de acerto por rede");
  card(s, 0.5, 4.4, 4.4, 1.55, C.accent3);
  txt(s, "Mais robustos", { x: 0.65, y: 4.48, w: 4, h: 0.4, fontSize: 17, bold: true, color: C.background1 });
  txt(s, "ViT (3,0 p.p.) e ConvNeXt (4,2) no ImageNet", { x: 0.65, y: 4.92, w: 4.1, h: 0.9, fontSize: 14, color: C.background1 });
  card(s, 5.1, 4.4, 4.4, 1.55, C.accent2);
  txt(s, "Mais frágeis", { x: 5.25, y: 4.48, w: 4, h: 0.4, fontSize: 17, bold: true, color: C.background1 });
  txt(s, "VGG-16 (6,3 p.p.) e ResNets (5,4–5,5)", { x: 5.25, y: 4.92, w: 4.1, h: 0.9, fontSize: 14, color: C.background1 });
  mensagem(s, "A arquitetura importa mais que o rótulo: ConvNeXt (CNN) fica perto do ViT; Swin (transformer), das CNNs.", 6.12, 0.55);
}
{
  const s = novo("aplres", "Resultado 7: no JPEG, quem muda a decisão é a cor", P3, "0:40",
    "O JPEG normalmente guarda a cor com metade da resolução, porque o olho quase não nota: é a subamostragem 4:2:0. " +
    "Ampliado, dá para ver o vermelho do telhado vazando no céu. No gráfico, a linha azul é o JPEG padrão e a laranja " +
    "guarda a cor inteira, o 4:4:4. Mesmo na qualidade 100, onde ninguém vê diferença, o padrão já custa até 0,6 ponto " +
    "no ImageNet, e o 4:4:4 praticamente nada. É uma melhoria de graça para quem guarda imagens para uma rede.");
  [["jpeg_original_zoom.png", "original"], ["jpeg_jpeg_q20.png", "4:2:0 (padrão)"], ["jpeg_jpeg444_q20.png", "4:4:4 (cor inteira)"]].forEach(([f, t], i) => {
    const x = 0.5 + i * 1.8;
    img(s, FIG(f), x, 1.45, 1.65, 1.65, t);
    txt(s, t, { x: x - 0.1, y: 3.13, w: 1.85, h: 0.3, fontSize: 12, bold: true, color: C.text2, align: "center" });
  });
  fonte(s, "Zoom 6×, qualidade 20 (para ficar visível)", 3.45);
  card(s, 5.95, 1.45, 3.55, 2.2);
  txt(s, "Na qualidade 100", { x: 6.1, y: 1.53, w: 3.3, h: 0.4, fontSize: 16, bold: true, color: C.accent3 });
  txt(s, [{ text: "4:2:0: até −0,6 p.p.", options: { color: C.accent2, bold: true, breakLine: true } },
    { text: "4:4:4: ≈ 0", options: { color: C.accent3, bold: true, breakLine: true } },
    { text: "Invisível para o olho, não para a rede.", options: {} }], { x: 6.1, y: 1.95, w: 3.3, h: 1.6, fontSize: 15, paraSpaceAfter: 5 });
  img(s, ART("jpeg_cor.png"), 0.5, 3.75, 9.0, 2.3, "JPEG 4:2:0 contra 4:4:4 nas três bases");
  mensagem(s, "Dica de graça: salve com a cor inteira (4:4:4).", 6.17, 0.5);
}
{
  const s = novo("aplres", "Resultado 8: re-treinar a rede resolve?", P3, "0:45",
    "E se re-treinarmos a rede com as imagens processadas? Depende. No aguçamento e no desfoque, sim: a rede só estava " +
    "estranhando as imagens. No desfoque, só reajustar as estatísticas internas da rede, sem treinar nada, já leva o " +
    "acerto de 39 para 85 por cento. Já no JPEG forte e na mediana, a informação foi jogada fora: mesmo re-treinando, " +
    "falta até 13 pontos. Consequência prática: se precisa desfocar ou aguçar, re-treine; se precisa comprimir muito, " +
    "re-treinar ajuda pouco.");
  img(s, FIG("g_retreino.png"), 0.4, 1.45, 6.0, 4.6, "Acerto da rede original, reajustada e re-treinada");
  card(s, 6.6, 1.5, 2.9, 2.2);
  txt(s, "Só estranhamento", { x: 6.75, y: 1.58, w: 2.6, h: 0.4, fontSize: 16, bold: true, color: C.accent3 });
  txt(s, "aguçamento e desfoque: re-treinando, volta quase tudo", { x: 6.75, y: 2.0, w: 2.65, h: 1.6, fontSize: 13 });
  card(s, 6.6, 3.85, 2.9, 2.2);
  txt(s, "Informação perdida", { x: 6.75, y: 3.93, w: 2.6, h: 0.4, fontSize: 16, bold: true, color: C.accent2 });
  txt(s, "JPEG forte e mediana: mesmo re-treinando, falta até 13 p.p.", { x: 6.75, y: 4.35, w: 2.65, h: 1.6, fontSize: 13 });
  mensagem(s, "Desfoque e aguçamento são estranhamento; JPEG forte e mediana destroem informação (H4).", 6.12, 0.55);
}
{
  const s = novo("artres", "Resultado: melhor que as métricas conhecidas", P3, "0:40",
    "Em escala, de forma justa: a fórmula prevê cada técnica sem tê-la visto, e as outras métricas recebem o mesmo tipo " +
    "de ajuste. O R ao quadrado mede quanto da variação conseguimos explicar: zero é nada, um é tudo. O parâmetro da " +
    "técnica explica menos da metade; o PSNR, quase nada. O IRE chega a 0,91, acima do LPIPS, que é uma métrica de " +
    "percepção feita com outra rede neural. A barra cinza usa a própria rede para medir: é um teto, não um concorrente.");
  img(s, FIG("g_preditores.png"), 0.4, 1.45, 6.0, 4.5, "R² dos preditores no ImageNet");
  fonte(s, "* precisa rodar a rede em cada imagem: serve de teto", 5.98);
  card(s, 6.6, 1.5, 2.9, 2.1);
  txt(s, "O que é R²?", { x: 6.75, y: 1.58, w: 2.6, h: 0.4, fontSize: 16, bold: true, color: C.accent2 });
  txt(s, "quanto da variação do dano a previsão explica: 0 = nada; 1 = tudo", { x: 6.75, y: 2.0, w: 2.65, h: 1.5, fontSize: 13 });
  card(s, 6.6, 3.75, 2.9, 2.2, C.accent2);
  txt(s, "Teste justo", { x: 6.75, y: 3.83, w: 2.6, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "técnica nunca vista; todos os concorrentes com o mesmo ajuste", { x: 6.75, y: 4.25, w: 2.65, h: 1.6, fontSize: 13, color: C.background1 });
  mensagem(s, "IRE: R² 0,86–0,91 nas três bases. Parâmetro da técnica: 0,24–0,48. PSNR: ≤ 0,14.", 6.28, 0.44);
}
{
  const s = novo("artres", "Resultado: técnicas novas e outras redes", P3, "0:40",
    "Cada ponto deste gráfico é uma técnica, numa dose, numa rede, prevista sem a técnica no ajuste: quanto mais perto " +
    "da diagonal, melhor. Nas seis técnicas escolhidas depois, que a fórmula nunca viu, o R² foi de 0,97, 0,81 e 0,82. " +
    "Entre redes, a ordem das condições transfere bem, mas a escala não: o ViT é mais robusto que a média. Medindo um " +
    "único número de escala no desfoque da rede nova, o R² no ImageNet vai a 0,84, e o do ViT sobe de 0,35 para 0,91.");
  img(s, ART("ire_dispersao.png"), 0.4, 1.45, 5.4, 4.6, "Previsto contra observado");
  card(s, 6.0, 1.5, 3.5, 2.2, C.accent2);
  txt(s, "6 técnicas novas", { x: 6.15, y: 1.58, w: 3.2, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "média, Perona–Malik, gama, contraste, WebP, reamostragem: R² 0,97 / 0,81 / 0,82", { x: 6.15, y: 2.0, w: 3.25, h: 1.6, fontSize: 13, color: C.background1 });
  card(s, 6.0, 3.85, 3.5, 2.2);
  txt(s, "Outra rede", { x: 6.15, y: 3.93, w: 3.2, h: 0.4, fontSize: 16, bold: true, color: C.accent2 });
  txt(s, "a ordem transfere (Spearman 0,89–0,97); com 1 número de escala, R² 0,84 (ViT: 0,35 → 0,91)", { x: 6.15, y: 4.35, w: 3.25, h: 1.6, fontSize: 13 });
  mensagem(s, "A fórmula funciona em técnicas que nunca viu e se adapta a uma rede nova com um único número.", 6.2, 0.5);
}
{
  const s = novo("artres", "Dose segura, sem rodar a rede", P3, "0:50",
    "Na prática: aplicamos a técnica em doses crescentes, medimos só o espectro, calculamos o risco e paramos quando ele " +
    "passa do orçamento. Como a fórmula pode errar numa técnica nova, usamos uma margem de segurança, como um elevador " +
    "para dez pessoas com a placa dizendo oito. A margem foi calibrada com predição conformal, um método estatístico que " +
    "dá garantia de cobertura. Sem margem, só um terço a metade das técnicas novas ficavam seguras em todas as redes. Com " +
    "ela, treze de catorze, e todas as seis técnicas novas. O preço é ser conservadora: recomenda de um terço a metade da " +
    "dose que seria realmente segura.");
  [["Aplicar", "doses crescentes"], ["Medir", "só o espectro"], ["Calcular", "o risco (IRE)"], ["Parar", "no limite com margem"]].forEach(([t, d], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.45, 2.05, 1.25);
    circulo(s, x + 0.12, 1.6, 0.5, C.accent2, String(i + 1), 16);
    txt(s, t, { x: x + 0.7, y: 1.55, w: 1.3, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
    txt(s, d, { x: x + 0.7, y: 1.95, w: 1.3, h: 0.65, fontSize: 12 });
    if (i < 3) seta(s, x + 2.07, 1.92, 0.21, 0.3);
  });
  img(s, FIG("d_cobertura.png"), 0.4, 2.85, 5.4, 3.25, "Cobertura da dose segura com e sem margem");
  card(s, 6.0, 2.9, 3.5, 1.6);
  txt(s, "Margem de segurança", { x: 6.15, y: 2.97, w: 3.2, h: 0.4, fontSize: 15, bold: true, color: C.accent2 });
  txt(s, "como um elevador para 10 pessoas com placa dizendo 8 (predição conformal)", { x: 6.15, y: 3.38, w: 3.25, h: 1.05, fontSize: 12 });
  card(s, 6.0, 4.6, 3.5, 1.45, C.accent3);
  txt(s, "13 de 14 · 6 de 6", { x: 6.15, y: 4.65, w: 3.2, h: 0.55, fontSize: 22, bold: true, color: C.background1 });
  txt(s, "técnicas novas seguras (fora da calibração)", { x: 6.15, y: 5.2, w: 3.25, h: 0.75, fontSize: 12, color: C.background1 });
  mensagem(s, "Preço da garantia: recomenda de 1/3 a 1/2 da dose realmente segura.", 6.2, 0.5);
}
{
  const s = novo("artres", "As hipóteses da revisão, testadas", P3, "0:35",
    "Fechando o ciclo das três entregas: as sete hipóteses que saíram da revisão. Seis foram confirmadas, e só a da " +
    "janela segura ficou parcial: em algumas técnicas existe uma faixa em que a imagem melhora sem custo, em outras não.");
  const S = { t: "Confirmada", fill: C.accent3, cor: C.background1, b: true };
  const Pc = { t: "Parcial", fill: C.accent5, cor: C.text1, b: true };
  grade(s, 0.5, 1.45, [0.6, 5.6, 1.35, 1.45], [0.5, 0.58, 0.58, 0.58, 0.58, 0.58, 0.58, 0.58], [
    ["#", "Hipótese (da revisão)", "Resultado", "Número"],
    ["H1", "As técnicas pioram a rede, mais quanto maior a dose", S, "14 de 14"],
    ["H2", "Medir a dose no espectro prevê melhor que o parâmetro e o PSNR", S, "R² 0,2 → 0,9"],
    ["H3", "A frequência importante depende da resolução e da rede", S, "graves em 224 px"],
    ["H4", "Desfoque/aguçamento = estranhamento; JPEG/mediana = perda", S, "até 13 p.p."],
    ["H5", "A fase acrescenta poder de previsão", S, "+0,09 a +0,32"],
    ["H6", "Existe uma faixa em que a imagem melhora sem custo", Pc, "só algumas"],
    ["H7", "A fórmula prevê técnicas nunca vistas", S, "R² 0,86–0,91"],
  ], { fs: 13, cab: C.accent2, al: ["center", "left", "center", "center"] });
  mensagem(s, "Revisão → hipóteses → aplicação → artigo: 6 confirmadas, 1 parcial.", 6.2, 0.5);
}
{
  const s = novo("artres", "O que levar para casa", P3, "0:40",
    "Para fechar, quatro lições e três limites. Em imagens limpas, não melhore a imagem sem testar. Se precisar " +
    "processar, fique abaixo do limiar ou use a dose segura. No JPEG, guarde a cor inteira. E meça a dose pelo que a " +
    "técnica faz à imagem, principalmente à fase. Os limites: não fizemos o estudo com pessoas, então 'melhorar' aqui é " +
    "cumprir o que a técnica promete; a garantia da margem foi testada com poucas técnicas; e tudo vale para imagens " +
    "limpas, em imagens realmente ruins processar pode ajudar.");
  [["Não \"melhore\" sem testar", "em imagens limpas, quase nada ajudou", C.accent2], ["Respeite o limiar", "ou use a dose segura do IRE", C.accent1],
    ["JPEG: cor inteira", "o 4:4:4 é melhoria grátis", C.accent3], ["Meça no sinal", "a fase, não o botão do algoritmo", C.accent6]].forEach(([t, d, cor], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.45 + Math.floor(i / 2) * 1.35;
    card(s, x, y, 4.4, 1.2);
    circulo(s, x + 0.15, y + 0.3, 0.6, cor, String(i + 1), 18);
    txt(s, t, { x: x + 0.9, y: y + 0.12, w: 3.4, h: 0.45, fontSize: 17, bold: true, color: C.text2 });
    txt(s, d, { x: x + 0.9, y: y + 0.6, w: 3.4, h: 0.45, fontSize: 14 });
  });
  card(s, 0.5, 4.25, 9.0, 2.4);
  txt(s, "Limites", { x: 0.7, y: 4.33, w: 8, h: 0.4, fontSize: 17, bold: true, color: C.accent4 });
  txt(s, [{ text: "Sem estudo com pessoas: \"melhorar\" = cumprir o que a técnica promete + métrica automática (BRISQUE)", options: { bullet: true, breakLine: true } },
    { text: "A margem de segurança foi testada com 14 a 20 técnicas: pouco para uma garantia estatística forte", options: { bullet: true, breakLine: true } },
    { text: "Só imagens limpas: em imagens realmente degradadas, processar pode ajudar", options: { bullet: true } }],
    { x: 0.7, y: 4.78, w: 8.6, h: 1.8, fontSize: 14, paraSpaceAfter: 6 });
}
{
  const s = novo("livre", "Encerramento", P3, "0:20",
    "Resumindo numa frase: o que deixa a imagem bonita para nós pode atrapalhar a rede, e dá para prever o quanto " +
    "olhando a fase da imagem. A revisão, a aplicação e o artigo estão no repositório. Agradecemos a atenção e ficamos " +
    "à disposição para perguntas.");
  card(s, 0.5, 0.85, 9.0, 5.85, C.text2);
  txt(s, "Agradecemos a atenção!", { x: 0.8, y: 1.15, w: 8.4, h: 0.9, fontSize: 36, bold: true, color: C.background1, align: "center", valign: "middle" });
  txt(s, "Bonito para nós ≠ melhor para a rede, e dá para prever o quanto pela fase da imagem.",
    { x: 1.0, y: 2.1, w: 8.0, h: 0.9, fontSize: 19, color: C.background1, align: "center" });
  [["1", "Revisão", C.accent1], ["2", "Aplicação", C.accent3], ["3", "Artigo", C.accent2]].forEach(([n, t, cor], i) => {
    const x = 1.45 + i * 2.5;
    card(s, x, 3.3, 2.1, 1.0, cor);
    txt(s, `${n}  ${t}`, { x, y: 3.3, w: 2.1, h: 1.0, fontSize: 17, bold: true, color: C.background1, align: "center", valign: "middle" });
  });
  txt(s, "github.com/beatrizalmeidaf/pdi", { x: 0.8, y: 4.6, w: 8.4, h: 0.45, fontSize: 18, bold: true, color: C.background1, align: "center" });
  txt(s, "Beatriz Almeida Felicio · Júlio Cesar Alves Pereira · Kamilla Jordana R. de Moura",
    { x: 0.8, y: 5.1, w: 8.4, h: 0.4, fontSize: 14, color: C.background1, align: "center" });
  txt(s, "Perguntas?", { x: 0.8, y: 5.65, w: 8.4, h: 0.6, fontSize: 26, bold: true, color: C.accent5, align: "center" });
}

// ---------------------------------------------------------------- roteiro de fala
function seg(t) { const [m, s] = t.split(":").map(Number); return m * 60 + s; }
function mmss(x) { return `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, "0")}`; }
function escreverRoteiro() {
  const por = {}, pal = {};
  roteiro.forEach((r) => {
    por[r.quem] = (por[r.quem] || 0) + seg(r.tempo);
    pal[r.quem] = (pal[r.quem] || 0) + r.fala.split(/\s+/).length;
  });
  const total = Object.values(por).reduce((a, b) => a + b, 0);
  const L = ["# Roteiro de fala — Quando melhorar piora", "",
    "Apresentação final de Processamento Digital de Imagens: revisão sistemática, aplicação e artigo.", "",
    `**Duração planejada:** ${mmss(total)} de fala (sem contar as perguntas).`, "",
    "| Parte | Quem | Slides | Tempo | Palavras |", "|---|---|---|---|---|"];
  [[P1, "Abertura e revisão sistemática"], [P2, "Aplicação e a fórmula do artigo"], [P3, "Resultados e conclusão"]].forEach(([q, nome]) => {
    const ns = roteiro.filter((r) => r.quem === q).map((r) => r.n);
    L.push(`| ${nome} | ${q} | ${Math.min(...ns)}–${Math.max(...ns)} | ${mmss(por[q])} | ${pal[q]} |`);
  });
  const resumiveis = ["Qualidade: forte em números, fraca em espectro", "Resultado 4: bonito para nós × bom para a rede",
    "Resultado 6: quem aguenta mais", "Resultado: técnicas novas e outras redes"]
    .map((t) => roteiro.find((r) => r.titulo === t)).filter(Boolean).map((r) => `${r.n} (${r.titulo})`).join("; ");
  L.push("", "**Dicas.** O texto foi escrito para cerca de 120–125 palavras por minuto, com pausas. Nos slides de " +
    "\"Desmistificando\" e nas demonstrações, aponte para a imagem enquanto fala. Cada pessoa termina chamando a " +
    "próxima pelo nome. Se o tempo apertar, estes slides podem ser resumidos em uma frase: " + resumiveis + ".", "");
  let acum = 0, ultimo = null;
  roteiro.forEach((r) => {
    if (r.quem !== ultimo) { L.push(`## ${r.quem}`, ""); ultimo = r.quem; }
    L.push(`### Slide ${r.n} — ${r.titulo}  ·  ${r.tempo} (começa aos ${mmss(acum)})`, "", r.fala, "");
    acum += seg(r.tempo);
  });
  fs.writeFileSync(ROTEIRO, L.join("\n"));
  console.log("roteiro:", mmss(total), JSON.stringify(Object.fromEntries(Object.keys(por).map((k) => [k, [mmss(por[k]), pal[k]]]))));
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
