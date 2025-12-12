// Глобални настройки по подразбиране
const defaultCSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQc75M8ClFTB29vFX7-KSLUIK49NwfrQRLkeE31cSDulpPXo5h_b-Dd-Dbnsmj6wPGMjaOfimNxC9Ik/pub?gid=881518622&single=true&output=csv";
const sheetCSV = window.sheetCSV || defaultCSV;

// Колко реда са заглавията?
const HEADER_ROWS = window.headerRows || 1;

// Колко колони да четем?
const TOTAL_COLS = window.totalCols || 4;

// Настройки по подразбиране (EUR/Без ДДС)
let state = {
    currency: 'EUR',
    vat: false
};

async function loadTable() {
    try {
        const response = await fetch(sheetCSV);
        const text = await response.text();
        const allRows = parseCSV(text);

        // Почистваме данните
        const dataRows = allRows.slice(HEADER_ROWS).filter(r => {
            const hasText = r.some(c => c && c.trim() !== "");
            return r.length > 0 && hasText;
        });

        const tbody = document.querySelector("#priceTable tbody");
        if(tbody) tbody.innerHTML = "";

        let i = 0;

        while (i < dataRows.length) {
            let rowData = dataRows[i];
            let sizeName = rowData[0]; // Първа клетка

            // 1. Пропускаме дефектни редове
            if (!sizeName || sizeName.trim() === "" || sizeName.includes("---")) {
                i++; continue;
            }

            // 2. Изчисляваме колко реда е групата (според първата колона)
            let groupSize = 1;
            for (let next = i + 1; next < dataRows.length; next++) {
                let nextRowFirst = dataRows[next][0];
                if (!nextRowFirst || nextRowFirst.trim() === "") {
                    groupSize++;
                } else {
                    break;
                }
            }

            // Масив, който помни кои колони са обединени (за да ги пропуснем в долните редове)
            let spannedCols = new Array(TOTAL_COLS).fill(false);

            // --- РИСУВАНЕ НА ПЪРВИЯ РЕД (MAIN ROW) ---
            let html = "<tr>";
            
            for (let col = 0; col < TOTAL_COLS; col++) {
                let cellValue = rowData[col] ? rowData[col].trim() : "";

                // Проверка: Трябва ли тази колона да се обедини надолу?
                // Условие: Ако е в групата И следващите редове за тази колона са празни
                let shouldSpan = true;
                if (groupSize > 1) {
                    for (let r = 1; r < groupSize; r++) {
                        let nextVal = dataRows[i + r][col];
                        if (nextVal && nextVal.trim() !== "") {
                            shouldSpan = false;
                            break;
                        }
                    }
                } else {
                    shouldSpan = false;
                }

                if (shouldSpan) {
                    // Ако обединяваме
                    spannedCols[col] = true; // Маркираме я като заета
                    let cssClass = (col === 0) ? 'class="size-cell"' : ''; // Първата колона си има специален цвят
                    
                    // Ако е втората колона (Описание), слагаме бял фон да не става оранжева
                    if(col === 1) cssClass = 'style="background-color: #fff;"';

                    html += `<td rowspan="${groupSize}" ${cssClass}>${cellValue}</td>`;
                } else {
                    // Нормална клетка (Цена, Бройка)
                    html += createCell(cellValue);
                }
            }
            html += "</tr>";
            if(tbody) tbody.innerHTML += html;

            // --- РИСУВАНЕ НА ОСТАНАЛИТЕ РЕДОВЕ (SUB ROWS) ---
            for (let r = 1; r < groupSize; r++) {
                let subRow = dataRows[i + r];
                let subHtml = "<tr>";
                
                for (let col = 0; col < TOTAL_COLS; col++) {
                    // ВАЖНО: Ако колоната е била обединена горе, я пропускаме тук!
                    if (spannedCols[col]) continue;

                    let val = subRow[col] ? subRow[col].trim() : "";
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
        if (tbody) tbody.innerHTML = "<tr><td colspan='7'>Грешка при зареждане.</td></tr>";
    }
}

function createCell(value) {
    let cleanValue = value.replace(/\s/g, '').replace(',', '.');
    let number = parseFloat(cleanValue);

    // Ако е число и не е празно
    if (!isNaN(number) && value !== "" && !value.includes("бр")) {
        return `<td class="price-cell" data-base="${number}">${formatPrice(number)}</td>`;
    } else {
        return `<td>${value}</td>`;
    }
}

function formatPrice(basePrice) {
    let finalPrice = basePrice;

    // База: ЕВРО (от таблицата)
    if (state.currency === 'BGN') {
        finalPrice = finalPrice * 1.95583;
    }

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