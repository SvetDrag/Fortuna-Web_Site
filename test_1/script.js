// динамична цена
function updatePrice() {
  const qty = document.getElementById('quantity').value;
  const priceMap = { 50: 20, 100: 35, 200: 60 };
  document.getElementById('price').textContent = priceMap[qty];
}

// проста имитация на изпращане на формата
document.getElementById('contact-form').addEventListener('submit', function(e) {
  e.preventDefault();
  document.getElementById('status').textContent = "✅ Съобщението е изпратено успешно (демо).";
  this.reset();
});
