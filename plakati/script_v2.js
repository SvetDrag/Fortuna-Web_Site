// Зареждане на продукти от JSON
fetch("products_v2.json?v=" + Date.now())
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

      const typeOptions = Object.keys(product.type)
      .map(t => `<option value="${t}">${t} хартия</option>`)
      .join("");

    const productHTML = `
      <section class="product">
        <h2>${product.name}</h2>
        <h4>${product.description}</h4>
        <p>${product.descriptionAll}</p>

        <label>Избери брой:</label>
        <select id="qty-${product.id}" onchange="updatePrice(${product.id})">
          ${priceOptions}
        </select>

        <label>Хартия:</label>
        <select id="type-${product.id}" onchange="updatePrice(${product.id})">
          ${typeOptions}
        </select>


        <p class="price">Цена: <span id="price-${product.id}">${Object.values(product.prices)[0] * Object.values(product.type)[0]}</span> лв.</p>
      </section>
    `;

    container.innerHTML += productHTML;
  });

  // Пазим продуктите за достъп до цените
  window.productsData = products;
}

// Актуализира цената според избраното количество
function updatePrice(id) {
  const product = window.productsData.find(p => p.id === id);

  const qty = document.getElementById(`qty-${id}`).value;
  const type = document.getElementById(`type-${id}`).value;

  const basePrice = parseFloat(product.prices[qty]);
  const typeMultiplier = parseFloat(product.type[type]);

  const finalPrice = (basePrice * typeMultiplier).toFixed(2);
  document.getElementById(`price-${id}`).textContent = finalPrice;
}

// Формата (демо)
document.getElementById("contact-form").addEventListener("submit", function (e) {
  e.preventDefault();
  document.getElementById("status").textContent = "✅ Съобщението е изпратено успешно (демо).";
  this.reset();
});
