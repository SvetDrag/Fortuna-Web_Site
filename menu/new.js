// Глобални настройки по подразбиране (за Флаерите/Визитките), ако не са зададени в HTML
const defaultCSV = "https://docs.google.com/spreadsheets/d/1eNDE2uTm4qC_NJXPGMcAMMfgdSFPMF6AZ6nJTpUaczI/export?format=csv&gid=0";
const sheetCSV = window.sheetCSV || defaultCSV;

// Колко реда са заглавията? (Флаери = 2, Менюта = 1)
const HEADER_ROWS = window.headerRows || 2;

// Колко колони да четем? (Флаери = 7, Менюта = 4)
const TOTAL_COLS = window.totalCols || 7;

let state = {
    currency: 'EUR',
    vat: false
};

async function loadTable() {
    try {
        const response = await fetch(sheetCSV);
        const text = await response.text();
        const allRows = parseCSV(text);

        // Изрязваме заглавните редове според настройката HEADER_ROWS
        const dataRows = allRows.slice(HEADER_ROWS).filter(r => r.length > 1 && r.some(c => c.trim() !== ""));

        const tbody = document.querySelector("#priceTable tbody");
        tbody.innerHTML = "";

        let i = 0;

        while (i < dataRows.length) {
            let rowData = dataRows[i];
            let sizeName = rowData[0];

            // Логика за обединяване на редове (Rowspan)
            let groupSize = 1;
            for (let next = i + 1; next < dataRows.length; next++) {
                let nextRowFirstCell = dataRows[next][0];
                // Ако е празно или е разделител "---"
                if (!nextRowFirstCell || nextRowFirstCell.trim() === "" || nextRowFirstCell.includes("---")) {
                    // Ако е разделителен ред, не го броим към групата, а спираме
                    if (nextRowFirstCell && nextRowFirstCell.includes("---")) break;
                    groupSize++;
                } else {
                    break;
                }
            }

            // Ако редът е разделител (---), го пропускаме
            if (sizeName && sizeName.includes("---")) {
                i++;
                continue;
            }

            // --- ПЪРВИ РЕД ---
            let html = "<tr>";
            html += `<td rowspan="${groupSize}" class="size-cell">${sizeName || ""}</td>`;

            for (let col = 1; col < TOTAL_COLS; col++) {
                let val = rowData[col] ? rowData[col].trim() : "";
                html += createCell(val);
            }
            html += "</tr>";
            tbody.innerHTML += html;

            // --- ОСТАНАЛИ РЕДОВЕ ---
            for (let r = 1; r < groupSize; r++) {
                let subRowData = dataRows[i + r];
                let subHtml = "<tr>";
                for (let col = 1; col < TOTAL_COLS; col++) {
                    let val = subRowData ? (subRowData[col] ? subRowData[col].trim() : "") : "";
                    subHtml += createCell(val);
                }
                subHtml += "</tr>";
                tbody.innerHTML += subHtml;
            }

            i += groupSize;
        }

        setupButtons();

    } catch (err) {
        console.error("Грешка:", err);
        const tbody = document.querySelector("#priceTable tbody");
        if (tbody) tbody.innerHTML = "<tr><td colspan='7'>Грешка при зареждане. Проверете връзката.</td></tr>";
    }
}

function createCell(value) {
    let cleanValue = value.replace(/\s/g, '').replace(',', '.');
    let number = parseFloat(cleanValue);

    if (!isNaN(number) && value !== "" && !value.includes("бр")) {
        return `<td class="price-cell" data-base="${number}">${formatPrice(number)}</td>`;
    } else {
        return `<td>${value}</td>`;
    }
}

// function formatPrice(basePrice) {
//     let finalPrice = basePrice;

//     // ВНИМАНИЕ: Ако в ексела цените са в ЕВРО:
//     // Ако е избрано BGN -> умножаваме по 1.95583
//     // Ако е избрано EUR -> не пипаме

//     // Тъй като за Менютата може да са в Евро, а за Флаерите в Лева,
//     // най-сигурно е да приемем, че ВСИЧКИ ексели са в ЛЕВА (както беше досега).
//     // Ако този конкретен ексел е в ЕВРО, кажи ми, за да добавим променлива и за това.
//     // Засега приемам, че и МЕНЮТАТА са в ЛЕВА в ексела.

//     if (state.currency === 'EUR') {
//         finalPrice = finalPrice / 1.95583;
//     }

//     if (state.vat) {
//         finalPrice = finalPrice * 1.20;
//     }

//     let symbol = (state.currency === 'BGN') ? ' лв.' : ' €';
//     return finalPrice.toFixed(2) + symbol;
// }

// Функция за форматиране на цената
function formatPrice(basePrice) {
    let finalPrice = basePrice;

    // 1. Смяна валута (НОВО: БАЗА ЕВРО)
    // Ако потребителят иска ЛЕВА, умножаваме еврото по курса
    if (state.currency === 'BGN') {
        finalPrice = finalPrice * 1.95583;
    }
    // Ако иска ЕВРО, не пипаме нищо, защото в таблицата си е в евро

    // 2. ДДС (Тук няма промяна, данъкът се начислява върху сумата)
    if (state.vat) {
        finalPrice = finalPrice * 1.20;
    }

    let symbol = (state.currency === 'BGN') ? ' лв.' : ' €';

    return finalPrice.toFixed(2) + symbol;
}

function updateTablePrices() {
    const cells = document.querySelectorAll('.price-cell');
    cells.forEach(cell => {
        const base = parseFloat(cell.getAttribute('data-base'));
        cell.innerText = formatPrice(base);
    });
}

function setupButtons() {
    const btnBgn = document.getElementById('btn-bgn');
    if (btnBgn) {
        btnBgn.onclick = function () {
            state.currency = 'BGN';
            toggleActive('btn-bgn', 'btn-eur');
            updateTablePrices();
        };
        document.getElementById('btn-eur').onclick = function () {
            state.currency = 'EUR';
            toggleActive('btn-eur', 'btn-bgn');
            updateTablePrices();
        };
        document.getElementById('btn-no-vat').onclick = function () {
            state.vat = false;
            toggleActive('btn-no-vat', 'btn-vat');
            updateTablePrices();
        };
        document.getElementById('btn-vat').onclick = function () {
            state.vat = true;
            toggleActive('btn-vat', 'btn-no-vat');
            updateTablePrices();
        };
    }
}

function toggleActive(idOn, idOff) {
    document.getElementById(idOn).classList.add('active');
    document.getElementById(idOff).classList.remove('active');
}

function parseCSV(text) {
    let arr = [];
    let quote = false;
    let row = 0, col = 0, c = 0;
    text = text.trim();
    for (; c < text.length; c++) {
        let cc = text[c], nc = text[c + 1];
        arr[row] = arr[row] || [];
        arr[row][col] = arr[row][col] || '';
        if (cc == '"' && quote && nc == '"') { arr[row][col] += cc; ++c; continue; }
        if (cc == '"') { quote = !quote; continue; }
        if (cc == ',' && !quote) { ++col; arr[row][col] = ''; continue; }
        if (cc == '\r' && nc == '\n' && !quote) { ++row; col = 0; ++c; continue; }
        if (cc == '\n' && !quote) { ++row; col = 0; continue; }
        if (cc == '\r' && !quote) { ++row; col = 0; continue; }
        arr[row][col] += cc;
    }
    return arr;
}

loadTable();