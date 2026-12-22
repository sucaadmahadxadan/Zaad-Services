const KEYS = {
  balance: 'zaad_sim_balance',
  pin: 'zaad_sim_pin',
  history: 'zaad_sim_history'
};

function initStorage() {
  if (localStorage.getItem(KEYS.balance) === null) localStorage.setItem(KEYS.balance, '250.00');
  if (localStorage.getItem(KEYS.pin) === null) localStorage.setItem(KEYS.pin, '1234');
  if (localStorage.getItem(KEYS.history) === null) localStorage.setItem(KEYS.history, JSON.stringify([]));
}

function getBalance() {
  return parseFloat(localStorage.getItem(KEYS.balance) || '0');
}

function setBalance(val) {
  localStorage.setItem(KEYS.balance, val.toFixed(2));
}

function getPin() {
  return localStorage.getItem(KEYS.pin) || '1234';
}

function getHistory() {
  return JSON.parse(localStorage.getItem(KEYS.history) || '[]');
}

function pushHistory(entry) {
  const list = getHistory();
  list.unshift(`${entry} (${new Date().toLocaleTimeString()})`);
  localStorage.setItem(KEYS.history, JSON.stringify(list.slice(0, 15)));
}

let state = { screen: 'MENU', temp: {} };

const dialDisplay = document.getElementById('dial-display');
const ussdOverlay = document.getElementById('ussd-overlay');
const callBtn = document.getElementById('call-btn');
const backBtn = document.getElementById('backspace-btn');
const textEl = document.getElementById('ussd-text');
const inputEl = document.getElementById('ussd-input');
const sendBtn = document.getElementById('send-btn');
const cancelBtn = document.getElementById('cancel-btn');

const MAIN_MENU = [
  '-- ZAAD SERVICES --',
  '1. Eeg Hadhaagaaga',
  '2. Lacag Dirid',
  '3. Lacag Labixid',
  '4. Ku Iibso',
  '5. Itus Dhaqdhaqaaq',
  '6. E-Voucher(Recharge)',
  '7. Maareynta',
  '8. Darasalam Bank',
  '9. TAAJ',
  '00. ka Bax'
].join('\n');

function render() {
  inputEl.value = '';
  inputEl.type = 'text';

  switch (state.screen) {
    case 'MENU':
      textEl.textContent = MAIN_MENU;
      inputEl.placeholder = 'Geli 1-9 ama 00...';
      break;
    case 'PIN_BALANCE':
      inputEl.type = 'password';
      textEl.textContent = '[-ZAAD SERVICES-]\nFadlan Geli PIN-kaaga(Enter Your PIN)';
      inputEl.placeholder = 'PIN (tijaabo: 1234)';
      break;
    case 'SEND_PHONE':
      textEl.textContent = '[-Lacag Dirid-]\nGeli lambarka qofka:';
      inputEl.placeholder = 'Tusaale: 0634000000';
      break;
    case 'SEND_AMOUNT':
      textEl.textContent = `[-Lacag Dirid-]\nQofka: ${state.temp.phone}\nGeli lacagta ($):`;
      inputEl.placeholder = 'Tusaale: 10';
      break;
    case 'SEND_PIN':
      inputEl.type = 'password';
      textEl.textContent = `[-ZAAD SERVICES-]\nDir $${state.temp.amount.toFixed(2)} -> ${state.temp.phone}\nFadlan Geli PIN-kaaga`;
      inputEl.placeholder = 'PIN';
      break;
    case 'WITHDRAW_AMT':
      textEl.textContent = '[-Lacag Labixid-]\nGeli lacagta ($):';
      inputEl.placeholder = 'Tusaale: 20';
      break;
    case 'BUY_AMT':
      textEl.textContent = '[-Ku Iibso-]\nGeli qiimaha ($):';
      inputEl.placeholder = 'Tusaale: 5';
      break;
    case 'OTHER_MENU':
      textEl.textContent = '[-Maareynta-]\n1. Beddel PIN-ka\n2. Ku dar $50\n3. Reset ($250, 1234)\n0. Ku noqo';
      inputEl.placeholder = 'Dooro 1-3 ama 0';
      break;
    case 'CHANGE_PIN':
      inputEl.type = 'password';
      textEl.textContent = '[-Beddel PIN-ka-]\nGeli PIN cusub (4 god):';
      inputEl.placeholder = '4 lambar';
      break;
    case 'RESULT':
      textEl.textContent = state.temp.message;
      inputEl.placeholder = 'Riix Send si aad u noqoto';
      break;
  }
}

function showResult(message) {
  state.screen = 'RESULT';
  state.temp = { message };
  render();
}

