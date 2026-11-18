// Apresentação final da disciplina (PDI): revisão sistemática + aplicação + artigo (~30 min, 3 pessoas).
// Versão didática: cada conceito é explicado (com imagem ou exemplo) antes de ser usado.
// Modelo visual: slide/referencia/slide_mestre_INF.pptx (fundo do Instituto de Informática - UFG, 4:3).
// Gerar (da raiz do repositório):
//   PYTHONPATH=src .venv/bin/python slide/gerar_figuras_slide.py    # amostras e dados.json
//   .venv/bin/python slide/gerar_graficos_slide.py                  # gráficos g_*.png
//   PYTHONPATH=src .venv/bin/python slide/gerar_demos_slide.py      # demonstrações da fórmula
//   PYTHONPATH=src .venv/bin/python slide/gerar_didatico_slide.py   # material didático (técnicas, espectro, bases…)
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
const lerJSON = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "slide", f), "utf8"));
const DADOS = lerJSON("dados.json"), DEMO = lerJSON("dados_demos.json"), DID = lerJSON("dados_didatico.json");
const APPLY_THEME = process.env.APPLY_THEME;

// Quem apresenta cada parte.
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
  roteiro.push({ n: roteiro.length + 1, titulo, quem, tempo, fala });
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
function mensagem(s, texto, y = 6.12, h = 0.6) {
  card(s, 0.5, y, 9.0, h, C.background2);
  txt(s, texto, { x: 0.7, y, w: 8.6, h, fontSize: 15, bold: true, color: C.text2, valign: "middle" });
}
function fonte(s, t, y = 6.42, x = 0.5, w = 9) {
  txt(s, t, { x, y, w, h: 0.25, fontSize: 10, color: C.accent4 });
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
const lista = (itens) => itens.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < itens.length - 1 } }));

function divisor(parte, titulo, pergunta, topicos, quem, tempo, fala) {
  const p = PARTE[parte];
  const s = novo("livre", titulo, quem, tempo, fala);
  card(s, 0.5, 0.85, 9.0, 5.85, p.cor);
  txt(s, p.n, { x: 0.85, y: 0.95, w: 2.0, h: 1.55, fontSize: 76, bold: true, color: C.background1, valign: "middle" });
  txt(s, titulo, { x: 2.9, y: 1.15, w: 6.3, h: 0.7, fontSize: 32, bold: true, color: C.background1, valign: "middle" });
  txt(s, pergunta, { x: 2.9, y: 1.85, w: 6.3, h: 0.55, fontSize: 18, italic: true, color: C.background1, valign: "middle" });
  txt(s, lista(topicos), { x: 0.95, y: 2.8, w: 8.1, h: 2.4, fontSize: 17, color: C.background1, paraSpaceAfter: 6 });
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
// cartão com imagem em cima, nome e explicação embaixo
function tecnica(s, file, x, y, w, nome, desc, cor, hImg) {
  const hi = hImg || w;
  img(s, FIG(file), x, y, w, hi, nome);
  txt(s, nome, { x: x - 0.05, y: y + hi + 0.05, w: w + 0.1, h: 0.32, fontSize: 14, bold: true, color: cor || C.text2, align: "center" });
  txt(s, desc, { x: x - 0.05, y: y + hi + 0.38, w: w + 0.1, h: 1.2, fontSize: 11, align: "center" });
}

// ======================================================================================
// ABERTURA (P1)
// ======================================================================================
sec("Abertura");
{
  const s = novo("capa", "Capa", P1, "0:25",
    "Boa tarde, pessoal. Meu nome é Júlio, e comigo estão Beatriz e Kamilla. O nosso trabalho parte de uma " +
    "pergunta simples: quando a gente 'melhora' uma foto antes de mostrar para uma rede neural, ela acerta mais? " +
    "Vamos apresentar as três entregas da disciplina e explicar tudo do zero, sem pressupor que vocês já viram o assunto.");
  s.addText("Quando melhorar piora", { placeholder: "title" });
  s.addText("Deixar a foto mais bonita ajuda uma rede neural a acertar?", { placeholder: "body" });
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
  const s = novo("ab", "O problema: \"melhorar\" a foto antes da rede", P1, "0:40",
    "Muitos sistemas que reconhecem imagens passam a foto por uma etapa de 'melhoria' antes: tiram ruído, deixam " +
    "mais nítida, aumentam o contraste, comprimem para mandar pela internet. Pensem num aplicativo que reconhece " +
    "plantas, numa câmera de segurança, num exame médico. A ideia é: se a foto fica melhor para o nosso olho, deve " +
    "ficar melhor para a rede. Parece óbvio, mas quase ninguém testa isso com cuidado.");
  [["1", "Foto", "a câmera captura a imagem", C.accent4], ["2", "\"Melhorar\"", "tirar ruído, deixar nítida, mais contraste, comprimir", C.accent1],
    ["3", "Rede neural", "olha a foto e responde o que é", C.text2], ["4", "\"Cachorro\"", "acertou ou errou?", C.accent3]].forEach(([n, t, d, cor], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.6, 2.0, 2.3);
    circulo(s, x + 0.7, 1.8, 0.6, cor, n, 20);
    txt(s, t, { x: x + 0.1, y: 2.55, w: 1.8, h: 0.4, fontSize: 18, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x: x + 0.15, y: 2.95, w: 1.7, h: 0.9, fontSize: 13, align: "center" });
    if (i < 3) seta(s, x + 2.02, 2.6);
  });
  card(s, 0.5, 4.2, 9.0, 2.45, C.text2);
  txt(s, "Se a foto fica melhor para nós, ela fica melhor para a rede?",
    { x: 0.8, y: 4.35, w: 8.4, h: 0.9, fontSize: 24, bold: true, color: C.background1, align: "center", valign: "middle" });
  txt(s, "É isso que testamos: técnica por técnica, intensidade por intensidade, em 12 redes diferentes.",
    { x: 0.9, y: 5.35, w: 8.2, h: 1.0, fontSize: 16, color: C.background1, align: "center" });
}
{
  const s = novo("ab", "Desmistificando: como uma rede classifica uma foto", P1, "0:50",
    "Antes de tudo, o que é classificar. A rede neural recebe a foto e devolve uma lista de palpites: para cada uma " +
    "das mil categorias que ela conhece, uma porcentagem de confiança. A resposta é a categoria com mais confiança. " +
    "Acurácia é a porcentagem de fotos em que essa resposta está certa. Vamos falar muito de 'mudar de ideia': é " +
    "quando a resposta para a foto processada é diferente da resposta para a foto original. E quando a acurácia cai " +
    "de 80 para 75 por cento, dizemos que caiu 5 pontos percentuais, o p.p.");
  img(s, FIG("cao_original.png"), 0.5, 1.6, 2.0, 2.0, "Foto de entrada");
  txt(s, "foto", { x: 0.5, y: 3.62, w: 2.0, h: 0.3, fontSize: 13, color: C.accent4, align: "center" });
  seta(s, 2.6, 2.4, 0.4, 0.45);
  card(s, 3.1, 1.75, 2.1, 1.7, C.text2);
  txt(s, "Rede neural", { x: 3.1, y: 1.85, w: 2.1, h: 0.45, fontSize: 17, bold: true, color: C.background1, align: "center" });
  txt(s, "milhões de números ajustados no treino com fotos e respostas certas", { x: 3.2, y: 2.3, w: 1.9, h: 1.1, fontSize: 11, color: C.background1, align: "center" });
  seta(s, 5.3, 2.4, 0.4, 0.45);
  [["springer inglês", 82, C.accent3], ["springer galês", 9, C.accent4], ["border collie", 3, C.accent4]].forEach(([n, v, cor], i) => {
    const y = 1.75 + i * 0.58;
    txt(s, n, { x: 5.8, y, w: 1.55, h: 0.45, fontSize: 12, valign: "middle" });
    s.addShape(pres.shapes.RECTANGLE, { x: 7.35, y: y + 0.08, w: 1.7 * v / 100 + 0.05, h: 0.3, fill: { color: cor }, line: { color: cor } });
    txt(s, v + "%", { x: 7.45 + 1.7 * v / 100, y, w: 0.6, h: 0.45, fontSize: 12, bold: true, valign: "middle" });
  });
  fonte(s, "porcentagens ilustrativas", 3.5, 5.8, 3.7);
  [["Acurácia", "% de fotos em que a resposta está certa", C.accent1], ["Mudar de ideia", "a resposta muda entre a foto original e a processada", C.accent2],
    ["p.p.", "pontos percentuais: 80% → 75% é −5 p.p.", C.accent3]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 4.15, 2.85, 1.75);
    txt(s, t, { x: x + 0.15, y: 4.23, w: 2.55, h: 0.45, fontSize: 18, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 4.72, w: 2.55, h: 1.1, fontSize: 13 });
  });
  mensagem(s, "Pergunta do trabalho: \"melhorar\" a foto faz a rede acertar mais, ou mudar de ideia para pior?", 6.12, 0.55);
}
{
  const s = novo("ab", "Um exemplo vale mais que mil números", P1, "0:35",
    "Um exemplo real. Em cima, a mesma foto cada vez mais desfocada; embaixo, cada vez mais nítida. Embaixo de cada " +
    "uma, quanto a acurácia caiu, na média de sete redes, em cinquenta mil fotos. Com sigma 1, que mal dá para " +
    "perceber, já são 5,5 pontos a menos. E a nitidez forte, que parece 'melhor', também atrapalha.");
  const A = DADOS.amostras_inet;
  const lin1 = [["cao_original.png", "original", null], ["cao_gauss_0.5.png", "σ = 0,5", A["gauss_0.5"]],
    ["cao_gauss_1.png", "σ = 1", A["gauss_1"]], ["cao_gauss_2.png", "σ = 2", A["gauss_2"]], ["cao_gauss_3.png", "σ = 3", A["gauss_3"]]];
  const lin2 = [["cao_original.png", "original", null], ["cao_unsharp_0.3.png", "força 0,3", A["unsharp_0.3"]],
    ["cao_unsharp_1.png", "força 1", A["unsharp_1"]], ["cao_unsharp_3.png", "força 3", A["unsharp_3"]]];
  txt(s, "Desfoque (quanto maior o σ, mais borrado)", { x: X0, y: 1.42, w: 6, h: 0.3, fontSize: 15, bold: true, color: C.accent1 });
  lin1.forEach(([f, r, v], i) => {
    const x = 0.5 + i * 1.82;
    img(s, FIG(f), x, 1.77, 1.64, 1.64, `Desfoque ${r}`);
    txt(s, r, { x, y: 3.44, w: 1.64, h: 0.25, fontSize: 12, color: C.accent4, align: "center" });
    if (v !== null) txt(s, fmt(v), { x, y: 3.67, w: 1.64, h: 0.3, fontSize: 15, bold: true, color: C.accent2, align: "center" });
  });
  txt(s, "Nitidez (quanto maior a força, mais realçado)", { x: X0, y: 4.07, w: 6, h: 0.3, fontSize: 15, bold: true, color: C.accent1 });
  lin2.forEach(([f, r, v], i) => {
    const x = 0.5 + i * 1.82;
    img(s, FIG(f), x, 4.42, 1.64, 1.64, `Nitidez ${r}`);
    txt(s, r, { x, y: 6.09, w: 1.64, h: 0.25, fontSize: 12, color: C.accent4, align: "center" });
    if (v !== null) txt(s, fmt(v), { x, y: 6.32, w: 1.64, h: 0.3, fontSize: 15, bold: true, color: C.accent2, align: "center" });
  });
  card(s, 7.85, 4.42, 1.65, 2.25);
  txt(s, "Queda da acurácia, média de 7 redes em 50 mil fotos do ImageNet.",
    { x: 7.95, y: 4.52, w: 1.45, h: 2.05, fontSize: 12, color: C.text2 });
}
{
  const s = novo("ab", "Três entregas, quatro partes", P1, "0:30",
    "A apresentação segue a ordem do trabalho e tem uma cor por entrega. Eu apresento a revisão da literatura, em " +
    "azul. Beatriz apresenta a aplicação, em verde, e a fórmula do artigo, em laranja. Kamilla fecha com os resultados " +
    "de tudo. A revisão gerou as perguntas, a aplicação mediu e o artigo transformou os resultados numa ferramenta.");
  [["1", "Revisão sistemática", "O que a literatura já sabe?", ["29 estudos analisados", "4 perguntas de pesquisa", "lacunas → hipóteses"], P1, C.accent1],
    ["2", "Aplicação", "O que acontece de verdade?", ["14 técnicas, 106 doses", "12 redes, 3 bases de fotos", "50 mil fotos do ImageNet"], P2, C.accent3],
    ["3", "Artigo", "Dá para prever o dano?", ["uma fórmula nova: o IRE", "dose segura sem rodar a rede", "formato IEEE"], P2 + " e " + P3, C.accent2]].forEach(([n, t, q, it, quem, cor], i) => {
    const x = 0.5 + i * 3.07;
    card(s, x, 1.55, 2.85, 4.55, cor);
    txt(s, n, { x: x + 0.2, y: 1.65, w: 1, h: 0.8, fontSize: 40, bold: true, color: C.background1 });
    txt(s, t, { x: x + 0.2, y: 2.45, w: 2.55, h: 0.45, fontSize: 17, bold: true, color: C.background1 });
    txt(s, q, { x: x + 0.2, y: 2.9, w: 2.5, h: 0.65, fontSize: 15, italic: true, color: C.background1 });
    txt(s, lista(it), { x: x + 0.2, y: 3.65, w: 2.5, h: 1.6, fontSize: 13, color: C.background1, paraSpaceAfter: 4 });
    txt(s, quem, { x: x + 0.2, y: 5.55, w: 2.5, h: 0.4, fontSize: 14, bold: true, color: C.background1 });
  });
  mensagem(s, "Júlio: revisão   ·   Beatriz: aplicação e fórmula   ·   Kamilla: resultados e conclusão", 6.25, 0.45);
}

