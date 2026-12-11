const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };

let relogio;
function avisar(texto) {
  const a = $("#aviso");
  a.textContent = texto;
  a.classList.add("on");
  clearTimeout(relogio);
  relogio = setTimeout(() => a.classList.remove("on"), 1800);
}
async function copiar(texto, rotulo) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const t = el("<textarea></textarea>");
    t.value = texto;
    document.body.append(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    if (!ok) return avisar("Não foi possível copiar");
  }
  avisar("Copiado: " + (rotulo || texto));
}

const CORES = [
  ["Aubergine Gleam", "Fundo principal", "#301728", "48, 23, 40", "0, 52, 17, 81", "#F6F4F2", 55, "aubergine"],
  ["Background", "Fundo mais escuro", "#020708", "2, 7, 8", "75, 13, 0, 97", "#F6F4F2", 15, "background"],
  ["Off-white", "Fundo claro", "#F6F4F2", "246, 244, 242", "0, 1, 2, 4", "#301728", 15, "off-white"],
  ["Areia", "Apoio claro", "#E7E1DA", "231, 225, 218", "0, 3, 6, 9", "#301728", 8, "areia"],
  ["Âmbar Mel", "Detalhes e contraste", "#DBA956", "219, 169, 86", "0, 23, 61, 14", "#301728", 7, "ambar"],
];

for (const [nome, uso, hex, rgb, cmyk, texto, pct] of CORES) {
  $("#proporcao").append(el(`<div title="${nome} ${pct}%" style="width:${pct}%;background:${hex}"></div>`));
  const card = el(`<div class="cor" style="--c:${hex};--t:${texto}">
    <button class="amostra copia" data-copia="${hex}"><b>${nome}</b><span>${uso} · ${pct}% de uso</span></button></div>`);
  for (const [k, v, c] of [["HEX", hex, hex], ["RGB", rgb, `rgb(${rgb})`], ["CMYK", cmyk, cmyk]])
    card.append(el(`<button class="valor copia" data-copia="${c}" aria-label="Copiar ${k} de ${nome}"><i>${k}</i><span>${v}</span></button>`));
  $("#paleta").append(card);
}
$("#copiar-css").onclick = () => copiar(
  ":root {\n" + CORES.map((c) => `  --augium-${c[7]}: ${c[2]};`).join("\n") +
  "\n  --augium-gradiente: linear-gradient(90deg, #EED5A5, #DBA956);\n}", "variáveis CSS");
$("#copiar-hex").onclick = () => copiar(CORES.map((c) => `${c[0]}: ${c[2]}`).join("\n"), "todos os HEX");

const NIVEIS = [
  ["Título", "Medium · 64 / 105% · −2%", "Contabilidade para quem quer fazer certo.", "font-weight:500;font-size:clamp(32px,4.4vw,64px);line-height:1.05;letter-spacing:-.02em", "font-weight:500;font-size:64px;line-height:1.05;letter-spacing:-0.02em;"],
  ["Subtítulo", "Medium · 36 / 120% · −1%", "Imposto de Renda para investidores", "font-weight:500;font-size:clamp(24px,3vw,36px);line-height:1.2;letter-spacing:-.01em", "font-weight:500;font-size:36px;line-height:1.2;letter-spacing:-0.01em;"],
  ["Texto", "Regular · 20 / 150%", "Traduzimos a contabilidade para a sua língua: o que você paga, quanto e por quê.", "font-size:20px", "font-weight:400;font-size:20px;line-height:1.5;"],
  ["Rótulo", "SemiBold · 14 · caixa-alta · +18%", "Imposto de Renda · Mercado digital", "font-weight:600;font-size:14px;letter-spacing:.18em;text-transform:uppercase", "font-weight:600;font-size:14px;letter-spacing:0.18em;text-transform:uppercase;"],
  ["Números", "Light · 96 · −3%", "27,5%", "font-weight:300;font-size:clamp(56px,7vw,96px);line-height:1;letter-spacing:-.03em", "font-weight:300;font-size:96px;line-height:1;letter-spacing:-0.03em;"],
];
for (const [nome, spec, ex, estilo, css] of NIVEIS)
  $("#hierarquia").append(el(`<div class="nivel"><div><strong>${nome}</strong><small>${spec}</small></div>
    <div style="${estilo}">${ex}</div>
    <button class="botao copia" data-copia="font-family: 'Figtree', sans-serif; ${css}">Copiar CSS</button></div>`));

