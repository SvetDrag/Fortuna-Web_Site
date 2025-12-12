// Зареждане на продукти от JSON
fetch("products.json")
  .then(response => response.json())
  .then(data => loadProducts(data));

// Създава HTML структура за всеки продукт
function loadProducts(products) {
  const container = document.getElementById('products-container');
  container.innerHTML = "";

  products.forEach(product => {
    const priceOptions = Object.keys(product.prices)
      .map(q => `<option value="${q}">${q} бр.</option>`)
      .join("");

    const productHTML = `
      <section class="product">
        <h2>${product.name}</h2>
        <p>${product.description}</p>

        <label>Избери брой:</label>
        <select onchange="updatePrice(${product.id}, this.value)">
          ${priceOptions}
        </select>

        <p class="price">Цена: <span id="price-${product.id}">${Object.values(product.prices)[0]}</span> лв.</p>
      </section>
    `;

    container.innerHTML += productHTML;
  });

  // Пазим продуктите за достъп до цените
  window.productsData = products;
}

// Актуализира цената според избраното количество
function updatePrice(id, qty) {
  const product = window.productsData.find(p => p.id === id);
  document.getElementById(`price-${id}`).textContent = product.prices[qty];
}

// Формата (демо изпращане)
document.getElementById('contact-form').addEventListener('submit', function(e) {
  e.preventDefault();
  document.getElementById('status').textContent = "✅ Съобщението е изпратено успешно (демо).";
  this.reset();
});