// ======================================================================================
// PARTE 1 — REVISÃO SISTEMÁTICA (P1)
// ======================================================================================
sec("Parte 1 — Revisão sistemática");
divisor("rev", "Revisão sistemática", "O que a literatura já sabia, e o que faltava?",
  ["As técnicas de \"melhoria\", uma a uma, com exemplos", "O que é frequência numa imagem",
    "Como fizemos a revisão e o que os 29 estudos dizem", "As lacunas que viraram as nossas hipóteses"], P1, "0:15",
  "Primeira entrega: a revisão da literatura. Antes, vou mostrar o que cada técnica faz e explicar frequência, " +
  "porque vamos usar esses dois conceitos o tempo todo.");
{
  const s = novo("rev", "As técnicas (1/2): suavizar", P1, "0:50",
    "Estas são as técnicas que suavizam a foto, normalmente usadas para tirar ruído. Usamos doses fortes e um zoom " +
    "para dar para ver. O gaussiano troca cada pixel pela média ponderada dos vizinhos: borra tudo por igual. A " +
    "mediana troca cada pixel pelo valor do meio dos vizinhos, ótima para tirar pontinhos de ruído. O bilateral borra, " +
    "mas não atravessa bordas fortes: a pele fica lisa e o contorno continua nítido. E o Wiener tenta estimar o que é " +
    "ruído e tira só isso.");
  [["t_original.png", "Original", "a foto sem nada, para comparar"], ["t_gaussiano.png", "Gaussiano", "cada pixel vira a média ponderada dos vizinhos: borra tudo"],
    ["t_mediana.png", "Mediana", "cada pixel vira o valor do meio dos vizinhos: tira pontinhos de ruído"],
    ["t_bilateral.png", "Bilateral", "borra, mas não atravessa bordas fortes"], ["t_wiener.png", "Wiener", "estima o ruído e tenta tirar só ele"]].forEach(([f, n, d], i) => {
    tecnica(s, f, 0.5 + i * 1.82, 1.5, 1.64, n, d, i === 0 ? C.accent4 : C.accent1);
  });
  mensagem(s, "Para que servem: tirar ruído e \"limpar\" a foto. Todas apagam detalhe fino.", 5.95, 0.6);
  fonte(s, "Doses fortes e zoom no rosto, só para o efeito ficar visível.", 6.6);
}
{
  const s = novo("rev", "As técnicas (2/2): realçar, comprimir, reduzir", P1, "0:55",
    "Agora as outras famílias. O unsharp masking pega os detalhes, que são a diferença entre a foto e uma versão " +
    "borrada dela, e soma de volta: a foto fica mais nítida. O laplaciano faz parecido, realçando onde o brilho muda de " +
    "repente. A equalização de histograma espalha os tons de cinza para usar todo o contraste; o CLAHE faz isso em " +
    "pedacinhos da foto, com um limite para não exagerar. O JPEG comprime jogando fora detalhe fino e parte da cor. E " +
    "a última família diminui a foto e depois aumenta de novo, por interpolação ou por uma rede, o que se chama " +
    "super-resolução.");
  [["t_unsharp.png", "Unsharp masking", "soma de volta os detalhes: foto + força × (foto − borrada)", C.accent3],
    ["t_laplaciano.png", "Laplaciano", "realça onde o brilho muda de repente (as bordas)", C.accent3],
    ["t_equalizacao.png", "Equalização", "espalha os tons de cinza para usar todo o contraste", C.accent5],
    ["t_clahe.png", "CLAHE", "equaliza por pedacinhos da foto, com limite", C.accent5],
    ["t_jpeg.png", "JPEG", "comprime jogando fora detalhe fino e parte da cor", C.accent2],
    ["t_reamostragem.png", "Reduzir e ampliar", "diminui e reconstrói: bicúbica ou rede (super-resolução)", C.accent6]].forEach(([f, n, d, cor], i) => {
    const x = 0.5 + (i % 3) * 3.05, y = 1.5 + Math.floor(i / 3) * 2.3;
    img(s, FIG(f), x, y, 1.35, 1.35, n);
    txt(s, n, { x: x + 1.45, y: y + 0.05, w: 1.5, h: 0.6, fontSize: 14, bold: true, color: cor });
    txt(s, d, { x: x + 1.45, y: y + 0.65, w: 1.5, h: 1.4, fontSize: 11 });
  });
  mensagem(s, "Realçar e equalizar ACRESCENTAM ou ESPALHAM; comprimir e reduzir JOGAM FORA informação.", 6.17, 0.5);
}
{
  const s = novo("rev", "Desmistificando: o que é frequência numa imagem", P1, "0:45",
    "Agora, frequência. Toda imagem pode ser escrita como uma soma de ondas, como uma música é uma soma de notas " +
    "graves e agudas. As frequências baixas, os graves, guardam as formas e as manchas grandes: se você aperta os olhos, " +
    "ainda reconhece o cachorro. As altas, os agudos, guardam bordas, pelos e textura. O espectro de Fourier, à direita, " +
    "é um mapa de quanto existe de cada frequência: o centro são as baixas, as bordas do quadrado são as altas.");
  [["freq_cinza.png", "Imagem", "= baixas + altas"], ["freq_baixa.png", "Frequências baixas", "formas, manchas"],
    ["freq_alta.png", "Frequências altas", "bordas, pelos, textura"], ["freq_espectro.png", "Espectro de Fourier", "centro: baixas · borda: altas"]].forEach(([f, t, d], i) => {
    const x = 0.5 + i * 2.3;
    img(s, FIG(f), x, 1.5, 2.1, 2.1, t);
    txt(s, t, { x, y: 3.67, w: 2.1, h: 0.32, fontSize: 15, bold: true, color: C.text2, align: "center" });
    txt(s, d, { x, y: 3.99, w: 2.1, h: 0.3, fontSize: 12, color: C.accent4, align: "center" });
  });
  card(s, 0.5, 4.5, 9.0, 1.45);
  txt(s, [{ text: "Como numa música: ", options: { bold: true, color: C.accent1 } },
    { text: "frequência baixa = grave = formas grandes; frequência alta = agudo = detalhes finos. ", options: {} },
    { text: "Aperte os olhos olhando a foto: o que sobra são as baixas.", options: { italic: true } }],
    { x: 0.7, y: 4.55, w: 8.6, h: 1.35, fontSize: 16, valign: "middle" });
  mensagem(s, "Espectro = mapa de quanto a imagem tem de cada frequência.", 6.12, 0.55);
}
{
  const s = novo("rev", "Frequência: o que cada técnica faz com ela", P1, "0:50",
    "E o que as técnicas fazem com as frequências? Em cima, a foto; embaixo, o espectro de cada uma. No gráfico, a " +
    "linha mostra quanto existe de cada frequência, dos graves à esquerda aos agudos à direita. Desfocar derruba os " +
    "agudos: a linha laranja despenca e o espectro encolhe para o centro. Aguçar faz o contrário: a linha verde fica " +
    "acima da original nos agudos. Comprimir com JPEG corta um pouco dos agudos e mexe na cor. Então, quando alguém " +
    "diz que uma técnica 'mexe na alta frequência', é isto que está acontecendo.");
  ["original", "desfocar", "aguçar", "comprimir"].forEach((t, i) => {
    const x = 0.5 + i * 1.15;
    img(s, FIG(`esp_img_${i}.png`), x, 1.5, 1.05, 1.05, t);
    img(s, FIG(`esp_${i}.png`), x, 2.62, 1.05, 1.05, "espectro " + t);
    txt(s, t, { x: x - 0.05, y: 3.72, w: 1.15, h: 0.3, fontSize: 12, bold: true, color: [C.text2, C.accent2, C.accent3, C.accent6][i], align: "center" });
  });
  txt(s, "foto", { x: 0.5, y: 1.25, w: 1, h: 0.25, fontSize: 10, color: C.accent4 });
  img(s, FIG("esp_perfil.png"), 5.15, 1.45, 4.35, 2.6, "Quanto existe de cada frequência por técnica");
  [["Desfocar", "derruba os agudos (alta frequência)", C.accent2], ["Aguçar", "aumenta os agudos", C.accent3],
    ["Comprimir", "corta um pouco dos agudos e da cor", C.accent6]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 4.25, 2.85, 1.65);
    txt(s, t, { x: x + 0.15, y: 4.33, w: 2.55, h: 0.45, fontSize: 18, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 4.82, w: 2.55, h: 1.0, fontSize: 14 });
  });
  mensagem(s, "Toda técnica muda a \"mistura\" de frequências da foto, cada uma de um jeito.", 6.12, 0.55);
}
{
  const s = novo("rev", "Como fizemos a revisão: uma busca com regras", P1, "0:45",
    "Revisão sistemática é uma busca na literatura com regras definidas antes, para não escolher só os artigos que " +
    "confirmam o que a gente acha. Foram quatro passos: definir exatamente a pergunta; buscar com a mesma frase de " +
    "busca em sete bases de artigos; filtrar por critérios fixos, como ser de 2015 em diante e medir a acurácia; e ler " +
    "cada estudo com uma ficha padronizada. De setenta e seis artigos, ficaram vinte e nove.");
  [["1", "Pergunta", "o que exatamente vamos procurar: redes já treinadas, técnicas de \"melhoria\", efeito no acerto", "PICOC"],
    ["2", "Busca", "a mesma frase de busca em 7 bases (IEEE, arXiv, Scopus…)", "76 artigos"],
    ["3", "Filtro", "critérios fixos: desde 2015, mede acurácia, não é duplicata", "29 artigos"],
    ["4", "Ficha", "cada estudo lido com uma ficha padronizada + nota de qualidade", "20 com ficha"]].forEach(([n, t, d, num], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.5, 2.1, 4.4);
    circulo(s, x + 0.15, 1.62, 0.55, C.accent1, n, 18);
    txt(s, t, { x: x + 0.8, y: 1.65, w: 1.25, h: 0.5, fontSize: 18, bold: true, color: C.text2, valign: "middle" });
    txt(s, d, { x: x + 0.15, y: 2.35, w: 1.85, h: 2.2, fontSize: 13 });
    txt(s, num, { x: x + 0.1, y: 4.9, w: 1.9, h: 0.8, fontSize: 22, bold: true, color: C.accent1, align: "center", valign: "middle" });
    if (i < 3) seta(s, x + 2.11, 3.5, 0.18, 0.3);
  });
  mensagem(s, "De 76 artigos encontrados, 29 entraram na revisão.", 6.12, 0.55);
}
{
  const s = novo("rev", "Quase todos culpam a frequência, poucos a medem", P1, "0:35",
    "Avaliamos a qualidade de cada estudo com seis perguntas, como 'usa mais de uma rede?' ou 'publica o código?'. " +
    "Todos medem a acurácia e propõem uma explicação. Mas, apesar de quase todos culparem a 'alta frequência', só doze " +
    "de vinte medem de fato as frequências. É uma explicação muito repetida e pouco medida.");
  img(s, FIG("r_qualidade.png"), 0.4, 1.45, 5.9, 4.5, "Notas de qualidade dos estudos");
  card(s, 6.5, 1.5, 3.0, 2.25);
  txt(s, "12 de 20", { x: 6.6, y: 1.58, w: 2.8, h: 0.7, fontSize: 32, bold: true, color: C.accent2, align: "center" });
  txt(s, "medem as frequências, embora quase todos digam que \"a culpa é da alta frequência\"",
    { x: 6.65, y: 2.3, w: 2.7, h: 1.35, fontSize: 13, align: "center" });
  card(s, 6.5, 3.9, 3.0, 2.05);
  txt(s, "14 de 20", { x: 6.6, y: 3.98, w: 2.8, h: 0.7, fontSize: 32, bold: true, color: C.accent5, align: "center" });
  txt(s, "relatam efeito misto: ajuda num caso, atrapalha em outro", { x: 6.65, y: 4.7, w: 2.7, h: 1.15, fontSize: 13, align: "center" });
  mensagem(s, "A explicação \"é culpa da frequência\" é muito citada e pouco medida.", 6.12, 0.55);
}
{
  const s = novo("rev", "Pergunta 1: as técnicas pioram a rede?  Sim", P1, "0:45",
    "Primeira pergunta da revisão: as técnicas pioram a rede? Sim. Cada linha é um estudo: o ponto azul é o acerto " +
    "antes, o laranja depois. O desfoque forte derrubou a VGG-16 de 91 para 61 por cento; muito forte, para 17. Uma " +
    "rede que tira ruído, usada em fotos que já estavam limpas, tirou 18 pontos. A única exceção era o CLAHE, a " +
    "equalização por pedacinhos, que melhorava um pouquinho. Guardem esse, porque nós testamos.");
  img(s, FIG("r_estudos.png"), 0.4, 1.42, 6.2, 4.6, "Acerto antes e depois da técnica em cinco estudos");
  card(s, 6.75, 1.5, 2.75, 2.15);
  txt(s, "Como ler", { x: 6.9, y: 1.58, w: 2.5, h: 0.4, fontSize: 15, bold: true, color: C.accent1 });
  txt(s, "azul = acerto antes; laranja = depois. Quanto maior a barra, maior a perda.", { x: 6.9, y: 2.0, w: 2.5, h: 1.6, fontSize: 12 });
  card(s, 6.75, 3.8, 2.75, 2.15);
  txt(s, "top-5", { x: 6.9, y: 3.88, w: 2.5, h: 0.4, fontSize: 15, bold: true, color: C.accent1 });
  txt(s, "conta como acerto se a resposta certa está entre os 5 primeiros palpites da rede", { x: 6.9, y: 4.3, w: 2.5, h: 1.6, fontSize: 12 });
  mensagem(s, "Piorar é a regra. Exceção citada pela literatura: o CLAHE.", 6.12, 0.55);
}
{
  const s = novo("rev", "Pergunta 2: por que piora?", P1, "0:45",
    "Segunda pergunta: por que piora? A literatura dá quatro explicações, que se somam. Primeira: a técnica apaga " +
    "detalhes finos, a alta frequência, que a rede usa como pista. Segunda: redes treinadas em fotos reconhecem muito " +
    "pela textura, como os pelos; tirar a textura confunde. Terceira: a rede só viu fotos normais no treino; uma foto " +
    "borrada é como alguém falando com sotaque, o que se chama mudança de domínio. Quarta: um erro pequeno na foto " +
    "vai crescendo a cada camada da rede.");
  [["freq_alta.png", "Some a alta frequência", "a técnica apaga os detalhes finos que a rede usa como pista"],
    ["t_original.png", "Some a textura", "redes reconhecem muito pela textura (pelos, tecido)"],
    ["t_gaussiano.png", "Foto \"com sotaque\"", "a rede treinou com fotos normais; a processada é diferente do que ela viu"],
    ["t_jpeg.png", "O erro cresce", "um erro pequeno na foto aumenta a cada camada da rede"]].forEach(([f, t, d], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.5 + Math.floor(i / 2) * 2.25;
    card(s, x, y, 4.4, 2.05);
    img(s, FIG(f), x + 0.12, y + 0.12, 1.8, 1.8, t);
    circulo(s, x + 2.05, y + 0.15, 0.45, C.accent1, String(i + 1), 14);
    txt(s, t, { x: x + 2.58, y: y + 0.12, w: 1.75, h: 0.55, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    txt(s, d, { x: x + 2.05, y: y + 0.75, w: 2.25, h: 1.2, fontSize: 12 });
  });
  mensagem(s, "Quatro explicações que se somam, mas nenhuma diz QUANTO vai piorar.", 6.12, 0.55);
}
{
  const s = novo("rev", "Pergunta 3: dá para prever o dano antes de testar?", P1, "0:35",
    "Terceira pergunta: dá para saber quanto uma técnica vai atrapalhar sem testar? Hoje, não. A única forma é pegar " +
    "a técnica, rodar a rede em milhares de fotos e medir. Só um estudo, o de Yin e colegas, mediu em números quanto de " +
    "cada frequência muda. Ninguém construiu uma 'régua' geral, como um termômetro que mede antes de dar febre.");
  [["Técnica nova", C.accent4], ["?", C.accent2], ["Quanto vai piorar", C.text2]].forEach(([t, cor], i) => {
    const x = 0.6 + i * 3.1;
    card(s, x, 1.6, 2.5, 1.2, cor);
    txt(s, t, { x, y: 1.6, w: 2.5, h: 1.2, fontSize: i === 1 ? 44 : 18, bold: true, color: C.background1, align: "center", valign: "middle" });
    if (i < 2) seta(s, x + 2.57, 2.0, 0.45, 0.45);
  });
  card(s, 0.5, 3.1, 4.4, 2.8);
  txt(s, "Hoje", { x: 0.65, y: 3.18, w: 4, h: 0.4, fontSize: 17, bold: true, color: C.accent2 });
  txt(s, lista(["só testando: rodar a rede em milhares de fotos, técnica por técnica", "1 único estudo (Yin et al., 2019) mediu as frequências em números",
    "nenhum construiu uma régua que sirva para qualquer técnica"]), { x: 0.65, y: 3.65, w: 4.1, h: 2.2, fontSize: 13, paraSpaceAfter: 6 });
  card(s, 5.1, 3.1, 4.4, 2.8, C.accent1);
  txt(s, "O que faltava", { x: 5.25, y: 3.18, w: 4, h: 0.4, fontSize: 17, bold: true, color: C.background1 });
  txt(s, "uma \"régua\": olhar só a foto antes e depois da técnica e dizer quanto a rede vai piorar, sem precisar rodá-la. Como um termômetro, que mede antes da febre aparecer.",
    { x: 5.25, y: 3.65, w: 4.1, h: 2.2, fontSize: 14, color: C.background1 });
  mensagem(s, "Essa régua é o que o nosso artigo propõe.", 6.12, 0.55);
}
{
  const s = novo("rev", "Pergunta 4: quando o pré-processamento ajuda?", P1, "0:35",
    "Quarta pergunta: quando processar a foto ajuda? A literatura mostra uma regra simples. Ajuda quando a foto já " +
    "estava ruim e a técnica tira só o defeito, ou quando ela apenas redistribui o contraste sem apagar detalhe. " +
    "Atrapalha quando a foto estava limpa e a técnica apaga detalhe que a rede usava.");
  txt(s, "Ajuda quando…", { x: 0.5, y: 1.42, w: 4.4, h: 0.4, fontSize: 18, bold: true, color: C.accent3 });
  txt(s, "Atrapalha quando…", { x: 5.1, y: 1.42, w: 4.4, h: 0.4, fontSize: 18, bold: true, color: C.accent2 });
  [["a foto já está ruim", "tem ruído de verdade e o filtro tira só o ruído (VGG-16: 94,6% → 97,0%)"],
    ["só redistribui", "espalha o contraste sem apagar detalhe (CLAHE)"],
    ["entra no treino", "a rede aprende com fotos processadas, ou recebe a processada como informação extra"]].forEach(([t, d], i) => {
    const y = 1.9 + i * 1.38;
    card(s, 0.5, y, 4.4, 1.25, C.background2);
    txt(s, t, { x: 0.65, y: y + 0.08, w: 4.1, h: 0.4, fontSize: 15, bold: true, color: C.accent3 });
    txt(s, d, { x: 0.65, y: y + 0.5, w: 4.1, h: 0.7, fontSize: 12 });
  });
  [["a foto está limpa", "e a técnica apaga detalhe que a rede usava"], ["só o teste é processado", "a rede treinou com fotos normais e vê fotos diferentes"],
    ["descarta informação", "comprimir forte, borrar forte: o que saiu não volta"]].forEach(([t, d], i) => {
    const y = 1.9 + i * 1.38;
    card(s, 5.1, y, 4.4, 1.25, C.background2);
    txt(s, t, { x: 5.25, y: y + 0.08, w: 4.1, h: 0.4, fontSize: 15, bold: true, color: C.accent2 });
    txt(s, d, { x: 5.25, y: y + 0.5, w: 4.1, h: 0.7, fontSize: 12 });
  });
  mensagem(s, "Regra da literatura: redistribuir ajuda, descartar atrapalha.", 6.12, 0.55);
}
{
  const s = novo("rev", "O que faltava na literatura, e o que fomos testar", P1, "0:40",
    "Resumindo, faltavam quatro coisas. Técnicas como equalização e aguçamento quase não foram testadas. Todos medem " +
    "a dose pelo parâmetro do algoritmo, como o sigma, e esse número não vale entre técnicas: sigma 1 no desfoque não " +
    "dá para comparar com qualidade 90 no JPEG. Ninguém separa a rede só estranhar a foto de a informação ter sumido. E " +
    "a explicação por frequência fica sem números. Cada lacuna virou algo que fomos testar, e é isso que Beatriz vai " +
    "mostrar agora.");
  [["Técnicas pouco testadas", "equalização, aguçamento e super-resolução quase não aparecem", "testar 14 técnicas, em várias doses"],
    ["Dose medida pelo parâmetro", "σ = 1 no desfoque não se compara com qualidade 90 no JPEG", "medir a dose pelo que muda na foto"],
    ["Estranhar ou perder?", "a rede só estranha a foto, ou a informação sumiu?", "re-treinar a rede e ver se ela se recupera"],
    ["Frequência sem números", "todos dizem \"é a frequência\", quase ninguém mede", "uma fórmula que mede e prevê o dano"]].forEach(([t, d, f], i) => {
    const y = 1.5 + i * 1.12;
    card(s, 0.5, y, 5.4, 1.0);
    txt(s, t, { x: 0.65, y: y + 0.06, w: 5.1, h: 0.4, fontSize: 15, bold: true, color: C.accent2 });
    txt(s, d, { x: 0.65, y: y + 0.48, w: 5.1, h: 0.45, fontSize: 12 });
    seta(s, 5.97, y + 0.35);
    card(s, 6.3, y, 3.2, 1.0, C.accent1);
    txt(s, f, { x: 6.42, y, w: 2.96, h: 1.0, fontSize: 14, bold: true, color: C.background1, valign: "middle" });
  });
  mensagem(s, "Lacuna na literatura  →  o que fomos testar na aplicação e no artigo", 6.12, 0.55);
}

// ======================================================================================
// PARTE 2 — APLICAÇÃO (P2)
// ======================================================================================
sec("Parte 2 — Aplicação");
divisor("apl", "Aplicação", "Como medimos o efeito de cada técnica?",
  ["As fotos e as redes que usamos", "As cinco perguntas que o sistema responde (E0 a E4)",
    "Por que programamos tudo do zero, e como conferimos", "Os resultados ficam para a parte 4"], P2, "0:15",
  "Valeu, Júlio. Meu nome é Beatriz e vou mostrar a segunda entrega, a aplicação: o sistema que construímos para " +
  "medir tudo isso. Depois sigo com a fórmula do artigo, e os resultados ficam com Kamilla.");
{
  const s = novo("apl", "As fotos e as redes que usamos", P2, "0:50",
    "Usamos três bases de fotos. O CIFAR-10 tem fotos minúsculas, de 32 por 32 pixels, em dez categorias, como avião, " +
    "gato e navio. O Imagenette tem dez categorias do ImageNet em 224 pixels. E o ImageNet é a base mais famosa: usamos " +
    "as cinquenta mil fotos de teste, de mil categorias. Vejam a diferença de detalhe: a mesma foto em 32 e em 224 " +
    "pixels. Usamos doze redes já treinadas por outras pessoas e congeladas, ou seja, não reaprendem nada. Dez são CNNs, " +
    "que olham a foto por janelinhas que deslizam, e duas são transformers, que cortam a foto em pedaços e relacionam " +
    "os pedaços entre si.");
  [["CIFAR-10", "32 px · 10 classes", ["base_cifar_0.png", "base_cifar_2.png", "base_cifar_5.png"]],
    ["Imagenette", "224 px · 10 classes", ["base_nette_0.png", "base_nette_2.png", "base_nette_3.png"]],
    ["ImageNet", "224 px · 1000 classes · 50 mil fotos", ["base_inet_0.png", "base_inet_1.png", "base_inet_3.png"]]].forEach(([t, d, fs_], i) => {
    const y = 1.45 + i * 0.95;
    txt(s, t, { x: 0.5, y: y + 0.05, w: 1.5, h: 0.4, fontSize: 15, bold: true, color: C.accent3 });
    txt(s, d, { x: 0.5, y: y + 0.42, w: 1.65, h: 0.45, fontSize: 10, color: C.accent4 });
    fs_.forEach((f, k) => img(s, FIG(f), 2.2 + k * 0.92, y, 0.85, 0.85, t));
  });
  txt(s, "A mesma foto em…", { x: 5.2, y: 1.42, w: 4.3, h: 0.35, fontSize: 14, bold: true, color: C.text2 });
  img(s, FIG("base_cao32.png"), 5.2, 1.8, 2.0, 2.0, "Foto em 32 pixels");
  img(s, FIG("base_cao224.png"), 7.45, 1.8, 2.0, 2.0, "Foto em 224 pixels");
  txt(s, "32 × 32 px", { x: 5.2, y: 3.82, w: 2.0, h: 0.3, fontSize: 12, color: C.accent4, align: "center" });
  txt(s, "224 × 224 px", { x: 7.45, y: 3.82, w: 2.0, h: 0.3, fontSize: 12, color: C.accent4, align: "center" });
  [["10 CNNs", "olham a foto por janelinhas que deslizam (ResNet, VGG, ConvNeXt…)", C.accent1],
    ["2 transformers", "cortam a foto em pedaços e relacionam os pedaços (ViT, Swin)", C.accent6],
    ["congeladas", "já treinadas e não reaprendem: como seriam usadas na prática", C.text2]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 4.4, 2.85, 1.55);
    txt(s, t, { x: x + 0.15, y: 4.47, w: 2.55, h: 0.4, fontSize: 16, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 4.9, w: 2.55, h: 1.0, fontSize: 12 });
  });
  mensagem(s, "14 técnicas × 106 doses × 12 redes: mais de 37 milhões de classificações só no ImageNet.", 6.12, 0.55);
}
{
  const s = novo("apl", "O sistema responde cinco perguntas (E0 a E4)", P2, "1:00",
    "O sistema é organizado em cinco experimentos, que chamamos de E0 a E4, e cada um responde uma pergunta simples. " +
    "E0: nossas técnicas estão certas? Comparamos com bibliotecas conhecidas. E1: qual frequência a rede usa? Apagamos " +
    "uma faixa de frequência de cada vez, como na foto, e medimos o estrago. E2, o principal: quanto cada técnica " +
    "atrapalha em cada dose? E3: dá para prever esse estrago só olhando a foto? É onde nasce a fórmula. E E4: se a " +
    "rede for re-treinada com as fotos processadas, ela se recupera? Um detalhe importante: todas as técnicas e redes " +
    "usam exatamente as mesmas fotos, para a comparação ser justa.");
  [["E0", "Nossas técnicas estão certas?", "comparamos com OpenCV, PIL e SciPy", "verif_dif.png"],
    ["E1", "Qual frequência a rede usa?", "apagamos uma faixa de frequência por vez", "oraculo_sem_baixa.png"],
    ["E2", "Quanto cada técnica atrapalha?", "14 técnicas × 106 doses × 12 redes", "cao_gauss_1.png"],
    ["E3", "Dá para prever o estrago?", "olhando só a foto: aqui nasce a fórmula", "esp_1.png"],
    ["E4", "Re-treinar resolve?", "re-treinamos a rede com as fotos processadas", "t_jpeg.png"]].forEach(([e, q, d, f], i) => {
    const y = 1.45 + i * 0.93;
    card(s, 0.5, y, 9.0, 0.83);
    circulo(s, 0.62, y + 0.1, 0.63, C.accent3, e, 14);
    txt(s, q, { x: 1.4, y: y + 0.04, w: 6.5, h: 0.42, fontSize: 16, bold: true, color: C.text2, valign: "middle" });
    txt(s, d, { x: 1.4, y: y + 0.44, w: 6.5, h: 0.35, fontSize: 12, color: C.accent4 });
    img(s, FIG(f), 8.65, y + 0.04, 0.75, 0.75, q);
  });
  mensagem(s, "Comparação justa: todas as técnicas e redes usam exatamente as mesmas fotos.", 6.2, 0.5);
}
{
  const s = novo("apl", "Programado do zero, e conferido", P2, "0:40",
    "Em vez de só chamar uma biblioteca pronta, programamos cada técnica nós mesmos, com NumPy, como nas aulas. Mas " +
    "como saber se está certo? Comparamos pixel a pixel com a versão de bibliotecas famosas, como o OpenCV. Aqui está " +
    "o bilateral: a nossa versão, a do OpenCV, e a diferença ampliada vinte vezes, que é quase toda branca. Em todas as " +
    "técnicas, a diferença média ficou abaixo de dois tons, numa escala de 255. E essa conferência achou problemas " +
    "nas próprias bibliotecas.");
  [["verif_nossa.png", "Nossa versão"], ["verif_opencv.png", "OpenCV"], ["verif_dif.png", "Diferença × 20"]].forEach(([f, t], i) => {
    const x = 0.5 + i * 2.1;
    img(s, FIG(f), x, 1.5, 1.9, 1.9, t);
    txt(s, t, { x, y: 3.45, w: 1.9, h: 0.3, fontSize: 14, bold: true, color: C.text2, align: "center" });
  });
  txt(s, "branco = sem diferença", { x: 4.7, y: 3.75, w: 1.9, h: 0.3, fontSize: 11, color: C.accent4, align: "center" });
  card(s, 6.85, 1.5, 2.65, 2.3, C.accent3);
  txt(s, "< 2 de 255", { x: 6.95, y: 1.6, w: 2.45, h: 0.7, fontSize: 28, bold: true, color: C.background1, align: "center" });
  txt(s, "tons de diferença média, em todas as técnicas e doses: invisível", { x: 7.0, y: 2.35, w: 2.35, h: 1.35, fontSize: 13, color: C.background1, align: "center" });
  card(s, 0.5, 4.15, 9.0, 1.8);
  txt(s, "Problemas que a conferência achou nas bibliotecas", { x: 0.7, y: 4.22, w: 8.5, h: 0.4, fontSize: 15, bold: true, color: C.accent2 });
  txt(s, lista(["Wiener do SciPy: deixava bordas escuras", "Bilateral do OpenCV: mede a cor de outro jeito e borra menos",
    "CLAHE em fotos pequenas: valores diferentes davam a mesma imagem"]), { x: 0.7, y: 4.65, w: 8.6, h: 1.25, fontSize: 13, paraSpaceAfter: 3 });
  mensagem(s, "Programar do zero garantiu que sabemos exatamente o que cada técnica faz.", 6.12, 0.55);
}

