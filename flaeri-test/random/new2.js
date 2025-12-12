//AIzaSyBBS2ca5vGc4eBCvxRusLBffUWYXw3Zb8Q
const SHEET_ID = "1eNDE2uTm4qC_NJXPGMcAMMfgdSFPMF6AZ6nJTpUaczI";
const RANGE = "test";
const API_KEY = "AIzaSyBBS2ca5vGc4eBCvxRusLBffUWYXw3Zb8Q";

async function loadTable() {
    const url =
        `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}?` +
        `fields=sheets(data.rowData.values,merges),properties&key=${API_KEY}`;

    const response = await fetch(url);
    const json = await response.json();

    const sheet = json.sheets[0];
    const merges = sheet.merges || [];
    const rows = sheet.data[0].rowData;

    const tbody = document.querySelector("#priceTable tbody");
    const thead = document.querySelector("#priceTable thead");

    // 1) събираме таблицата в 2D масив
    let table = rows.map(r =>
        (r.values || []).map(c => (c.formattedValue || ""))
    );

    // 2) правим карта за rowspan / colspan
    let spanMap = table.map(row => row.map(() => ({ rs: 1, cs: 1, skip: false })));

    merges.forEach(m => {
        let rs = m.endRowIndex - m.startRowIndex;
        let cs = m.endColumnIndex - m.startColumnIndex;

        spanMap[m.startRowIndex][m.startColumnIndex].rs = rs;
        spanMap[m.startRowIndex][m.startColumnIndex].cs = cs;

        for (let r = m.startRowIndex; r < m.endRowIndex; r++) {
            for (let c = m.startColumnIndex; c < m.endColumnIndex; c++) {
                if (!(r === m.startRowIndex && c === m.startColumnIndex)) {
                    spanMap[r][c].skip = true;
                }
            }
        }
    });

    // 3) първият ред → TH
    let headHTML = "<tr>";
    table[0].forEach(col => headHTML += `<th>${col}</th>`);
    headHTML += "</tr>";
    thead.innerHTML = headHTML;

    // 4) останалите редове → рендер с rowspan/colspan
    let bodyHTML = "";
    for (let r = 1; r < table.length; r++) {
        bodyHTML += "<tr>";
        for (let c = 0; c < table[r].length; c++) {
            const span = spanMap[r][c];
            if (span.skip) continue;

            let attrs = "";
            if (span.rs > 1) attrs += ` rowspan="${span.rs}"`;
            if (span.cs > 1) attrs += ` colspan="${span.cs}"`;

            bodyHTML += `<td${attrs}>${table[r][c]}</td>`;
        }
        bodyHTML += "</tr>";
    }

    tbody.innerHTML = bodyHTML;
}

loadTable();
