// ---------- Elementos ----------
const display = document.getElementById('display');
const historico = document.getElementById('historico');
const teclado = document.getElementById('teclado');

// ---------- Estado ----------
let atual = '0';          // número em digitação (string)
let anterior = null;      // número guardado antes do operador
let operador = null;      // '+', '−', '×', '÷' ou null
let sobrescrever = false; // próximo dígito começa um número novo?
let textoHistorico = '';  // ex.: "12 + 3 =" após o igual
let erro = false;

// ---------- Utilidades ----------
const formatar = texto => texto.replace('.', ',');

function calcular(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);
  let resultado;

  switch (op) {
    case '+': resultado = a + b; break;
    case '−': resultado = a - b; break;
    case '×': resultado = a * b; break;
    case '÷':
      if (b === 0) return null;      // divisão por zero
      resultado = a / b;
      break;
  }
  // evita 0.1 + 0.2 = 0.30000000000000004
  return Number(resultado.toFixed(10));
}

// ---------- Única função que mexe na tela ----------
function atualizarTela() {
  display.textContent = erro ? 'Erro' : formatar(atual);
  display.classList.toggle('longo', display.textContent.length > 9);
  display.classList.toggle('erro', erro);
  historico.textContent = operador ? `${formatar(anterior)} ${operador}` : textoHistorico;
}

// ---------- Ações (só alteram o estado) ----------
function comecarNumero() {
  if (!sobrescrever) return;
  atual = '0';
  sobrescrever = false;
  if (operador === null) textoHistorico = '';
}

function digitar(digito) {
  comecarNumero();
  if (atual.replace(/[-.]/g, '').length >= 12) return;
  if (atual === '0') atual = digito;
  else if (atual === '-0') atual = '-' + digito;
  else atual += digito;
}

function decimal() {
  comecarNumero();
  if (!atual.includes('.')) atual += '.';
}

function escolherOperador(op) {
  // Encadeamento (2 + 3 + 4): resolve o que estava pendente
  if (operador !== null && !sobrescrever) {
    const resultado = calcular(anterior, atual, operador);
    if (resultado === null) { erro = true; return; }
    atual = String(resultado);
  }
  // Se o operador foi apenas trocado, atual não mudou e só o símbolo é atualizado
  anterior = atual;
  operador = op;
  sobrescrever = true;
  textoHistorico = '';
}

function igual() {
  if (operador === null) return;
  const resultado = calcular(anterior, atual, operador);
  if (resultado === null) { erro = true; return; }

  textoHistorico = `${formatar(anterior)} ${operador} ${formatar(atual)} =`;
  atual = String(resultado);
  anterior = null;
  operador = null;
  sobrescrever = true;
}

function apagar() {
  if (sobrescrever) return;
  atual = atual.slice(0, -1);
  if (atual === '' || atual === '-') atual = '0';
}

function inverterSinal() {
  if (atual === '0') return;
  atual = atual.startsWith('-') ? atual.slice(1) : '-' + atual;
}

function limpar() {
  atual = '0';
  anterior = null;
  operador = null;
  sobrescrever = false;
  textoHistorico = '';
  erro = false;
}

// ---------- Cliques: um único ouvinte (delegação de eventos) ----------
teclado.addEventListener('click', evento => {
  const botao = evento.target.closest('button');
  if (!botao) return;

  const { tipo, valor } = botao.dataset;
  if (erro && tipo !== 'limpar') limpar();

  switch (tipo) {
    case 'numero':   digitar(valor); break;
    case 'decimal':  decimal(); break;
    case 'operador': escolherOperador(valor); break;
    case 'igual':    igual(); break;
    case 'apagar':   apagar(); break;
    case 'inverter': inverterSinal(); break;
    case 'limpar':   limpar(); break;
  }
  atualizarTela();
});

// ---------- Teclado físico: reaproveita o clique dos botões ----------
const atalhos = {
  '+': '[data-valor="+"]',
  '-': '[data-valor="−"]',
  '*': '[data-valor="×"]',
  '/': '[data-valor="÷"]',
  ',': '[data-tipo="decimal"]',
  '.': '[data-tipo="decimal"]',
  '=': '[data-tipo="igual"]',
  'Enter': '[data-tipo="igual"]',
  'Backspace': '[data-tipo="apagar"]',
  'Escape': '[data-tipo="limpar"]'
};

document.addEventListener('keydown', evento => {
  if (evento.ctrlKey || evento.metaKey || evento.altKey) return;

  const seletor = /^\d$/.test(evento.key)
    ? `[data-tipo="numero"][data-valor="${evento.key}"]`
    : atalhos[evento.key];
  const botao = seletor && teclado.querySelector(seletor);
  if (!botao) return;

  evento.preventDefault(); // evita o Enter "clicar" de novo no botão focado
  botao.click();
  botao.classList.add('pressionado');
  setTimeout(() => botao.classList.remove('pressionado'), 100);
});

atualizarTela();