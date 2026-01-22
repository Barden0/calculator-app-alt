document.addEventListener('DOMContentLoaded', () => {
    const resultDisplay = document.getElementById('display');
    const expressionLine = document.getElementById('expressionLine');
    const buttons = document.querySelectorAll('.btn');
    
    // History Elements
    const historyToggle = document.getElementById('historyToggle');
    const historyPanel = document.getElementById('historyPanel');
    const historyList = document.getElementById('historyList');
    const closeHistory = document.getElementById('closeHistory');
    
    let currentInput = ""; 
    let history = [];

    // Helper to identify math operators
    const isOperator = (char) => ['+', '-', '*', '/', '%', '^'].includes(char);

    // --- BUTTON CLICKS ---
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const val = button.getAttribute('data-key');
            handleInput(val);
        });
    });

    // --- LOGIC FUNCTIONS ---

    // Handles logic for numbers, operators, backspace, and equals
    function handleInput(value) {
        if (value === '=') {
            calculate();
        } else if (value === 'Backspace') {
            currentInput = currentInput.slice(0, -1);
            resultDisplay.textContent = currentInput || "0";
        } else {
            const lastChar = currentInput.slice(-1);
            
            // Prevent starting with weird operators (except minus for negative numbers)
            if (currentInput === "" && isOperator(value) && value !== '-') return;
            
            // Prevent double operators (e.g., "++")
            if (isOperator(value) && isOperator(lastChar)) {
                // Swap the last operator
                currentInput = currentInput.slice(0, -1) + value;
            } else {
                currentInput += value;
            }
            resultDisplay.textContent = currentInput;
        }
        // Auto-scroll the display to the right as you type
        resultDisplay.scrollLeft = resultDisplay.scrollWidth;
    }

    // Clears everything (Triggered by Keyboard 'Escape')
    function clearAll() {
        currentInput = "";
        expressionLine.textContent = "";
        resultDisplay.textContent = "0";
    }

    function calculate() {
        if (currentInput === "") return;

        try {
            // Replace '^' with '**' for JavaScript math
            let mathString = currentInput.replace(/\^/g, '**');

            // Detect Division by Zero
            // Regex checks for "/0" not followed by a decimal point
            if (/\/\s*0(?!\.)/.test(mathString) || mathString.includes('/0')) {
                throw new Error("Undefined");
            }

            // Safe Evaluation
            const result = new Function('return ' + mathString)();

            // Check if result is Infinity or NaN
            if (!isFinite(result)) throw new Error("Undefined");

            // Format result (max 4 decimal places, remove trailing zeros)
            const finalResult = Number.isInteger(result) ? result : result.toFixed(4).replace(/\.?0+$/, '');

            // Update UI
            expressionLine.textContent = currentInput + " =";
            resultDisplay.textContent = finalResult;

            // Save to History
            saveToHistory(currentInput, finalResult);

            // Set result as the start of the next calculation
            currentInput = finalResult.toString();

        } catch (error) {
            // Show error message
            resultDisplay.textContent = error.message === "Undefined" ? "Undefined" : "Error";
            currentInput = "";
            
            // Reset to 0 after 1.5 seconds if it was an error
            setTimeout(() => { 
                 if(resultDisplay.textContent === "Error" || resultDisplay.textContent === "Undefined") {
                     resultDisplay.textContent = "0";
                 }
            }, 1500);
        }
    }

    // --- HISTORY FUNCTIONS ---
    function saveToHistory(expr, res) {
        history.push(`${expr} = ${res}`);
        // Keep only last 10 entries
        if (history.length > 10) history.shift();
    }

    // Toggle History Panel
    historyToggle.addEventListener('click', () => {
        // Render list in reverse order (newest first)
        historyList.innerHTML = history.slice().reverse().map(item => `<li>${item}</li>`).join('');
        historyPanel.classList.add('active');
    });

    closeHistory.addEventListener('click', () => historyPanel.classList.remove('active'));

    // --- KEYBOARD SUPPORT ---
    document.addEventListener('keydown', (e) => {
        if ((e.key >= '0' && e.key <= '9') || e.key === '.' || isOperator(e.key)) handleInput(e.key);
        if (e.key === 'Enter') handleInput('=');
        if (e.key === 'Backspace') handleInput('Backspace');
        // Use 'Escape' key for Clear functionality since there is no button
        if (e.key === 'Escape') clearAll();
    });
});