const FUNDOS = { aubergine: "#301728", background: "#020708", ambar: "#DBA956", "gradiente-dourado": "linear-gradient(90deg,#EED5A5,#DBA956)", areia: "#E7E1DA", "off-white": "#F6F4F2", branco: "#FFFFFF" };
const NOME_COR = { aubergine: "aubergine", background: "background", ambar: "âmbar", areia: "areia", "off-white": "off-white", branco: "branco", "gradiente-dourado": "gradiente dourado" };
const ORDEM = ["ave-ambar--nome-off-white", "ave-gradiente-dourado--nome-off-white", "ave-ambar--nome-aubergine", "ambar", "off-white", "aubergine"];

function rotuloCor(nome) {
  const partes = nome.replace("--registro", "").split("--").slice(1).filter((p) => !p.startsWith("fundo-"));
  const t = partes.map((p) => p.startsWith("ave-") ? "ave " + NOME_COR[p.slice(4)] : p.startsWith("nome-") ? "nome " + NOME_COR[p.slice(5)] : NOME_COR[p]).join(" · ");
  return t[0].toUpperCase() + t.slice(1);
}
// cor mais "clara ou escura" do arquivo decide o fundo da prévia
function fundoPrevia(nome) {
  const n = nome.replace("--registro", "").split("--").pop().replace("nome-", "");
  return n === "aubergine" || n === "background" ? FUNDOS["off-white"] : FUNDOS.aubergine;
}
function cartao(item, titulo, fundo, cheia) {
  const f = item.files;
  const previa = f.svg || f.png;
  const links = ["svg", "png", "pdf"].filter((x) => f[x]).map((x) => `<a href="${f[x]}" download aria-label="Baixar ${titulo} em ${x.toUpperCase()}">${x.toUpperCase()}</a>`).join("");
  const copiaSvg = f.svg ? `<button data-svg="${f.svg}">Copiar SVG</button>` : "";
  return el(`<div class="card"><div class="previa${cheia ? " cheia" : ""}" style="--bg:${fundo};--ar:${item.tipo === "simbolo" ? "1" : "16/10"}">
    <img src="${previa}" alt="${titulo}" loading="lazy"></div><h5>${titulo}</h5><div class="baixar">${links}${copiaSvg}</div></div>`);
}

const filtro = { tipo: "assinatura", fpeca: "assinatura", fundo: "aubergine" };
const peso = (i) => { const x = ORDEM.indexOf(i.nome.replace("--registro", "").split("--").slice(1).join("--")); return x < 0 ? 99 : x; };
function logos() {
  const reg = $("#registro").checked;
  const g = $("#grade-logos");
  g.replaceChildren(...CATALOGO.filter((i) => !i.fundo && i.tipo === filtro.tipo && i.reg === reg)
    .sort((a, b) => peso(a) - peso(b)).map((i) => cartao(i, rotuloCor(i.nome), fundoPrevia(i.nome))));
  const zip = { assinatura: "assinatura", reduzida: "assinatura-reduzida", simbolo: "simbolo", logotipo: "logotipo" }[filtro.tipo];
  $("#zip-tipo").href = `zip/augium-${reg ? "com-registro" : zip}.zip`;
  $("#zip-tipo").textContent = reg ? "Baixar versões com ® (.zip)" : "Baixar este grupo (.zip)";
}
function fundos() {
  $("#grade-fundos").replaceChildren(...CATALOGO.filter((i) => i.fundo === filtro.fundo && i.tipo === filtro.fpeca)
    .map((i) => cartao(i, rotuloCor(i.nome), FUNDOS[i.fundo], true)));
}
for (const [k, cor] of Object.entries(FUNDOS))
  $("#abas-fundo").append(el(`<button data-v="${k}" class="${k === filtro.fundo ? "on" : ""}"><span style="display:inline-block;width:10px;height:10px;margin-right:6px;background:${cor};border:1px solid #8886"></span>${NOME_COR[k][0].toUpperCase() + NOME_COR[k].slice(1)}</button>`));
$$(".abas").forEach((aba) => aba.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $$("button", aba).forEach((x) => x.classList.toggle("on", x === b));
  filtro[aba.dataset.filtro] = b.dataset.v;
  aba.dataset.filtro === "tipo" ? logos() : fundos();
}));
$("#registro").onchange = logos;
logos();
fundos();

