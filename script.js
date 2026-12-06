// Año dinámico
document.getElementById('year').textContent = new Date().getFullYear();

// Tabs de precios
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
  });
});

// Calculadora
const PRECIOS = {
  'comprar':      { SMC: 360, CUP: 1000, USD: 1.1 },   // tú vendes USDT
  'vender':       { SMC: 310, CUP: 900,  USD: 0.9 },   // tú compras USDT
  'comprar-smc':  { CUP: 380/120, USD: 0.35/120, SMC: 1 }, // tú vendes SMC (por unidad)
  'vender-smc':   { CUP: 920/360, USD: 0.9/360, SMC: 1 }   // tú compras SMC (por unidad)
};

const op = document.getElementById('calc-op');
const amount = document.getElementById('calc-amount');
const currency = document.getElementById('calc-currency');
const totalEl = document.getElementById('calc-total');

function calcular() {
  const operacion = op.value;
  const cant = parseFloat(amount.value) || 0;
  const moneda = currency.value;
  const precio = PRECIOS[operacion][moneda];

  if (!precio || cant <= 0) { totalEl.textContent = '—'; return; }

  let total;
  if (operacion === 'comprar-smc' || operacion === 'vender-smc') {
    // cant = cantidad de SMC, precio por unidad
    total = cant * precio;
  } else {
    // cant = cantidad de USDT, precio por USDT
    total = cant * precio;
  }
  totalEl.textContent = total.toFixed(2) + ' ' + moneda;
}

op.addEventListener('change', calcular);
amount.addEventListener('input', calcular);
currency.addEventListener('change', calcular);