class TimerGame extends HTMLElement {
  constructor() {
    super();
    this.targetTime = 30; // 30 seconds
    this.startTime = null;
    this.timerInterval = null;
    this.currentTime = 0;
    this.isRunning = false;
    this.context = "rest"; // 'rest' or 'microwave'
    this.results = [];
    this.currentPhase = "rest"; // 'rest', 'microwave', 'results'

    this.attachShadow({ mode: "open" });
    this.render();
    this.setupEventListeners();
  }

  render() {
    this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    font-family: inherit;
                }
                
                .context-selector {
                    margin-bottom: 25px;
                    text-align: center;
                }
                
                .context-buttons {
                    display: flex;
                    gap: 15px;
                    justify-content: center;
                    margin-bottom: 20px;
                }
                
                .context-btn {
                    padding: 12px 20px;
                    border: 2px solid rgba(255, 255, 255, 0.3);
                    background: rgba(255, 255, 255, 0.1);
                    color: white;
                    border-radius: 25px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    font-size: 1rem;
                }
                
                .context-btn.active {
                    background: rgba(255, 255, 255, 0.3);
                    border-color: rgba(255, 255, 255, 0.8);
                }
                
                .context-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                
                .timer-display {
                    font-size: 4rem;
                    font-weight: 200;
                    margin: 20px 0;
                    font-family: 'Courier New', monospace;
                    letter-spacing: 2px;
                    color: white;
                }
                
                .target-time {
                    font-size: 1.2rem;
                    opacity: 0.8;
                    margin-bottom: 30px;
                    color: white;
                }
                
                .game-button {
                    background: linear-gradient(45deg, #ff6b6b, #ee5a24);
                    border: none;
                    color: white;
                    padding: 20px 40px;
                    font-size: 1.3rem;
                    border-radius: 50px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
                    min-width: 200px;
                    font-family: inherit;
                }
                
                .game-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
                }
                
                .game-button:active {
                    transform: translateY(0);
                }
                
                .game-button:disabled {
                    background: #95a5a6;
                    cursor: not-allowed;
                    transform: none;
                }
                
                .result {
                    margin-top: 30px;
                    padding: 20px;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 15px;
                    display: none;
                    color: white;
                }
                
                .result.show {
                    display: block;
                    animation: fadeIn 0.5s ease;
                }
                
                .summary-section {
                    margin-top: 25px;
                    padding: 20px;
                    background: rgba(255, 255, 255, 0.15);
                    border-radius: 15px;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                }
                
                .summary-title {
                    font-size: 1.3rem;
                    font-weight: 600;
                    margin-bottom: 15px;
                    text-align: center;
                    color: #fff;
                }
                
                .delta-display {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin: 15px 0;
                    padding: 15px;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                }
                
                .delta-label {
                    font-size: 1rem;
                    font-weight: 500;
                }
                
                .delta-value {
                    font-size: 1.2rem;
                    font-weight: 600;
                    font-family: 'Courier New', monospace;
                }
                
                .delta-positive {
                    color: #e74c3c;
                }
                
                .delta-negative {
                    color: #2ecc71;
                }
                
                .interpretation {
                    text-align: center;
                    margin-top: 20px;
                    font-size: 1.1rem;
                    font-weight: 500;
                }
                
                .reset-btn {
                    background: linear-gradient(45deg, #3498db, #2980b9);
                    border: none;
                    color: white;
                    padding: 15px 30px;
                    border-radius: 25px;
                    cursor: pointer;
                    margin-top: 20px;
                    font-size: 1.1rem;
                    transition: all 0.3s ease;
                    display: block;
                    margin-left: auto;
                    margin-right: auto;
                }
                
                .reset-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
                }
                
                .phase-instruction {
                    text-align: center;
                    margin-bottom: 20px;
                    font-size: 1.1rem;
                    opacity: 0.9;
                    font-style: italic;
                }
                
