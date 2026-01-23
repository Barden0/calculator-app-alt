document.addEventListener('DOMContentLoaded', () => {
    const resultDisplay = document.getElementById('display');
    const expressionLine = document.getElementById('expressionLine');
    const buttons = document.querySelectorAll('.btn');
    const clearBtn = document.getElementById('clear');
    
    // History Elements
    const historyToggle = document.getElementById('historyToggle');
    const historyPanel = document.getElementById('historyPanel');
    const historyList = document.getElementById('historyList');
    const closeHistory = document.getElementById('closeHistory');
    
    let currentInput = ""; 
    let history = [];

    const isOperator = (char) => ['+', '-', '*', '/', '%', '^'].includes(char);

    // --- BUTTON CLICKS ---
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            // If it's the specific Clear button, skip the generic handler
            if (button.id === 'clear') return; 
            
            const val = button.getAttribute('data-key');
            handleInput(val);
        });
    });

    // --- CLEAR BUTTON LOGIC ---
    clearBtn.addEventListener('click', clearAll);

    function clearAll() {
        currentInput = "";
        expressionLine.textContent = "";
        resultDisplay.textContent = "0";
    }

    // --- INPUT HANDLING ---
    function handleInput(value) {
        if (value === '=') {
            calculate();
        } else if (value === 'Backspace') {
            currentInput = currentInput.slice(0, -1);
            resultDisplay.textContent = currentInput || "0";
        } else {
            const lastChar = currentInput.slice(-1);
            
            // Prevent starting with operators (except minus)
            if (currentInput === "" && isOperator(value) && value !== '-') return;
            
            // Prevent double operators
            if (isOperator(value) && isOperator(lastChar)) {
                currentInput = currentInput.slice(0, -1) + value;
            } else {
                currentInput += value;
            }
            resultDisplay.textContent = currentInput;
        }
        resultDisplay.scrollLeft = resultDisplay.scrollWidth;
    }

    // --- CALCULATION LOGIC ---
    function calculate() {
        if (currentInput === "") return;

        try {
            let mathString = currentInput.replace(/\^/g, '**');

            // Undefined check for division by zero
            if (/\/\s*0(?!\.)/.test(mathString) || mathString.includes('/0')) {
                throw new Error("Undefined");
            }

            const result = new Function('return ' + mathString)();

            if (!isFinite(result)) throw new Error("Undefined");

            const finalResult = Number.isInteger(result) ? result : result.toFixed(4).replace(/\.?0+$/, '');

            expressionLine.textContent = currentInput + " =";
            resultDisplay.textContent = finalResult;

            saveToHistory(currentInput, finalResult);

            currentInput = finalResult.toString();

        } catch (error) {
            resultDisplay.textContent = error.message === "Undefined" ? "Undefined" : "Error";
            currentInput = "";
            setTimeout(() => { 
                 if(resultDisplay.textContent === "Error" || resultDisplay.textContent === "Undefined") {
                     resultDisplay.textContent = "0";
                 }
            }, 1500);
        }
    }

    // --- HISTORY LOGIC ---
    function saveToHistory(expr, res) {
        history.push(`${expr} = ${res}`);
        if (history.length > 10) history.shift();
    }

    historyToggle.addEventListener('click', () => {
        historyList.innerHTML = history.slice().reverse().map(item => `<li>${item}</li>`).join('');
        historyPanel.classList.add('active');
    });

    closeHistory.addEventListener('click', () => historyPanel.classList.remove('active'));

    // --- KEYBOARD SUPPORT ---
    document.addEventListener('keydown', (e) => {
        if ((e.key >= '0' && e.key <= '9') || e.key === '.' || isOperator(e.key)) handleInput(e.key);
        if (e.key === 'Enter') handleInput('=');
        if (e.key === 'Backspace') handleInput('Backspace');
        if (e.key === 'Escape') clearAll();
    });
});