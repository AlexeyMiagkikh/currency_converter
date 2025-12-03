// Берём курсы с open.er-api.com, база — USD
const API_URL = "https://open.er-api.com/v6/latest/USD";

// Какие валюты показать в выпадающем списке
const VISIBLE_CODES = ["KGS", "USD", "EUR", "RUB", "KZT", "GBP"];

const fromSelect   = document.getElementById("fromCurrency");
const toSelect     = document.getElementById("toCurrency");
const amountInput  = document.getElementById("amountInput");
const resultBox    = document.getElementById("resultBox");
const status       = document.getElementById("status");
const convertBtn   = document.getElementById("convertBtn");

// rates[code] = сколько единиц этой валюты за 1 USD
let rates = { USD: 1 };

document.addEventListener("DOMContentLoaded", async () => {
    await loadRates();
    fillSelects();
});

async function loadRates() {
    status.textContent = "Загружаю курсы с open.er-api.com...";

    try {
        const res = await fetch(API_URL);
        const data = await res.json();

        if (data.result !== "success") {
            throw new Error("API returned error");
        }

        rates = data.rates; // например: { "EUR": 0.92, "KGS": 89.4, ... }

        status.textContent = "Курсы обновлены (источник: open.er-api.com)";
    } catch (e) {
        console.error(e);
        status.textContent =
            "Не удалось загрузить курсы, используются запасные значения.";

        // запасные курсы, если API упало
        rates = {
            USD: 1,
            KGS: 87.5,
            EUR: 0.92,
            RUB: 89,
            KZT: 485,
            GBP: 0.78
        };
    }
}

// заполняем select’ы валютами
function fillSelects() {
    VISIBLE_CODES.forEach(code => {
        if (!(code in rates)) return;

        const optFrom = document.createElement("option");
        optFrom.value = code;
        optFrom.textContent = code;
        fromSelect.appendChild(optFrom);

        const optTo = document.createElement("option");
        optTo.value = code;
        optTo.textContent = code;
        toSelect.appendChild(optTo);
    });

    // значения по умолчанию как в макете
    fromSelect.value = "KGS";
    toSelect.value = "USD";
}

// конвертация
convertBtn.addEventListener("click", () => {
    const from = fromSelect.value;
    const to   = toSelect.value;

    const amount = parseFloat(
        amountInput.value.replace(",", ".")
    );

    if (isNaN(amount) || amount < 0) {
        resultBox.textContent = "Введите корректную сумму";
        return;
    }

    const rateFrom = rates[from];
    const rateTo   = rates[to];

    if (!rateFrom || !rateTo) {
        resultBox.textContent = "Нет курса для выбранной валюты";
        return;
    }

    // rates[*] — курс к USD, поэтому:
    // 1 from = rateTo / rateFrom  (см. вывод формулы)
    const result = amount * (rateTo / rateFrom);

    resultBox.textContent = `${result.toFixed(2)} ${to}`;
});