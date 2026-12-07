
/* ==========================================
   THERMOFLOW - TEMPERATURE CONVERTER
   Complete JavaScript Functionality
========================================== */


/* ==========================================
   1. GET HTML ELEMENTS
========================================== */

const temperatureInput = document.getElementById("temperature");

const resultInput = document.getElementById("result");

const fromUnit = document.getElementById("fromUnit");

const toUnit = document.getElementById("toUnit");

const swapButton = document.getElementById("swapButton");

const convertButton = document.getElementById("convertButton");

const resultText = document.getElementById("resultText");

const resultMessage = document.getElementById("resultMessage");

const fromDescription = document.getElementById("fromDescription");

const toDescription = document.getElementById("toDescription");

const temperatureStatus = document.getElementById("temperatureStatus");

const thermometerFill = document.getElementById("thermometerFill");

const resultPanel = document.getElementById("resultPanel");

const historyList = document.getElementById("historyList");

const clearHistoryButton = document.getElementById("clearHistory");

const resetButton = document.getElementById("resetButton");

const copyButton = document.getElementById("copyButton");

/* ==========================================
   2. LOAD SAVED HISTORY
========================================== */

let conversionHistory = [];

try {

    conversionHistory = JSON.parse(
        localStorage.getItem("thermoFlowHistory")
    ) || [];

    if (!Array.isArray(conversionHistory)) {
        conversionHistory = [];
    }

} catch (error) {

    console.error("Unable to load history:", error);

    conversionHistory = [];

}


/* ==========================================
   3. TEMPERATURE CONVERSION
========================================== */

function convertTemperature(value, from, to) {

    if (from === to) {
        return value;
    }

    if (from === "C" && to === "F") {

        return (value * 9 / 5) + 32;

    }

    if (from === "F" && to === "C") {

        return (value - 32) * 5 / 9;

    }

    return null;

}


/* ==========================================
   4. TEMPERATURE DESCRIPTION
========================================== */

function getTemperatureStatus(celsius) {

    if (celsius < 0) {
        return "Freezing 🧊";
    }

    if (celsius < 15) {
        return "Cold ❄️";
    }

    if (celsius < 25) {
        return "Cool 🌤️";
    }

    if (celsius < 35) {
        return "Warm ☀️";
    }

    return "Hot 🔥";

}


/* ==========================================
   5. UPDATE UNIT DESCRIPTIONS
========================================== */

function updateUnitDescriptions() {

    fromDescription.textContent =
        fromUnit.value === "C" ? "Celsius" : "Fahrenheit";

    toDescription.textContent =
        toUnit.value === "C" ? "Celsius" : "Fahrenheit";

}


/* ==========================================
   6. DISPLAY CONVERSION RESULT
========================================== */

function displayResult(value, converted, celsius) {

    const formattedResult = Number(converted.toFixed(2));

    resultInput.value = formattedResult;

    resultText.textContent =
        `${formattedResult}°${toUnit.value}`;

    resultMessage.textContent =
        `${value}°${fromUnit.value} converted successfully`;

    temperatureStatus.textContent =
        getTemperatureStatus(celsius);


    // THERMOMETER ANIMATION

    const percentage = Math.max(
        0,
        Math.min(100, ((celsius + 50) / 100) * 100)
    );

    thermometerFill.style.width =
        `${100 - percentage}%`;


    // RESULT ANIMATION

    resultPanel.animate(
        [
            {
                opacity: 0.5,
                transform: "translateY(8px)"
            },
            {
                opacity: 1,
                transform: "translateY(0)"
            }
        ],
        {
            duration: 400,
            easing: "ease-out"
        }
    );

}


/* ==========================================
   7. SHOW ERROR MESSAGE
========================================== */

function showError(message) {

    resultInput.value = "";

    resultText.textContent = "Invalid Input";

    resultMessage.textContent = message;

    temperatureStatus.textContent = "Check input";

    thermometerFill.style.width = "100%";

}


/* ==========================================
   8. SAVE CONVERSION HISTORY
========================================== */

function saveToHistory(input, output, from, to) {

    const historyItem = {

        id: Date.now() + Math.random(),

        input: input,

        output: output,

        from: from,

        to: to,

        date: new Date().toLocaleString()

    };


    // ADD NEW CONVERSION AT THE TOP

    conversionHistory.unshift(historyItem);


    // KEEP ONLY LATEST 10 CONVERSIONS

    conversionHistory = conversionHistory.slice(0, 10);


    // SAVE IN BROWSER STORAGE

    try {

        localStorage.setItem(
            "thermoFlowHistory",
            JSON.stringify(conversionHistory)
        );

    } catch (error) {

        console.error("Unable to save history:", error);

        showError("Unable to save history in this browser.");

        return;

    }


    displayHistory();

}


/* ==========================================
   9. DISPLAY CONVERSION HISTORY
========================================== */

function displayHistory() {

    historyList.innerHTML = "";


    // EMPTY HISTORY MESSAGE

    if (conversionHistory.length === 0) {

        historyList.innerHTML = `
            <div class="empty-history">
                <span>🕒</span>
                <p>No conversions yet. Try your first conversion!</p>
            </div>
        `;

        return;

    }


    // CREATE HISTORY ITEMS

    conversionHistory.forEach(item => {

        const historyItem = document.createElement("div");

        historyItem.className = "history-item";


        const description = document.createElement("div");

        description.className = "history-description";


        const calculation = document.createElement("strong");

        calculation.textContent =
            `${item.input}°${item.from} → ${item.output}°${item.to}`;


        const date = document.createElement("small");

        date.textContent = item.date;


        description.append(calculation, date);


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-history";

        deleteButton.textContent = "×";

        deleteButton.title = "Delete this conversion";


        deleteButton.addEventListener("click", function () {

            deleteHistoryItem(item.id);

        });


        historyItem.append(description, deleteButton);

        historyList.appendChild(historyItem);

    });

}