// ======================================================================================
// PARTE 3 — ARTIGO: A FÓRMULA (P2)
// ======================================================================================
sec("Parte 3 — Artigo: a fórmula");
divisor("art", "Artigo: a fórmula", "Dá para prever o dano sem rodar a rede?",
  ["Como medir a diferença entre duas fotos (PSNR, SSIM, LPIPS)", "Por que essas medidas não bastam",
    "A fórmula (IRE): ingredientes, como foi achada e o que significa", "Demonstrações numa foto de verdade"], P2, "0:15",
  "Agora a terceira entrega, o artigo. A ideia central é uma fórmula que olha só a foto antes e depois da técnica e " +
  "prevê quanto a rede vai piorar. Vou construí-la passo a passo.");
{
  const s = novo("art", "Desmistificando: a diferença entre duas fotos", P2, "0:50",
    "Para prever o estrago, o primeiro candidato é medir o quanto a foto mudou. A medida mais comum é o PSNR: compara " +
    "pixel a pixel, tira a diferença, eleva ao quadrado, faz a média e põe numa escala de decibéis. Quanto maior, mais " +
    "parecidas: acima de 40 é invisível, perto de 30 já dá para notar. Aqui, a foto comprimida, o mapa da diferença, em " +
    "que mais escuro é mais diferente, e o PSNR de 33. Há também o SSIM, que compara brilho, contraste e estrutura em " +
    "pedacinhos, de 0 a 1, e o LPIPS, que usa outra rede neural para julgar a diferença como uma pessoa julgaria. A " +
    "pergunta é: alguma delas prevê se a rede vai errar?");
  [["cao_original.png", "Original"], ["ingr_jpeg.png", "JPEG (qualidade 40)"], ["psnr_dif_jpeg.png", "Onde mudou (escuro)"]].forEach(([f, t], i) => {
    const x = 0.5 + i * 1.95;
    img(s, FIG(f), x, 1.5, 1.8, 1.8, t);
    txt(s, t, { x: x - 0.05, y: 3.35, w: 1.9, h: 0.3, fontSize: 12, bold: true, color: C.text2, align: "center" });
  });
  card(s, 6.4, 1.5, 3.1, 2.15, C.accent2);
  txt(s, `PSNR = ${br(DID.psnr_foto.jpeg)} dB`, { x: 6.5, y: 1.6, w: 2.9, h: 0.6, fontSize: 24, bold: true, color: C.background1, align: "center" });
  txt(s, "maior = mais parecidas; > 40 dB: invisível; ~30 dB: já dá para notar", { x: 6.55, y: 2.25, w: 2.8, h: 1.3, fontSize: 12, color: C.background1, align: "center" });
  [["PSNR", "diferença pixel a pixel (média dos quadrados, em decibéis)"], ["SSIM", "compara brilho, contraste e estrutura em pedacinhos; de 0 a 1"],
    ["LPIPS", "outra rede neural julga o quanto as fotos parecem diferentes"]].forEach(([t, d], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 3.9, 2.85, 1.95);
    txt(s, t, { x: x + 0.15, y: 3.98, w: 2.55, h: 0.45, fontSize: 18, bold: true, color: C.accent2 });
    txt(s, d, { x: x + 0.15, y: 4.45, w: 2.55, h: 1.3, fontSize: 13 });
  });
  mensagem(s, "Elas medem quanto a foto mudou. Mas isso diz quanto a REDE vai errar?", 6.05, 0.6);
}
{
  const s = novo("art", "Mesmo PSNR, estragos muito diferentes", P2, "0:50",
    "Aqui está o problema, com dados reais do ImageNet. À esquerda, uma equalização leve e um JPEG de qualidade 40 " +
    "têm quase o mesmo PSNR: para essa medida, estragaram a foto igualmente. Mas a rede mudou de ideia em 4 por cento " +
    "das fotos com a equalização e em 22 com o JPEG: mais de cinco vezes. À direita, nitidez e bilateral, de novo com o " +
    "mesmo PSNR, e o bilateral faz três vezes mais estrago. A última linha é a previsão da nossa fórmula, o IRE, que vou " +
    "explicar a seguir: ela acerta a diferença. O que ela enxerga que o PSNR não enxerga?");
  const D = DEMO.mesmo_psnr;
  [[["hist_eq@2", "Equalização (leve)"], ["jpeg@10", "JPEG (qualidade 40)"]], [["unsharp@4", "Nitidez (0,75)"], ["bilateral@4", "Bilateral (σs 3)"]]].forEach((par, k) => {
    const x0 = 0.5 + k * 4.6;
    card(s, x0, 1.45, 4.4, 4.55);
    par.forEach(([c, nome], j) => {
      const x = x0 + 0.15 + j * 2.1, d = D[c];
      img(s, FIG(`demo_${c.replace("@", "_")}.png`), x, 1.55, 1.95, 1.95, nome);
      txt(s, nome, { x: x - 0.05, y: 3.55, w: 2.05, h: 0.3, fontSize: 12, bold: true, color: C.text2, align: "center" });
      txt(s, `PSNR ${br(d.psnr)} dB`, { x, y: 3.9, w: 1.95, h: 0.35, fontSize: 14, color: C.accent4, align: "center" });
      txt(s, `${br(d.flip)}%`, { x, y: 4.3, w: 1.95, h: 0.6, fontSize: 28, bold: true, color: d.flip > 15 ? C.accent2 : C.accent3, align: "center" });
      txt(s, "a rede mudou de ideia", { x, y: 4.88, w: 1.95, h: 0.3, fontSize: 11, color: C.accent4, align: "center" });
      txt(s, `nossa fórmula: ${br(d.ire)}%`, { x, y: 5.3, w: 1.95, h: 0.4, fontSize: 13, bold: true, color: C.text2, align: "center" });
    });
  });
  mensagem(s, "O PSNR diz que são iguais; a rede discorda; a nossa fórmula acerta a diferença.", 6.12, 0.55);
}
{
  const s = novo("art", "Desmistificando: amplitude e fase", P2, "0:40",
    "A resposta passa por um conceito de Fourier: cada onda tem duas informações. A amplitude é quanto daquela onda " +
    "existe; a fase é onde ela está posicionada. Um experimento clássico: juntamos a amplitude do cachorro com a fase " +
    "da igreja. O resultado parece a igreja! O contrário parece o cachorro. Ou seja, a forma, a estrutura da imagem, " +
    "mora na fase.");
  [["cao_original.png", "Cachorro"], ["igreja_original.png", "Igreja"]].forEach(([f, t], i) => {
    img(s, FIG(f), 0.5 + i * 2.0, 1.55, 1.8, 1.8, t);
    txt(s, t, { x: 0.5 + i * 2.0, y: 3.4, w: 1.8, h: 0.3, fontSize: 14, bold: true, color: C.text2, align: "center" });
  });
  seta(s, 4.45, 2.2, 0.5, 0.5);
  [["troca_amp_cao_fase_igreja.png", "amplitude do cachorro\n+ fase da igreja"], ["troca_amp_igreja_fase_cao.png", "amplitude da igreja\n+ fase do cachorro"]].forEach(([f, t], i) => {
    img(s, FIG(f), 5.2 + i * 2.2, 1.55, 1.8, 1.8, t);
    txt(s, t, { x: 5.05 + i * 2.2, y: 3.4, w: 2.1, h: 0.55, fontSize: 12, color: C.accent4, align: "center" });
  });
  [["Amplitude", "quanto de cada onda existe", C.accent1], ["Fase", "onde cada onda está: a forma, a estrutura", C.accent2]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 4.6;
    card(s, x, 4.15, 4.4, 1.15);
    txt(s, t, { x: x + 0.2, y: 4.23, w: 4.0, h: 0.4, fontSize: 18, bold: true, color: cor });
    txt(s, d, { x: x + 0.2, y: 4.65, w: 4.0, h: 0.5, fontSize: 15 });
  });
  card(s, 0.5, 5.5, 9.0, 1.15, C.accent2);
  txt(s, "A foto com a fase da igreja vira igreja: a estrutura mora na fase.",
    { x: 0.7, y: 5.55, w: 8.6, h: 1.05, fontSize: 19, bold: true, color: C.background1, align: "center", valign: "middle" });
}
{
  const s = novo("art", "A ideia da fórmula: três ingredientes", P2, "0:50",
    "A nossa fórmula, o Índice de Risco Espectral, ou IRE, compara a foto antes e depois da técnica e mede três coisas. " +
    "Primeiro, a energia: quanto o brilho mudou em cada frequência, como no mapa de diferença. Segundo, a cor: quanto " +
    "as cores mudaram, algo que o PSNR quase não vê. Terceiro, a estrutura: quanto a fase, a forma da imagem, deixou de " +
    "bater com a original, o que acabamos de ver. O risco é a soma desses três, cada um com um peso que a fórmula " +
    "aprende para cada rede. E o detalhe principal: não precisa rodar a rede.");
  img(s, FIG("ingr_jpeg.png"), 0.5, 1.55, 1.75, 1.75, "Foto comprimida");
  txt(s, "foto processada\n(JPEG)", { x: 0.45, y: 3.35, w: 1.85, h: 0.55, fontSize: 12, color: C.accent4, align: "center" });
  [["ingr_energia.png", "1  Energia", "quanto o brilho mudou em cada frequência", C.accent1],
    ["ingr_cor.png", "2  Cor", "quanto as cores mudaram", C.accent3],
    ["troca_amp_cao_fase_igreja.png", "3  Estrutura", "quanto a fase (a forma) deixou de bater", C.accent2]].forEach(([f, t, d, cor], i) => {
    const x = 2.55 + i * 2.35;
    card(s, x, 1.45, 2.2, 2.55);
    img(s, FIG(f), x + 0.4, 1.52, 1.4, 1.4, t);
    txt(s, t, { x: x + 0.1, y: 2.95, w: 2.0, h: 0.4, fontSize: 15, bold: true, color: cor, align: "center" });
    txt(s, d, { x: x + 0.1, y: 3.35, w: 2.0, h: 0.6, fontSize: 11, align: "center" });
  });
  card(s, 0.5, 4.2, 9.0, 1.15, C.background2);
  txt(s, [{ text: "Risco = ", options: { color: C.text2 } }, { text: "peso × energia", options: { color: C.accent1 } },
    { text: "  +  ", options: { color: C.text2 } }, { text: "peso × cor", options: { color: C.accent3 } },
    { text: "  +  ", options: { color: C.text2 } }, { text: "peso × estrutura", options: { color: C.accent2 } }],
    { x: 0.6, y: 4.2, w: 8.8, h: 1.15, fontSize: 24, bold: true, align: "center", valign: "middle" });
  txt(s, "Os pesos dizem quanto cada rede é sensível a cada ingrediente; são aprendidos uma vez, com dados.",
    { x: 0.5, y: 5.45, w: 9, h: 0.4, fontSize: 13, color: C.accent4, align: "center" });
  mensagem(s, "IRE = Índice de Risco Espectral. Não precisa rodar a rede: só compara a foto antes e depois.", 6.12, 0.55);
}
{
  const s = novo("art", "Como a fórmula foi achada, passo a passo", P2, "1:05",
    "Como chegamos nesses três ingredientes? Por tentativas, sempre com um teste justo: cada versão tinha que prever " +
    "uma técnica que ela nunca tinha visto, como uma prova com questão inédita. A nota é o R ao quadrado: zero é um " +
    "chute, um é acerto perfeito. Passo 1, a ideia da literatura: só a energia que mudou. Nota 0,13, quase chute: ela " +
    "achava que a equalização estragava muito, porque mexe em muita energia, mas não estraga. Passo 2, deixar as " +
    "primeiras mudanças pesarem mais: 0,23. Passo 3, a virada: acrescentar a estrutura, a fase. A nitidez muda muita " +
    "coisa, mas mantém a forma, e a nota saltou para 0,85. Passo 4: o JPEG era previsto seis vezes menor do que era, " +
    "porque faltava a cor. Com ela, 0,87.");
  txt(s, "Nota de 0 (chute) a 1 (perfeito), prevendo uma técnica que a fórmula nunca viu", { x: 0.5, y: 1.4, w: 9, h: 0.3, fontSize: 13, italic: true, color: C.accent4 });
  [["1", "Só energia", 0.13, "ideia da literatura: errava feio na equalização, que mexe muito e quase não estraga", C.accent4],
    ["2", "+ curva", 0.23, "as primeiras mudanças pesam mais que as seguintes", C.accent1],
    ["3", "+ estrutura (fase)", 0.85, "a virada: a nitidez muda muito, mas mantém a forma", C.accent2],
    ["4", "+ cor", 0.87, "o JPEG era previsto 6× menor: faltava a cor", C.accent3]].forEach(([n, t, r2, d, cor], i) => {
    const x = 0.5 + i * 2.3, base = 3.65, h = 1.85 * r2 + 0.05;
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.45, y: base - h, w: 1.2, h, fill: { color: cor }, line: { color: cor } });
    txt(s, br(r2, 2), { x: x + 0.2, y: base - h - 0.45, w: 1.7, h: 0.42, fontSize: 20, bold: true, color: cor, align: "center" });
    card(s, x, 3.75, 2.1, 2.2);
    circulo(s, x + 0.1, 3.85, 0.42, cor, n, 14);
    txt(s, t, { x: x + 0.58, y: 3.83, w: 1.47, h: 0.46, fontSize: 13, bold: true, color: C.text2, valign: "middle" });
    txt(s, d, { x: x + 0.12, y: 4.4, w: 1.88, h: 1.5, fontSize: 11 });
  });
  mensagem(s, "Também testamos e descartamos outras ideias; ficou a forma mais simples que funcionou.", 6.12, 0.55);
}
{
  const s = novo("art", "A fórmula, escrita de verdade", P2, "0:35",
    "Escrita em matemática, a fórmula é esta, com as mesmas três cores. D é a energia que mudou em cada faixa de " +
    "frequência; D cor é o mesmo nas cores; e um menos rô é a perda de estrutura, que vale zero quando a fase se " +
    "mantém. As letras w, c e u são os pesos aprendidos para cada rede, e gama, menor que um, faz as primeiras mudanças " +
    "pesarem mais.");
  card(s, 0.5, 1.45, 9.0, 1.5, C.background2);
  txt(s, [{ text: "Risco = ", options: { color: C.text2 } },
    { text: "Σ w·D", options: { color: C.accent1 } }, { text: "γ", options: { color: C.accent1, superscript: true } },
    { text: "  +  ", options: { color: C.text2 } },
    { text: "Σ c·D", options: { color: C.accent3 } }, { text: "cor", options: { color: C.accent3, subscript: true } },
    { text: "γ", options: { color: C.accent3, superscript: true } },
    { text: "  +  ", options: { color: C.text2 } },
    { text: "Σ u·(1 − ρ)", options: { color: C.accent2 } }, { text: "γ", options: { color: C.accent2, superscript: true } }],
    { x: 0.6, y: 1.5, w: 8.8, h: 0.85, fontSize: 30, bold: true, align: "center", valign: "middle" });
  [["energia", 2.15, C.accent1], ["cor", 4.75, C.accent3], ["estrutura", 7.15, C.accent2]].forEach(([t, x, cor]) =>
    txt(s, t, { x, y: 2.38, w: 1.6, h: 0.4, fontSize: 14, bold: true, color: cor, align: "center" }));
  [["D", "energia que mudou em cada faixa de frequência", C.accent1], ["D cor", "o mesmo, nas cores", C.accent3],
    ["1 − ρ", "perda de estrutura: 0 se a fase se mantém", C.accent2], ["w, c, u", "pesos de cada rede, aprendidos com dados", C.text2],
    ["γ < 1", "as primeiras mudanças pesam mais", C.accent4], ["Σ", "soma sobre todas as faixas de frequência", C.accent4]].forEach(([t, d, cor], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 3.15 + Math.floor(i / 2) * 0.97;
    card(s, x, y, 4.4, 0.85);
    txt(s, t, { x: x + 0.15, y, w: 1.2, h: 0.85, fontSize: 16, bold: true, color: cor, valign: "middle" });
    txt(s, d, { x: x + 1.35, y, w: 2.95, h: 0.85, fontSize: 13, valign: "middle" });
  });
  mensagem(s, "Mesmos três ingredientes, agora em símbolos.", 6.12, 0.55);
}
{
  const s = novo("art", "De risco para \"chance de mudar de ideia\"", P2, "0:35",
    "E como o risco vira uma chance? Pela conta 1 menos e elevado a menos o risco. Pensem em andar na chuva: cada gota " +
    "é uma chance de se molhar, e a chance de continuar seco cai rápido com o número de gotas. Aqui, cada pedaço de " +
    "mudança na foto é uma chance de a rede mudar de ideia. Risco 0,01 dá um por cento; risco 1 dá 63. E se a chance de " +
    "mudar de ideia for no máximo um por cento, a perda de acerto também será, o que vira uma dose segura.");
  img(s, FIG("d_risco_prob.png"), 0.4, 1.45, 5.5, 4.55, "Curva do risco para a chance de mudar de ideia");
  card(s, 6.1, 1.5, 3.4, 2.2);
  txt(s, "Como andar na chuva", { x: 6.25, y: 1.58, w: 3.1, h: 0.4, fontSize: 16, bold: true, color: C.accent1 });
  txt(s, "cada gota é uma chance de se molhar; cada pedaço de mudança na foto, uma chance de a rede mudar de ideia",
    { x: 6.25, y: 2.0, w: 3.15, h: 1.6, fontSize: 13 });
  card(s, 6.1, 3.85, 3.4, 2.15, C.accent2);
  txt(s, "Por isso serve de limite", { x: 6.25, y: 3.93, w: 3.1, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "só erra a mais quem muda de ideia: chance de mudar ≤ 1% → perda ≤ 1 p.p.", { x: 6.25, y: 4.35, w: 3.15, h: 1.55, fontSize: 13, color: C.background1 });
  mensagem(s, "Chance de mudar de ideia = 1 − e^(−risco):  risco 0 → 0%;  risco 1 → 63%.", 6.12, 0.55);
}
{
  const s = novo("art", "Demonstração 1: o que a fórmula enxerga", P2, "0:40",
    "Voltando ao par da nitidez com o bilateral, que têm o mesmo PSNR. Na primeira coluna, o que mudou, ampliado: a " +
    "nitidez mexe em muitas bordas. Na segunda, onde mudou no espectro. Na terceira, a perda de estrutura em cada faixa. " +
    "A nitidez muda muita coisa, mas a estrutura fica praticamente intacta. O bilateral apaga a textura fina e a " +
    "estrutura se perde nas frequências altas. É isso que o PSNR mistura e a fórmula separa.");
  img(s, FIG("d_anatomia.png"), 0.4, 1.42, 6.4, 4.6, "Diferença, espectro da diferença e perda de estrutura");
  card(s, 7.0, 1.5, 2.5, 2.2, C.accent3);
  txt(s, "Nitidez", { x: 7.12, y: 1.58, w: 2.3, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "mexe em muitas bordas, mas a estrutura quase não muda", { x: 7.12, y: 2.0, w: 2.3, h: 1.6, fontSize: 13, color: C.background1 });
  card(s, 7.0, 3.85, 2.5, 2.2, C.accent2);
  txt(s, "Bilateral", { x: 7.12, y: 3.93, w: 2.3, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "apaga textura fina: a estrutura se perde nas frequências altas", { x: 7.12, y: 4.35, w: 2.3, h: 1.6, fontSize: 13, color: C.background1 });
  mensagem(s, "Mesmo PSNR, estruturas diferentes: o PSNR mistura tudo; a fórmula separa.", 6.12, 0.55);
}
{
  const s = novo("art", "Demonstração 2: a fórmula calculada numa foto", P2, "0:40",
    "Aqui a fórmula foi calculada de verdade nesta foto, com os pesos aprendidos para a ResNet-50. Cada barra é uma " +
    "técnica, e as cores mostram de onde vem o risco. Para esta foto, ela prevê 6, 4, 18 e 20 por cento de chance de a " +
    "rede mudar de ideia. Nas cinquenta mil fotos, a ResNet-50 mudou de ideia em 8, 5, 23 e 21 por cento: a ordem e a " +
    "escala batem. Com isso, passo para Kamilla, que vai mostrar os resultados.");
  img(s, FIG("d_calculadora.png"), 0.5, 1.42, 9.0, 3.85, "Risco do IRE na foto, por técnica e por ingrediente");
  grade(s, 0.5, 5.35, [3.0, 1.5, 1.5, 1.5, 1.5], 0.36, [
    ["ResNet-50", "Nitidez", "Equalização", "Bilateral", "JPEG q40"],
    ["Previsto nesta foto", ...DEMO.calculadora.map((r) => br(r.p, 0) + "%")],
    ["Observado nas 50 mil fotos", ...DEMO.calculadora.map((r) => br(r.obs, 0) + "%")],
  ], { fs: 12, cab: C.accent2 });
}

// ======================================================================================
// PARTE 4 — RESULTADOS DA APLICAÇÃO E DO ARTIGO (P3)
// ======================================================================================
sec("Parte 4 — Resultados");
divisor("res", "Resultados", "O que medimos, e o que a fórmula consegue?",
  ["Toda técnica tem um limiar; a ilusão do aguçamento", "Qualidade visual × rede; frequências; JPEG e cor; re-treinar",
    "A fórmula: precisão e técnicas que ela nunca viu", "Dose segura, hipóteses testadas e conclusões"], P3, "0:15",
  "Valeu, Beatriz. Meu nome é Kamilla e vou mostrar os resultados: primeiro os da aplicação, técnica por técnica, " +
  "depois os da fórmula, e fecho com as conclusões.");
{
  const s = novo("aplres", "Desmistificando: dose e limiar", P3, "0:45",
    "Para ler os resultados, dois conceitos. Dose é o quanto aplicamos da técnica, como o sigma do desfoque. Limiar é a " +
    "dose em que a rede perde um ponto de acerto. No gráfico, o acerto cai conforme o desfoque aumenta e cruza a linha de " +
    "menos um ponto em sigma 0,55, meio pixel. E para saber se uma diferença é real ou sorte, usamos testes estatísticos " +
    "que comparam as mesmas fotos antes e depois, e repetimos a conta sorteando as fotos para ter uma margem de erro.");
  img(s, FIG("g_limiar.png"), 0.4, 1.45, 5.6, 4.6, "Desfoque contra queda do acerto, com o limiar");
  [["Dose", "quanto aplicamos: o σ do desfoque, a força da nitidez, a qualidade do JPEG", C.accent3],
    ["Limiar", "a dose em que a rede perde 1 ponto de acerto", C.accent2],
    ["Real ou sorte?", "testes estatísticos nas mesmas fotos, com margem de erro", C.accent1]].forEach(([t, d, cor], i) => {
    const y = 1.5 + i * 1.55;
    card(s, 6.2, y, 3.3, 1.4);
    txt(s, t, { x: 6.35, y: y + 0.08, w: 3.0, h: 0.4, fontSize: 16, bold: true, color: cor });
    txt(s, d, { x: 6.35, y: y + 0.5, w: 3.0, h: 0.85, fontSize: 13 });
  });
  mensagem(s, "Desfoque: o limiar é de meio pixel. Algo que ninguém percebe olhando.", 6.2, 0.5);
}
{
  const s = novo("aplres", "Resultado 1: toda técnica tem um limiar", P3, "0:40",
    "Cada gráfico é uma técnica; cada linha, uma base de fotos. Acima de zero a técnica ajudaria, abaixo atrapalha. Em " +
    "azul, as fotos pequenas: o estrago começa cedo e cresce rápido. Nas fotos grandes, as redes aguentam doses maiores, " +
    "mas todas as técnicas acabam atrapalhando, inclusive as que só acrescentam detalhe, como a nitidez.");
  img(s, ART("curvas_dose.png"), 0.5, 1.42, 9.0, 4.55, "Curvas dose-resposta de seis técnicas");
  mensagem(s, "Nas fotos pequenas, nenhuma dose de nenhuma técnica melhorou a rede.", 6.07, 0.6);
}
{
  const s = novo("aplres", "Resultado 2: o mapa dos limiares", P3, "0:45",
    "Este mapa resume tudo. Cada linha é uma técnica, cada coluna uma rede, e o número é o limiar, a dose em que a rede " +
    "perde um ponto. Verde quer dizer que a técnica cumpre o que promete, por exemplo dez por cento mais nitidez, antes " +
    "de atrapalhar a rede. Reparem no desfoque gaussiano: em torno de meio pixel em praticamente todas as redes.");
  img(s, FIG("p_janelas_operacionais.png"), 0.5, 1.42, 9.0, 3.6, "Limiar por técnica e por rede");
  [["Como ler", "linha = técnica; coluna = rede; número = limiar (dose que custa 1 ponto)"], ["Verde", "a técnica cumpre o que promete antes de atrapalhar a rede"],
    ["~0,5 px", "limiar do desfoque em todas as 12 redes"]].forEach(([n, d], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 5.15, 2.85, 1.5);
    txt(s, n, { x: x + 0.15, y: 5.22, w: 2.55, h: 0.45, fontSize: 18, bold: true, color: C.accent3 });
    txt(s, d, { x: x + 0.15, y: 5.68, w: 2.55, h: 0.9, fontSize: 12 });
  });
}
{
  const s = novo("aplres", "Resultado 3: a nitidez parecia ajudar, mas era ilusão", P3, "0:50",
    "No Imagenette, a nitidez leve aumentou o acerto nas sete redes, até 2,7 pontos. Parecia a exceção. Mas o Imagenette " +
    "tem só dez categorias, e a rede escolhe entre mil. Contando só as dez, as barras verdes, o ganho some. A nitidez só " +
    "tirava a rede de categorias vizinhas que nem estavam na prova, como outra raça de cachorro. No ImageNet completo, " +
    "a mesma dose custa até 1,5 ponto. E o CLAHE, a exceção da literatura, só piorou.");
  img(s, FIG("g_hormese.png"), 0.4, 1.45, 5.7, 4.55, "Ganho com nitidez leve: 1000 contra 10 categorias");
  card(s, 6.3, 1.5, 3.2, 2.15);
  txt(s, "O truque", { x: 6.45, y: 1.58, w: 2.9, h: 0.45, fontSize: 18, bold: true, color: C.accent2 });
  txt(s, "a prova tinha 10 categorias, mas a rede escolhe entre 1000. A nitidez só a tirava de categorias vizinhas fora da prova.",
    { x: 6.45, y: 2.05, w: 2.95, h: 1.55, fontSize: 12 });
  card(s, 6.3, 3.85, 3.2, 2.15, C.accent3);
  txt(s, "No ImageNet", { x: 6.45, y: 3.93, w: 2.9, h: 0.45, fontSize: 18, bold: true, color: C.background1 });
  txt(s, "com as 1000 categorias valendo, a mesma dose custa até 1,5 p.p.", { x: 6.45, y: 4.4, w: 2.95, h: 1.5, fontSize: 13, color: C.background1 });
  mensagem(s, "O jeito de medir pode criar um ganho que não existe.", 6.12, 0.55);
}
{
  const s = novo("aplres", "Resultado 4: bonito para nós × bom para a rede", P3, "0:40",
    "E a qualidade que nós vemos? Medimos com o BRISQUE, uma nota automática de qualidade visual, que não precisa da " +
    "foto original. Cada ponto é uma dose; o canto de cima à direita seria melhor para pessoas e para a rede ao mesmo " +
    "tempo. Nas fotos pequenas, a foto só fica mais bonita às custas da rede. Nas grandes, a nitidez leve melhora a " +
    "nota visual quase sem custo: 16 por cento melhor, perdendo só 0,1 ponto.");
  img(s, FIG("p_tradeoff_brisque.png"), 0.5, 1.45, 9.0, 2.5, "Qualidade visual contra acurácia");
  [["BRISQUE", "nota automática de qualidade visual (menor = melhor)", C.accent1], ["Fotos pequenas", "ficar mais bonita custa acerto da rede", C.accent2],
    ["Fotos grandes", "nitidez leve: 16% mais bonita, só 0,1 p.p. a menos", C.accent3]].forEach(([t, d, cor], i) => {
    const x = 0.5 + i * 3.05;
    card(s, x, 4.15, 2.85, 1.75);
    txt(s, t, { x: x + 0.15, y: 4.23, w: 2.55, h: 0.45, fontSize: 17, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 4.7, w: 2.55, h: 1.1, fontSize: 13 });
  });
  mensagem(s, "Em foto grande existe uma nitidez \"de graça\"; em foto pequena, não.", 6.07, 0.6);
}
{
  const s = novo("aplres", "Resultado 5: qual frequência a rede usa", P3, "0:45",
    "Lembram do experimento E1? Apagamos uma faixa de frequência de cada vez, como nestas fotos: sem as baixas, sobra " +
    "só o contorno; sem as altas, sobra a foto borrada. No gráfico, quanto a rede perde em cada caso. Nas fotos " +
    "pequenas, qualquer faixa custa pouco. Nas grandes, quase tudo está nas baixas: tirar as baixas derruba de 30 a 64 " +
    "pontos. O ViT, um transformer, depende quase só delas, e por isso aguenta melhor o desfoque. Em média, ele é a rede " +
    "mais resistente; VGG e ResNets, as mais frágeis.");
  img(s, ART("bandas_criticas.png"), 0.5, 1.45, 9.0, 2.46, "Queda do acerto ao apagar cada faixa de frequência");
  [["oraculo_sem_baixa.png", "sem as baixas"], ["oraculo_sem_alta.png", "sem as altas"]].forEach(([f, t], i) => {
    img(s, FIG(f), 0.5 + i * 1.55, 4.05, 1.4, 1.4, t);
    txt(s, t, { x: 0.45 + i * 1.55, y: 5.47, w: 1.5, h: 0.3, fontSize: 11, bold: true, color: C.text2, align: "center" });
  });
  [["Fotos grandes", "quase toda a informação útil está nas frequências baixas", C.accent2],
    ["ViT", "usa quase só as baixas: é a rede que mais aguenta o desfoque", C.accent6]].forEach(([t, d, cor], i) => {
    const x = 3.7 + i * 2.95;
    card(s, x, 4.05, 2.8, 1.75);
    txt(s, t, { x: x + 0.15, y: 4.12, w: 2.5, h: 0.45, fontSize: 17, bold: true, color: cor });
    txt(s, d, { x: x + 0.15, y: 4.58, w: 2.5, h: 1.15, fontSize: 13 });
  });
  mensagem(s, "A frequência que importa depende do tamanho da foto e do tipo de rede.", 6.12, 0.55);
}
{
  const s = novo("aplres", "Resultado 6: no JPEG, quem atrapalha é a cor", P3, "0:45",
    "O JPEG guarda a cor com metade da resolução, porque o nosso olho quase não nota. Vejam: à esquerda o pedaço da " +
    "foto, no meio a informação de cor completa e à direita a cor pela metade, em blocos. No gráfico, a linha azul é o " +
    "JPEG normal e a laranja guarda a cor inteira. Mesmo na qualidade máxima, cem, o normal já custa até 0,6 ponto, e " +
    "guardando a cor inteira o custo é praticamente zero. É uma melhoria de graça.");
  [["jpeg_cor_original.png", "pedaço da foto"], ["jpeg_cor_inteira.png", "cor completa"], ["jpeg_cor_metade.png", "cor pela metade"]].forEach(([f, t], i) => {
    const x = 0.5 + i * 1.8;
    img(s, FIG(f), x, 1.45, 1.6, 1.6, t);
    txt(s, t, { x: x - 0.1, y: 3.08, w: 1.8, h: 0.3, fontSize: 12, bold: true, color: C.text2, align: "center" });
  });
  card(s, 5.95, 1.45, 3.55, 1.95);
  txt(s, "Na qualidade 100", { x: 6.1, y: 1.53, w: 3.3, h: 0.4, fontSize: 16, bold: true, color: C.accent3 });
  txt(s, [{ text: "cor pela metade: até −0,6 p.p.", options: { color: C.accent2, bold: true, breakLine: true } },
    { text: "cor inteira: ≈ 0", options: { color: C.accent3, bold: true, breakLine: true } },
    { text: "Invisível para o olho, não para a rede.", options: {} }], { x: 6.1, y: 1.95, w: 3.3, h: 1.4, fontSize: 14, paraSpaceAfter: 4 });
  img(s, ART("jpeg_cor.png"), 0.5, 3.5, 9.0, 2.5, "JPEG com cor pela metade contra cor inteira");
  mensagem(s, "Dica de graça: salvar o JPEG com a cor inteira (chamado 4:4:4).", 6.17, 0.5);
}
{
  const s = novo("aplres", "Resultado 7: re-treinar a rede resolve?", P3, "0:45",
    "E se re-treinarmos a rede com as fotos processadas? Depende. No desfoque e na nitidez, sim: a rede só estava " +
    "estranhando, como quando a gente ouve alguém com sotaque e, com prática, entende. No desfoque, só reajustar umas " +
    "estatísticas internas da rede, sem treinar nada, já leva o acerto de 39 para 85 por cento. Já no JPEG forte e na " +
    "mediana, a informação foi embora, como uma página rasgada: mesmo re-treinando, falta até 13 pontos.");
  img(s, FIG("g_retreino.png"), 0.4, 1.45, 6.0, 4.6, "Acerto da rede original, reajustada e re-treinada");
  card(s, 6.6, 1.5, 2.9, 2.2, C.accent3);
  txt(s, "Sotaque", { x: 6.75, y: 1.58, w: 2.6, h: 0.4, fontSize: 17, bold: true, color: C.background1 });
  txt(s, "desfoque e nitidez: com prática (re-treino), a rede volta a entender", { x: 6.75, y: 2.0, w: 2.65, h: 1.6, fontSize: 13, color: C.background1 });
  card(s, 6.6, 3.85, 2.9, 2.2, C.accent2);
  txt(s, "Página rasgada", { x: 6.75, y: 3.93, w: 2.6, h: 0.4, fontSize: 17, bold: true, color: C.background1 });
  txt(s, "JPEG forte e mediana: a informação sumiu; falta até 13 p.p.", { x: 6.75, y: 4.35, w: 2.65, h: 1.6, fontSize: 13, color: C.background1 });
  mensagem(s, "Desfocar e aguçar: re-treine. Comprimir forte: re-treinar ajuda pouco.", 6.12, 0.55);
}
{
  const s = novo("artres", "Resultado 8: a fórmula prevê melhor", P3, "0:45",
    "Agora os resultados da fórmula. A nota é o R ao quadrado: zero é chute, um é acerto perfeito, como nos exemplos à " +
    "direita. E o teste é justo: cada técnica é prevista sem ter sido vista, e todas as medidas recebem o mesmo tipo de " +
    "ajuste. O parâmetro do algoritmo explica menos da metade; o PSNR, quase nada. A nossa fórmula chega a 0,91, acima " +
    "do LPIPS. A barra cinza usa a própria rede para medir, então é um teto, não um concorrente.");
  img(s, FIG("g_preditores.png"), 0.4, 1.45, 5.6, 4.4, "Nota de cada medida no ImageNet");
  fonte(s, "* precisa rodar a rede em cada foto: serve de teto", 5.88, 0.5, 5.6);
  img(s, FIG("r2_ilustrado.png"), 6.1, 1.45, 3.4, 1.9, "Exemplo ilustrativo de R²");
  card(s, 6.1, 3.5, 3.4, 2.4, C.accent2);
  txt(s, "Teste justo", { x: 6.25, y: 3.58, w: 3.1, h: 0.4, fontSize: 16, bold: true, color: C.background1 });
  txt(s, "como uma prova com questão inédita: cada técnica é prevista sem ter sido vista. Em 6 técnicas novas, escolhidas depois, a nota foi 0,81 a 0,97.",
    { x: 6.25, y: 4.0, w: 3.15, h: 1.85, fontSize: 12, color: C.background1 });
  mensagem(s, "Fórmula: 0,86 a 0,91.  Parâmetro do algoritmo: 0,24 a 0,48.  PSNR: até 0,14.", 6.2, 0.5);
}
{
  const s = novo("artres", "Resultado 9: dose segura, sem rodar a rede", P3, "0:45",
    "Na prática: aplicamos a técnica em doses crescentes, medimos só a foto, calculamos o risco e paramos antes do " +
    "limite. Como a fórmula pode errar numa técnica nova, deixamos uma folga, como um elevador para dez pessoas com a " +
    "placa dizendo oito. Calculamos essa folga escondendo cada técnica e vendo o quanto a fórmula errou nela. Sem folga, " +
    "só um terço a metade das técnicas novas ficavam seguras; com a folga, treze de catorze, e todas as seis técnicas " +
    "novas.");
  [["Aplicar", "doses crescentes"], ["Medir", "só a foto"], ["Calcular", "o risco"], ["Parar", "antes do limite"]].forEach(([t, d], i) => {
    const x = 0.5 + i * 2.3;
    card(s, x, 1.45, 2.05, 1.2);
    circulo(s, x + 0.12, 1.6, 0.5, C.accent2, String(i + 1), 16);
    txt(s, t, { x: x + 0.7, y: 1.55, w: 1.3, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
    txt(s, d, { x: x + 0.7, y: 1.95, w: 1.3, h: 0.6, fontSize: 12 });
    if (i < 3) seta(s, x + 2.07, 1.9, 0.21, 0.3);
  });
  img(s, FIG("d_cobertura.png"), 0.4, 2.8, 5.4, 3.2, "Técnicas novas seguras com e sem folga");
  card(s, 6.0, 2.85, 3.5, 1.6);
  txt(s, "A folga", { x: 6.15, y: 2.92, w: 3.2, h: 0.4, fontSize: 16, bold: true, color: C.accent2 });
  txt(s, "como um elevador para 10 pessoas com a placa dizendo 8", { x: 6.15, y: 3.33, w: 3.25, h: 1.05, fontSize: 13 });
  card(s, 6.0, 4.55, 3.5, 1.45, C.accent3);
  txt(s, "13 de 14 · 6 de 6", { x: 6.15, y: 4.6, w: 3.2, h: 0.55, fontSize: 22, bold: true, color: C.background1 });
  txt(s, "técnicas novas seguras em todas as redes", { x: 6.15, y: 5.15, w: 3.25, h: 0.75, fontSize: 12, color: C.background1 });
  mensagem(s, "O preço da segurança: a dose recomendada é de 1/3 a 1/2 da dose que seria segura.", 6.2, 0.5);
}
{
  const s = novo("artres", "As hipóteses da revisão, testadas", P3, "0:30",
    "Fechando o ciclo: as hipóteses que saíram das lacunas da revisão. Seis foram confirmadas. Só uma ficou parcial: em " +
    "algumas técnicas existe uma faixa em que a foto melhora sem custo para a rede; em outras, não.");
  const S = { t: "Confirmada", fill: C.accent3, cor: C.background1, b: true };
  const Pc = { t: "Parcial", fill: C.accent5, cor: C.text1, b: true };
  grade(s, 0.5, 1.45, [0.6, 5.6, 1.35, 1.45], [0.5, 0.58, 0.58, 0.58, 0.58, 0.58, 0.58, 0.58], [
    ["#", "Hipótese (veio da revisão)", "Resultado", "Número"],
    ["H1", "As técnicas pioram a rede, mais quanto maior a dose", S, "14 de 14"],
    ["H2", "Medir pelo que muda na foto prevê melhor que o parâmetro", S, "0,2 → 0,9"],
    ["H3", "A frequência que importa depende da foto e da rede", S, "baixas em 224 px"],
    ["H4", "Desfoque/nitidez = sotaque; JPEG/mediana = página rasgada", S, "até 13 p.p."],
    ["H5", "A estrutura (fase) melhora a previsão", S, "0,23 → 0,85"],
    ["H6", "Existe uma faixa em que a foto melhora sem custo", Pc, "só algumas"],
    ["H7", "A fórmula prevê técnicas nunca vistas", S, "0,86–0,91"],
  ], { fs: 13, cab: C.accent2, al: ["center", "left", "center", "center"] });
  mensagem(s, "Revisão → hipóteses → aplicação → artigo: 6 confirmadas, 1 parcial.", 6.2, 0.5);
}
{
  const s = novo("artres", "O que levar para casa", P3, "0:40",
    "Para fechar, quatro lições e três limites. Em fotos limpas, não 'melhore' sem testar. Se precisar processar, fique " +
    "abaixo do limiar ou use a dose segura. No JPEG, guarde a cor inteira. E meça a dose pelo que a técnica faz com a " +
    "foto, principalmente com a estrutura. Os limites: não fizemos um estudo com pessoas avaliando as fotos; a folga de " +
    "segurança foi testada com poucas técnicas; e tudo vale para fotos limpas, em fotos realmente ruins processar pode ajudar.");
  [["Não \"melhore\" sem testar", "em fotos limpas, quase nada ajudou", C.accent2], ["Respeite o limiar", "ou use a dose segura da fórmula", C.accent1],
    ["JPEG: cor inteira", "melhoria de graça para a rede", C.accent3], ["Meça pela foto", "a estrutura (fase), não o número do algoritmo", C.accent6]].forEach(([t, d, cor], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.45 + Math.floor(i / 2) * 1.35;
    card(s, x, y, 4.4, 1.2);
    circulo(s, x + 0.15, y + 0.3, 0.6, cor, String(i + 1), 18);
    txt(s, t, { x: x + 0.9, y: y + 0.12, w: 3.4, h: 0.45, fontSize: 17, bold: true, color: C.text2 });
    txt(s, d, { x: x + 0.9, y: y + 0.6, w: 3.4, h: 0.45, fontSize: 14 });
  });
  card(s, 0.5, 4.25, 9.0, 2.4);
  txt(s, "Limites", { x: 0.7, y: 4.33, w: 8, h: 0.4, fontSize: 17, bold: true, color: C.accent4 });
  txt(s, lista(["Sem estudo com pessoas: \"melhorar\" = a técnica cumprir o que promete + nota automática (BRISQUE)",
    "A folga de segurança foi testada com 14 a 20 técnicas: pouco para uma garantia forte",
    "Só fotos limpas: em fotos realmente ruins, processar pode ajudar"]), { x: 0.7, y: 4.78, w: 8.6, h: 1.8, fontSize: 14, paraSpaceAfter: 6 });
}
{
  const s = novo("livre", "Encerramento", P3, "0:20",
    "Resumindo numa frase: o que deixa a foto bonita para nós pode atrapalhar a rede, e dá para prever o quanto " +
    "olhando a estrutura da foto. Revisão, aplicação e artigo estão no repositório. Agradecemos a atenção e ficamos à " +
    "disposição para perguntas.");
  card(s, 0.5, 0.85, 9.0, 5.85, C.text2);
  txt(s, "Agradecemos a atenção!", { x: 0.8, y: 1.15, w: 8.4, h: 0.9, fontSize: 36, bold: true, color: C.background1, align: "center", valign: "middle" });
  txt(s, "Bonito para nós ≠ melhor para a rede, e dá para prever o quanto pela estrutura da foto.",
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
    "Apresentação final de Processamento Digital de Imagens: revisão sistemática, aplicação e artigo.",
    "Versão didática: cada conceito é explicado, com imagem ou exemplo, antes de ser usado.", "",
    `**Duração planejada:** ${mmss(total)} de fala (sem contar as perguntas).`, "",
    "| Parte | Quem | Slides | Tempo | Palavras |", "|---|---|---|---|---|"];
  [[P1, "Abertura e revisão sistemática"], [P2, "Aplicação e a fórmula do artigo"], [P3, "Resultados e conclusão"]].forEach(([q, nome]) => {
    const ns = roteiro.filter((r) => r.quem === q).map((r) => r.n);
    L.push(`| ${nome} | ${q} | ${Math.min(...ns)}–${Math.max(...ns)} | ${mmss(por[q])} | ${pal[q]} |`);
  });
  const resumiveis = ["Quase todos culpam a frequência, poucos a medem", "A fórmula, escrita de verdade",
    "Resultado 4: bonito para nós × bom para a rede"]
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
