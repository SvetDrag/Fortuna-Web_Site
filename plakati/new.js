// Глобални настройки по подразбиране (ако не са зададени в HTML)
const defaultCSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQc75M8ClFTB29vFX7-KSLUIK49NwfrQRLkeE31cSDulpPXo5h_b-Dd-Dbnsmj6wPGMjaOfimNxC9Ik/pub?gid=1609482652&single=true&output=csv";
const sheetCSV = window.sheetCSV || defaultCSV;

// Колко реда са заглавията? (Флаери = 2, Менюта = 1, Визитки = 1)
const HEADER_ROWS = window.headerRows || 1;

// Колко колони да четем? (Флаери = 7, Менюта = 4, Визитки = 3)
const TOTAL_COLS = window.totalCols || 4;

// НАСТРОЙКИ ПО ПОДРАЗБИРАНЕ
// Тук задаваме, че сайтът се отваря първо в ЕВРО и БЕЗ ДДС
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
        if(tbody) tbody.innerHTML = "";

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
            if(tbody) tbody.innerHTML += html;

            // --- ОСТАНАЛИ РЕДОВЕ ---
            for (let r = 1; r < groupSize; r++) {
                let subRowData = dataRows[i + r];
                let subHtml = "<tr>";
                for (let col = 1; col < TOTAL_COLS; col++) {
                    let val = subRowData ? (subRowData[col] ? subRowData[col].trim() : "") : "";
                    subHtml += createCell(val);
                }
                subHtml += "</tr>";
                if(tbody) tbody.innerHTML += subHtml;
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

    // Ако е число и не съдържа "бр", значи е цена
    if (!isNaN(number) && value !== "" && !value.includes("бр")) {
        return `<td class="price-cell" data-base="${number}">${formatPrice(number)}</td>`;
    } else {
        return `<td>${value}</td>`;
    }
}

// Функция за форматиране на цената
function formatPrice(basePrice) {
    let finalPrice = basePrice;

    // ЛОГИКА: БАЗА ЕВРО (SOURCE = EUR)
    // 1. Ако в ексела е EUR, а потребителят иска BGN -> Умножаваме
    if (state.currency === 'BGN') {
        finalPrice = finalPrice * 1.95583;
    }
    // Ако иска EUR, не правим нищо (защото базата е EUR)

    // 2. ДДС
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
        // Проверка кой бутон да свети при зареждане
        if (state.currency === 'EUR') {
            toggleActive('btn-eur', 'btn-bgn');
        } else {
            toggleActive('btn-bgn', 'btn-eur');
        }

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
    const elOn = document.getElementById(idOn);
    const elOff = document.getElementById(idOff);
    if (elOn) elOn.classList.add('active');
    if (elOff) elOff.classList.remove('active');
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