function handleSend() {
  const val = inputEl.value.trim();

  if (state.screen === 'RESULT') {
    state.screen = 'MENU';
    state.temp = {};
    render();
    return;
  }

  if (state.screen === 'MENU') {
    if (val === '00') showResult('Waad ka baxday ZAAD SERVICES.');
    else if (val === '1') { state.screen = 'PIN_BALANCE'; render(); }
    else if (val === '2') { state.screen = 'SEND_PHONE'; render(); }
    else if (val === '3') { state.screen = 'WITHDRAW_AMT'; render(); }
    else if (val === '4') { state.screen = 'BUY_AMT'; render(); }
    else if (val === '5') {
      const h = getHistory();
      showResult(`[-Dhaqdhaqaaqa-]\n${h.length ? h.map((x, i) => `${i + 1}. ${x}`).join('\n') : 'Waxba ma jiraan.'}`);
    } else if (val === '6' || val === '8' || val === '9') {
      showResult(`Adeegga (${val}) waa tijaabo (Simulation).`);
    } else if (val === '7') { state.screen = 'OTHER_MENU'; render(); }
    else showResult('Doorasho khaldan! Geli 1-9 ama 00.');
    return;
  }

  if (state.screen === 'PIN_BALANCE') {
    showResult(val === getPin() ? `[-ZAAD SERVICES-]\nHadhaagaagu waa: $${getBalance().toFixed(2)}` : 'PIN-ku waa khalad.');
    return;
  }

  if (state.screen === 'SEND_PHONE') {
    if (val.length < 5) return showResult('Lambar sax ah geli.');
    state.temp.phone = val;
    state.screen = 'SEND_AMOUNT';
    render();
    return;
  }

  if (state.screen === 'SEND_AMOUNT') {
    const amt = parseFloat(val);
    if (isNaN(amt) || amt <= 0) return showResult('Lacag sax ah geli.');
    if (amt > getBalance()) return showResult(`Hadhaagaagu kuma filna ($${getBalance().toFixed(2)}).`);
    state.temp.amount = amt;
    state.screen = 'SEND_PIN';
    render();
    return;
  }

  if (state.screen === 'SEND_PIN') {
    if (val !== getPin()) return showResult('PIN-ku waa khalad.');
    const newBal = getBalance() - state.temp.amount;
    setBalance(newBal);
    pushHistory(`Dirid $${state.temp.amount.toFixed(2)} -> ${state.temp.phone}`);
    showResult(`Waad u dirtay $${state.temp.amount.toFixed(2)} -> ${state.temp.phone}.\nHadhaaga: $${newBal.toFixed(2)}`);
    return;
  }

  if (state.screen === 'WITHDRAW_AMT' || state.screen === 'BUY_AMT') {
    const amt = parseFloat(val);
    if (isNaN(amt) || amt <= 0 || amt > getBalance()) return showResult('Lacag khaldan ama hadhaagaa yar.');
    const newBal = getBalance() - amt;
    setBalance(newBal);
    pushHistory(`${state.screen === 'WITHDRAW_AMT' ? 'Labixid' : 'Iibsi'} $${amt.toFixed(2)}`);
    showResult(`Hawshu way dhammaatay ($${amt.toFixed(2)}).\nHadhaaga: $${newBal.toFixed(2)}`);
    return;
  }

  if (state.screen === 'OTHER_MENU') {
    if (val === '1') { state.screen = 'CHANGE_PIN'; render(); }
    else if (val === '2') {
      const newBal = getBalance() + 50;
      setBalance(newBal);
      pushHistory('Deposit +$50.00');
      showResult(`+$50.00 ayaa lagu daray.\nHadhaaga: $${newBal.toFixed(2)}`);
    } else if (val === '3') {
      localStorage.setItem(KEYS.balance, '250.00');
      localStorage.setItem(KEYS.pin, '1234');
      localStorage.setItem(KEYS.history, JSON.stringify([]));
      showResult('Dib ayaa loo dejiyay ($250, PIN: 1234).');
    } else { state.screen = 'MENU'; render(); }
    return;
  }

  if (state.screen === 'CHANGE_PIN') {
    if (!/^\d{4}$/.test(val)) return showResult('PIN-ku waa inuu noqdaa 4 lambar.');
    localStorage.setItem(KEYS.pin, val);
    showResult('PIN-ka si guul leh ayaa loo beddelay.');
  }
}

document.querySelectorAll('.d-key').forEach((btn) => {
  btn.addEventListener('click', () => { dialDisplay.textContent += btn.dataset.digit; });
});

backBtn.addEventListener('click', () => {
  dialDisplay.textContent = dialDisplay.textContent.slice(0, -1);
});

callBtn.addEventListener('click', () => {
  const code = dialDisplay.textContent.trim();
  if (code === '*888#' || code === '888#' || code === '*220#' || code.includes('888')) {
    state.screen = 'MENU';
    state.temp = {};
    render();
  } else {
    showResult(`Wicitaan: ${code}\nIsticmaal *888# si aad u furto ZAAD.`);
  }
  ussdOverlay.classList.add('open');
});

sendBtn.addEventListener('click', handleSend);
inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSend(); });

cancelBtn.addEventListener('click', () => {
  ussdOverlay.classList.remove('open');
});

document.querySelectorAll('.u-key').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.ukey;
    if (k === 'clear') inputEl.value = '';
    else if (k === 'back') inputEl.value = inputEl.value.slice(0, -1);
    else inputEl.value += k;
  });
});

initStorage();
render();
