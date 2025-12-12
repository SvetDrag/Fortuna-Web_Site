const sheetURL = "https://opensheet.elk.sh/1eNDE2uTm4qC_NJXPGMcAMMfgdSFPMF6AZ6nJTpUaczI/test/";

async function loadTable() {
    const response = await fetch(sheetURL);
    const data = await response.json();

    // Подреждаме колоните
    let allColumns = Object.keys(data[0]);
    let columns = allColumns.filter(c => c !== "Размер"); 
    columns.unshift("Размер"); // type става първа

    const thead = document.querySelector("#priceTable thead");
    const tbody = document.querySelector("#priceTable tbody");

    // Заглавия
    let headHTML = "<tr>";
    columns.forEach(col => {
        headHTML += `<th>${col}</th>`;
    });
    headHTML += "</tr>";
    thead.innerHTML = headHTML;

    // Тяло
    tbody.innerHTML = "";
    data.forEach(row => {
        let rowHTML = "<tr>";
        columns.forEach(col => {
            rowHTML += `<td>${row[col] || ""}</td>`;
        });
        rowHTML += "</tr>";
        tbody.innerHTML += rowHTML;
    });
}

loadTable();
