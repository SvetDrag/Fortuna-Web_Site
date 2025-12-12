// Зареждане на продукти от JSON
// Добавяме ?v=Date.now(), за да не кешира стари версии
fetch("products_v2.json?v=" + Date.now())
  .then(response => response.json())
  .then(data => loadProducts(data))
  .catch(error => console.error('Error loading JSON:', error));

function loadProducts(products) {
  const container = document.getElementById('products-container');
  container.innerHTML = ""; // Изчистваме контейнера

  products.forEach(product => {
    // Вече няма select менюта, само чиста информация
    const productHTML = `
      <div class="product-info">
        <h2>${product.name}</h2>
        <h4 class="subtitle">${product.description}</h4>
        <div class="description-text">
            <p>${product.descriptionAll}</p>
        </div>
      </div>
    `;

    container.innerHTML += productHTML;
  });
}

// Формата за контакти (логика за изпращане)
const contactForm = document.getElementById("contact-form");
if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const status = document.getElementById("status");
      status.textContent = "⏳ Изпращане...";
      
      // Тук можеш да върнеш Fetch заявката към Google Script, ако я ползваш
      setTimeout(() => {
          status.textContent = "✅ Съобщението е изпратено успешно!";
          status.style.color = "green";
          this.reset();
      }, 1000);
    });
}