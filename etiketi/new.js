
const sheetCSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQc75M8ClFTB29vFX7-KSLUIK49NwfrQRLkeE31cSDulpPXo5h_b-Dd-Dbnsmj6wPGMjaOfimNxC9Ik/pub?gid=737591674&single=true&output=csv";

// Глобални настройки (състояние)
let state = {
    currency: 'BGN', // 'BGN' или 'EUR'
    vat: false       // true (с ДДС) или false (без ДДС)
};

async function loadTable() {
    try {
        const response = await fetch(sheetCSV);
        const text = await response.text();
        const allRows = parseCSV(text);

        // Изрязваме заглавията и празните редове
        const dataRows = allRows.slice(2).filter(r => r.length > 1 && r.some(c => c.trim() !== ""));

        const tbody = document.querySelector("#priceTable tbody");
        tbody.innerHTML = ""; 

        let i = 0;
        const TOTAL_COLS = 7; 

        while (i < dataRows.length) {
            let rowData = dataRows[i];
            let sizeName = rowData[0]; 

            let groupSize = 1;
            for (let next = i + 1; next < dataRows.length; next++) {
                let nextRowFirstCell = dataRows[next][0];
                if (!nextRowFirstCell || nextRowFirstCell.trim() === "") {
                    groupSize++;
                } else {
                    break;
                }
            }

            // --- ПЪРВИ РЕД ---
            let html = "<tr>";
            html += `<td rowspan="${groupSize}" class="size-cell">${sizeName || ""}</td>`;

            for (let col = 1; col < TOTAL_COLS; col++) {
                let val = rowData[col] ? rowData[col].trim() : "";
                html += createCell(val); // Използваме помощна функция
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

        // След като заредим таблицата, активираме бутоните
        setupButtons();

    } catch (err) {
        console.error("Грешка:", err);
    }
}

// Помощна функция: Създава клетка и проверява дали е цена
function createCell(value) {
    // Пробваме да обърнем текста в число (заменяме десетична запетая с точка)
    let cleanValue = value.replace(',', '.');
    let number = parseFloat(cleanValue);

    // Ако Е число и НЕ Е празно:
    if (!isNaN(number) && value !== "") {
        // Записваме оригиналната цена в атрибут 'data-base' и слагаме клас 'price-cell'
        return `<td class="price-cell" data-base="${number}">${formatPrice(number)}</td>`;
    } else {
        // Ако е текст (напр. "100 бр.")
        return `<td>${value}</td>`;
    }
}

// Функция за преизчисляване и форматиране
function formatPrice(basePrice) {
    let finalPrice = basePrice;

    // 1. Смяна на валута
    if (state.currency === 'EUR') {
        finalPrice = finalPrice / 1.95583;
    }

    // 2. ДДС
    if (state.vat) {
        finalPrice = finalPrice * 1.20;
    }

    // Форматиране: ако е малко число (0.125) - 3 знака, ако е голямо (12.50) - 2 знака
    let decimals = (finalPrice < 1) ? 3 : 2;
    
    let symbol = (state.currency === 'BGN') ? ' лв.' : ' €';
    return finalPrice.toFixed(decimals) + symbol;
}

// Функция, която обновява всички цени в таблицата без да презарежда страницата
function updateTablePrices() {
    const cells = document.querySelectorAll('.price-cell');
    cells.forEach(cell => {
        const base = parseFloat(cell.getAttribute('data-base'));
        cell.innerText = formatPrice(base);
    });
}

// Настройка на бутоните
function setupButtons() {
    document.getElementById('btn-bgn').onclick = function() {
        state.currency = 'BGN';
        toggleActive('btn-bgn', 'btn-eur');
        updateTablePrices();
    };
    document.getElementById('btn-eur').onclick = function() {
        state.currency = 'EUR';
        toggleActive('btn-eur', 'btn-bgn');
        updateTablePrices();
    };
    document.getElementById('btn-no-vat').onclick = function() {
        state.vat = false;
        toggleActive('btn-no-vat', 'btn-vat');
        updateTablePrices();
    };
    document.getElementById('btn-vat').onclick = function() {
        state.vat = true;
        toggleActive('btn-vat', 'btn-no-vat');
        updateTablePrices();
    };
}

function toggleActive(idOn, idOff) {
    document.getElementById(idOn).classList.add('active');
    document.getElementById(idOff).classList.remove('active');
}

// CSV Парсър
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