document.addEventListener("click", async (e) => {
  const c = e.target.closest(".copia");
  if (c) return copiar(c.dataset.copia, c.dataset.copia.startsWith("<link") ? "código da fonte" : c.dataset.copia.startsWith("font-family") ? "CSS do texto" : c.dataset.copia);
  const s = e.target.closest("[data-svg]");
  if (s) {
    try {
      const r = await fetch(s.dataset.svg);
      if (!r.ok) throw 0;
      await copiar(await r.text(), "código SVG");
    } catch { avisar("Não foi possível copiar o SVG"); }
  }
});

for (const [n, nome] of [[15, "Redes sociais"], [16, "Documentos e propostas"], [17, "Apresentações"], [18, "Digital"], [19, "Plataforma do cliente"], [20, "Papelaria"]]) {
  const b = el(`<button aria-label="Ampliar: ${nome}"><img src="img/manual-${n}.jpg" alt="${nome}" loading="lazy"></button>`);
  b.onclick = () => { $("#zoom img").src = `img/manual-${n}.jpg`; $("#zoom img").alt = nome; $("#zoom").showModal(); };
  $("#galeria").append(b);
}
$("#zoom").onclick = (e) => { if (e.target === $("#zoom")) $("#zoom").close(); };

const mb = (p) => (TAMANHOS[p] / 1048576).toLocaleString("pt-BR", { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " MB";
const PACOTES = [
  ["zip/augium-kit-completo.zip", "Kit completo", "Logos, fonte, padrão, manual e apresentação"],
  ["docs/augium-manual-da-marca.pdf", "Manual da marca", "PDF"],
  ["docs/augium-apresentacao-da-marca.pdf", "Apresentação da marca", "PDF"],
  ["zip/augium-assinatura.zip", "Assinatura principal", "SVG, PNG e PDF"],
  ["zip/augium-assinatura-reduzida.zip", "Assinatura reduzida", "SVG, PNG e PDF"],
  ["zip/augium-simbolo.zip", "Símbolo", "SVG, PNG e PDF"],
  ["zip/augium-logotipo.zip", "Logotipo", "SVG, PNG e PDF"],
  ["zip/augium-sobre-fundos.zip", "Sobre fundos", "SVG e PNG"],
  ["zip/augium-com-registro.zip", "Versões com ®", "SVG, PNG e PDF"],
  ["zip/augium-fontes-figtree.zip", "Fonte Figtree", "TTF e licença"],
];
for (const [href, nome, info] of PACOTES)
  $("#lista").append(el(`<div class="linha"><div><b>${nome}</b><small>${info} · ${mb(href)}</small></div><a class="botao" href="${href}" download>Baixar</a></div>`));
for (const [href, nome, info] of [["#logos", "Logos", "SVG, PNG e PDF"], ["#cores", "Cores", "Copie com um clique"], ["#tipografia", "Fonte", "Figtree"], ["#downloads", "Downloads", "Pacotes em .zip"]])
  $("#atalhos").append(el(`<a href="${href}">${nome}<small>${info}</small></a>`));

$("#padrao-png").onclick = () => {
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = c.height = 4000;
    const x = c.getContext("2d");
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) x.drawImage(img, i * 800, j * 800, 800, 800);
    c.toBlob((b) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = "augium-padrao-4000px.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  };
  img.src = "img/augium-padrao.svg";
};

const lateral = $("#lateral"), abrir = $("#abrir");
const menu = (v) => { lateral.classList.toggle("aberta", v); abrir.setAttribute("aria-expanded", v); abrir.textContent = v ? "Fechar" : "Menu"; };
abrir.onclick = () => menu(!lateral.classList.contains("aberta"));
$$("a", lateral).forEach((a) => a.addEventListener("click", () => menu(false)));

const secoes = $$("main section");
function marcar() {
  let atual = secoes[0];
  for (const s of secoes) if (s.getBoundingClientRect().top < innerHeight * 0.35) atual = s;
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) atual = secoes.at(-1);
  $$("nav a").forEach((a) => a.classList.toggle("on", a.hash === "#" + atual.id));
}
addEventListener("scroll", marcar, { passive: true });
marcar();