/* ==========================================
   10. DELETE INDIVIDUAL HISTORY
========================================== */

function deleteHistoryItem(id) {

    conversionHistory = conversionHistory.filter(
        item => item.id !== id
    );

    localStorage.setItem(
        "thermoFlowHistory",
        JSON.stringify(conversionHistory)
    );

    displayHistory();

}


/* ==========================================
   11. CLEAR ALL HISTORY
========================================== */

function clearAllHistory() {

    conversionHistory = [];

    localStorage.removeItem("thermoFlowHistory");

    displayHistory();

}


/* ==========================================
   12. MAIN CONVERSION FUNCTION
========================================== */

function handleConversion() {

    const rawValue = temperatureInput.value.trim();


    // CHECK EMPTY INPUT

    if (rawValue === "") {

        showError("Please enter a temperature.");

        return;

    }


    // CHECK VALID NUMBER

    const value = Number(rawValue);

    if (!Number.isFinite(value)) {

        showError("Please enter a valid number.");

        return;

    }


    const from = fromUnit.value;

    const to = toUnit.value;


    // PERFORM CONVERSION

    const converted = convertTemperature(value, from, to);


    if (!Number.isFinite(converted)) {

        showError("Unable to convert this temperature.");

        return;

    }


    // CONVERT RESULT TO CELSIUS FOR STATUS

    const celsius = from === "C"
        ? value
        : convertTemperature(value, "F", "C");


    // DISPLAY RESULT

    displayResult(value, converted, celsius);


    // SAVE SUCCESSFUL CONVERSION

    saveToHistory(
        value,
        Number(converted.toFixed(2)),
        from,
        to
    );

}


/* ==========================================
   13. SWAP CONVERSION UNITS
========================================== */

function swapUnits() {

    const previousFrom = fromUnit.value;

    fromUnit.value = toUnit.value;

    toUnit.value = previousFrom;


    updateUnitDescriptions();


    // RECALCULATE IF INPUT EXISTS

    if (temperatureInput.value.trim() !== "") {

        handleConversion();

    }

}


/* ==========================================
   14. EVENT LISTENERS
========================================== */

// CONVERT BUTTON

convertButton.addEventListener(
    "click",
    handleConversion
);


// SWAP BUTTON

swapButton.addEventListener(
    "click",
    swapUnits
);


// UNIT SELECTION

fromUnit.addEventListener(
    "change",
    updateUnitDescriptions
);

toUnit.addEventListener(
    "change",
    updateUnitDescriptions
);


// CLEAR HISTORY BUTTON

clearHistoryButton.addEventListener(
    "click",
    clearAllHistory
);


// ENTER KEY SUPPORT

temperatureInput.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Enter") {

            handleConversion();

        }

    }
);


/* ==========================================
   15. INITIALIZE APPLICATION
========================================== */

updateUnitDescriptions();

displayHistory();

console.log("ThermoFlow initialized successfully!");


/* ==========================================
   16. LIVE CONVERSION
========================================== */

function previewConversion() {

    const rawValue = temperatureInput.value.trim();

    if (rawValue === "") {

        resultInput.value = "";
        resultText.textContent = "Waiting for input...";
        resultMessage.textContent =
            "Your converted temperature will appear here.";

        temperatureStatus.textContent = "--";
        thermometerFill.style.width = "100%";

        return;
    }

    const value = Number(rawValue);

    if (!Number.isFinite(value)) {

        showError("Please enter a valid temperature.");

        return;
    }

    const converted = convertTemperature(
        value,
        fromUnit.value,
        toUnit.value
    );

    const celsius = fromUnit.value === "C"
        ? value
        : convertTemperature(value, "F", "C");

    displayResult(value, converted, celsius);
}


/* ==========================================
   17. RESET CONVERTER
========================================== */

function resetConverter() {

    temperatureInput.value = "";

    resultInput.value = "";

    resultText.textContent = "Waiting for input...";

    resultMessage.textContent =
        "Your converted temperature will appear here.";

    temperatureStatus.textContent = "--";

    thermometerFill.style.width = "100%";

}


/* ==========================================
   18. COPY CONVERSION RESULT
========================================== */

async function copyResult() {

    if (resultInput.value === "") {

        resultMessage.textContent =
            "Please convert a temperature first.";

        return;
    }

    try {

        await navigator.clipboard.writeText(
            resultText.textContent
        );

        copyButton.textContent = "Copied ✓";

        setTimeout(() => {
            copyButton.textContent = "Copy";
        }, 1500);

    } catch (error) {

        resultMessage.textContent =
            "Unable to copy. Please try again.";

        console.error("Copy failed:", error);

    }

}


/* ==========================================
   19. ADVANCED EVENT LISTENERS
========================================== */

// LIVE CONVERSION WHILE TYPING

temperatureInput.addEventListener(
    "input",
    previewConversion
);


// LIVE CONVERSION WHEN UNITS CHANGE

fromUnit.addEventListener(
    "change",
    previewConversion
);

toUnit.addEventListener(
    "change",
    previewConversion
);


// RESET BUTTON

resetButton.addEventListener(
    "click",
    resetConverter
);


// COPY BUTTON

copyButton.addEventListener(
    "click",
    copyResult
);