                .insufficient-data {
                    text-align: center;
                    opacity: 0.7;
                    font-style: italic;
                    padding: 20px;
                }
                
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                @media (max-width: 480px) {
                    .context-buttons {
                        flex-direction: column;
                        align-items: center;
                    }
                    
                    .timer-display {
                        font-size: 3rem;
                    }
                    
                    .game-button {
                        padding: 18px 35px;
                        font-size: 1.2rem;
                        min-width: 180px;
                    }
                }
            </style>
            
            <div class="context-selector">
                <h3 style="margin-bottom: 15px; color: white; font-weight: 300;">Choose your context:</h3>
                <div class="context-buttons">
                    <button class="context-btn active" data-context="rest">At Rest</button>
                    <button class="context-btn" data-context="microwave">Using Microwave</button>
                </div>
            </div>
            
            <div class="phase-instruction" id="phaseInstruction">Start with the timer while at rest</div>
            
            <div class="target-time">Target: ${this.targetTime} seconds</div>
            <div class="timer-display">0.00</div>
            <button class="game-button" id="gameButton">Start</button>
            <div class="result" id="result">
                <div class="summary-section" id="summarySection">
                    <div class="summary-title">Research Summary</div>
                    <div id="summaryContent">
                        <div class="insufficient-data">Complete both phases to see the research summary.</div>
                    </div>
                </div>
                <button class="reset-btn" id="resetBtn">Reset & Start Over</button>
            </div>
        `;
  }

  setupEventListeners() {
    const button = this.shadowRoot.getElementById("gameButton");
    button.addEventListener("click", () => this.handleButtonClick());

    // Reset button
    const resetBtn = this.shadowRoot.getElementById("resetBtn");
    resetBtn.addEventListener("click", () => this.resetSimulation());
  }

  selectContext(context) {
    this.context = context;

    // Update button states
    const contextBtns = this.shadowRoot.querySelectorAll(".context-btn");
    contextBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.context === context);
    });
  }

  handleButtonClick() {
    if (!this.isRunning) {
      this.startGame();
    } else {
      this.stopGame();
    }
  }

  startGame() {
    this.isRunning = true;
    this.startTime = Date.now();
    this.currentTime = 0;
    this.hideResult();

    const button = this.shadowRoot.getElementById("gameButton");
    button.textContent = "Stop";
    button.style.background = "linear-gradient(45deg, #2ecc71, #27ae60)";

    this.timerInterval = setInterval(() => {
      this.currentTime = (Date.now() - this.startTime) / 1000;
      this.updateDisplay();
    }, 10);
  }

  stopGame() {
    this.isRunning = false;
    clearInterval(this.timerInterval);

    const button = this.shadowRoot.getElementById("gameButton");
    button.textContent = "Start";
    button.style.background = "linear-gradient(45deg, #ff6b6b, #ee5a24)";

    // Save result
    this.saveResult();

    // Move to next phase
    this.advancePhase();
  }

  advancePhase() {
    if (this.currentPhase === "rest") {
      // Switch to microwave phase
      this.currentPhase = "microwave";
      this.context = "microwave";
      this.selectContext("microwave");

      // Update instruction
      const instruction = this.shadowRoot.getElementById("phaseInstruction");
      instruction.textContent = "Now try the timer while using the microwave";

      // Reset timer display
      const display = this.shadowRoot.querySelector(".timer-display");
      display.textContent = "0.00";
    } else if (this.currentPhase === "microwave") {
      // Show results
      this.currentPhase = "results";
      this.showResult();

      // Update instruction
      const instruction = this.shadowRoot.getElementById("phaseInstruction");
      instruction.textContent = "Research complete! Here are your results:";

      // Disable context switching
      const contextBtns = this.shadowRoot.querySelectorAll(".context-btn");
      contextBtns.forEach((btn) => (btn.disabled = true));
    }
  }

  updateDisplay() {
    const display = this.shadowRoot.querySelector(".timer-display");
    display.textContent = this.currentTime.toFixed(2);
  }

  saveResult() {
    const result = {
      timestamp: new Date().toISOString(),
      context: this.context,
      targetTime: this.targetTime,
      actualTime: this.currentTime,
      difference: Math.abs(this.currentTime - this.targetTime),
      accuracy:
        ((this.targetTime - Math.abs(this.currentTime - this.targetTime)) /
          this.targetTime) *
        100,
    };

    this.results.push(result);
    sessionStorage.setItem("timerGameResults", JSON.stringify(this.results));
  }

  showResult() {
    const result = this.shadowRoot.getElementById("result");
    this.updateSummary();
    result.classList.add("show");
  }

  updateSummary() {
    const summaryContent = this.shadowRoot.getElementById("summaryContent");
    const restResults = this.results.filter((r) => r.context === "rest");
    const microwaveResults = this.results.filter(
      (r) => r.context === "microwave"
    );

    // Need both contexts to show meaningful comparison
    if (restResults.length === 0 || microwaveResults.length === 0) {
      summaryContent.innerHTML = `
        <div class="insufficient-data">
          Complete both phases to see the research summary.
        </div>
      `;
      return;
    }

    // Calculate averages for both contexts
    const restAvg =
      restResults.reduce((sum, r) => sum + r.difference, 0) /
      restResults.length;
    const microwaveAvg =
      microwaveResults.reduce((sum, r) => sum + r.difference, 0) /
      microwaveResults.length;

    // Calculate the key metric: delta between microwave and rest
    const delta = microwaveAvg - restAvg;
    const deltaPercent = Math.abs((delta / restAvg) * 100);

    // Determine if microwave makes people faster or slower
    let speedStatement = "";
    if (delta > 0) {
      speedStatement = `You are ${deltaPercent.toFixed(
        1
      )}% slower when marking time in front of a microwave`;
    } else if (delta < 0) {
      speedStatement = `You are ${deltaPercent.toFixed(
        1
      )}% faster when marking time in front of a microwave`;
    } else {
      speedStatement = "No difference in timing when using the microwave";
    }

    // Create the simplified summary display
    summaryContent.innerHTML = `
      <div class="delta-display">
        <div class="delta-label">Delta:</div>
        <div class="delta-value ${
          delta > 0 ? "delta-positive" : "delta-negative"
        }">
          ${delta > 0 ? "+" : ""}${delta.toFixed(2)}s
        </div>
      </div>
      
      <div class="interpretation">
        ${speedStatement}
      </div>
    `;
  }

  hideResult() {
    const result = this.shadowRoot.getElementById("result");
    result.classList.remove("show");
  }

  resetSimulation() {
    // Clear all data
    this.results = [];
    sessionStorage.removeItem("timerGameResults");

    // Reset to rest phase
    this.currentPhase = "rest";
    this.context = "rest";
    this.currentTime = 0;
    this.isRunning = false;

    // Reset UI
    this.selectContext("rest");
    this.hideResult();

    const instruction = this.shadowRoot.getElementById("phaseInstruction");
    instruction.textContent = "Start with the timer while at rest";

    const display = this.shadowRoot.querySelector(".timer-display");
    display.textContent = "0.00";

    const button = this.shadowRoot.getElementById("gameButton");
    button.textContent = "Start";
    button.style.background = "linear-gradient(45deg, #ff6b6b, #ee5a24)";

    // Re-enable context switching
    const contextBtns = this.shadowRoot.querySelectorAll(".context-btn");
    contextBtns.forEach((btn) => (btn.disabled = false));
  }

  // Load saved results on initialization
  connectedCallback() {
    const saved = sessionStorage.getItem("timerGameResults");
    if (saved) {
      this.results = JSON.parse(saved);
      // Check if we have both contexts and show results
      const restResults = this.results.filter((r) => r.context === "rest");
      const microwaveResults = this.results.filter(
        (r) => r.context === "microwave"
      );

      if (restResults.length > 0 && microwaveResults.length > 0) {
        this.currentPhase = "results";
        const instruction = this.shadowRoot.getElementById("phaseInstruction");
        instruction.textContent = "Research complete! Here are your results:";

        // Disable context switching`
        const contextBtns = this.shadowRoot.querySelectorAll(".context-btn");
        contextBtns.forEach((btn) => (btn.disabled = true));
      }
    }
  }
}

customElements.define("timer-game", TimerGame);
