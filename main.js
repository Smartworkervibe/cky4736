const themeToggleButton = document.getElementById('theme-toggle');
const body = document.body;

themeToggleButton.addEventListener('click', () => {
  body.classList.toggle('dark-mode');
  if (body.classList.contains('dark-mode')) {
    localStorage.setItem('theme', 'dark-mode');
  } else {
    localStorage.removeItem('theme');
  }
});

// Check for saved theme preference
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  body.classList.add(savedTheme);
}

class LottoBall extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  static get observedAttributes() {
    return ['number', 'is-bonus'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this.render();
    }
  }

  getBallColor(number) {
    const num = parseInt(number, 10);
    if (num <= 10) return '#fbc400'; // Yellow
    if (num <= 20) return '#69c8f2'; // Blue
    if (num <= 30) return '#ff7272'; // Red
    if (num <= 40) return '#aaa';    // Gray
    return '#b0d840';                // Green
  }

  render() {
    const number = this.getAttribute('number') || '?';
    const color = this.getBallColor(number);
    const isBonus = this.hasAttribute('is-bonus');

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: inline-block;
        }
        .ball {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          font-weight: bold;
          color: white;
          background-color: ${color};
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
          transition: transform 0.2s;
          border: ${isBonus ? '3px dashed white' : 'none'};
        }
        .ball:hover {
          transform: scale(1.1);
        }
      </style>
      <div class="ball">${number}</div>
    `;
  }
}

customElements.define('lotto-ball', LottoBall);

const generateBtn = document.getElementById('generate-btn');
const lottoSetsContainer = document.getElementById('lotto-sets-container');

generateBtn.addEventListener('click', generateLottoSets);

function generateSingleLottoSet() {
  const numbers = new Set();
  while (numbers.size < 6) {
    const randomNumber = Math.floor(Math.random() * 45) + 1;
    numbers.add(randomNumber);
  }

  let bonusNumber;
  do {
    bonusNumber = Math.floor(Math.random() * 45) + 1;
  } while (numbers.has(bonusNumber));

  const sortedNumbers = Array.from(numbers).sort((a, b) => a - b);
  return { mainNumbers: sortedNumbers, bonusNumber };
}

function generateLottoSets() {
  lottoSetsContainer.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const { mainNumbers, bonusNumber } = generateSingleLottoSet();
    
    const setElement = document.createElement('div');
    setElement.classList.add('lotto-set');
    
    const lottoContainer = document.createElement('div');
    lottoContainer.classList.add('lotto-container');
    
    mainNumbers.forEach(number => {
      const ball = document.createElement('lotto-ball');
      ball.setAttribute('number', number);
      lottoContainer.appendChild(ball);
    });

    const bonusDisplay = document.createElement('div');
    bonusDisplay.classList.add('bonus-display');

    const plusSign = document.createElement('span');
    plusSign.classList.add('plus-sign');
    plusSign.textContent = '+';
    
    const bonusBall = document.createElement('lotto-ball');
    bonusBall.setAttribute('number', bonusNumber);
    bonusBall.setAttribute('is-bonus', '');

    bonusDisplay.appendChild(plusSign);
    bonusDisplay.appendChild(bonusBall);
    
    setElement.appendChild(lottoContainer);
    setElement.appendChild(bonusDisplay);
    
    lottoSetsContainer.appendChild(setElement);
  }
}
