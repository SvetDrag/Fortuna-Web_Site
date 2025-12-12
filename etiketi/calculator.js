document.addEventListener("DOMContentLoaded", () => {
    // Настройки по подразбиране
    let state = {
        unitPrice: 0.01, // Цена на първия избран бутон (55/25)
        quantity: 500,   // Количество на първия бутон
        currency: 'EUR', // BGN или EUR
        vat: false       // true = с ДДС
    };

    // Елементи
    const priceDisplay = document.getElementById("lbl-final-price");
    const currencyText = document.getElementById("lbl-currency-text");
    const vatText = document.getElementById("lbl-vat-text");

    // 1. Слушане на РАЗМЕРИ
    const sizeBtns = document.querySelectorAll("#lbl-size-options .calc-btn");
    sizeBtns.forEach(btn => {
        btn.addEventListener("click", function() {
            // Махаме активния клас от другите
            sizeBtns.forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            
            // Взимаме цената от атрибута data-price
            state.unitPrice = parseFloat(this.getAttribute("data-price"));
            calculateLabelPrice();
        });
    });

    // 2. Слушане на КОЛИЧЕСТВА
    const qtyBtns = document.querySelectorAll("#lbl-qty-options .calc-btn");
    qtyBtns.forEach(btn => {
        btn.addEventListener("click", function() {
            qtyBtns.forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            
            state.quantity = parseInt(this.getAttribute("data-value"));
            calculateLabelPrice();
        });
    });

    // 3. Слушане на ВАЛУТА
    document.getElementById('lbl-btn-bgn').onclick = function() {
        state.currency = 'BGN';
        toggleBtn('lbl-btn-bgn', 'lbl-btn-eur');
        calculateLabelPrice();
    };
    document.getElementById('lbl-btn-eur').onclick = function() {
        state.currency = 'EUR';
        toggleBtn('lbl-btn-eur', 'lbl-btn-bgn');
        calculateLabelPrice();
    };

    // 4. Слушане на ДДС
    document.getElementById('lbl-btn-no-vat').onclick = function() {
        state.vat = false;
        toggleBtn('lbl-btn-no-vat', 'lbl-btn-vat');
        calculateLabelPrice();
    };
    document.getElementById('lbl-btn-vat').onclick = function() {
        state.vat = true;
        toggleBtn('lbl-btn-vat', 'lbl-btn-no-vat');
        calculateLabelPrice();
    };

    // Помощна функция за смяна на класове
    function toggleBtn(activeId, inactiveId) {
        document.getElementById(activeId).classList.add('active');
        document.getElementById(inactiveId).classList.remove('active');
    }

    // --- ГЛАВНА ФУНКЦИЯ ЗА СМЯТАНЕ ---
    function calculateLabelPrice() {
        // Базова сметка: Единична цена * Бройка
        let total = state.unitPrice * state.quantity;

        // Валута
        if (state.currency === 'EUR') {
            total = total / 1.95583;
            currencyText.innerText = '€';
        } else {
            currencyText.innerText = 'лв.';
        }

        // ДДС
        if (state.vat) {
            total = total * 1.20;
            vatText.innerText = 'Цената е с включен ДДС';
        } else {
            vatText.innerText = 'Цената е без ДДС';
        }

        // Форматиране и показване
        priceDisplay.innerText = total.toFixed(2);
        
        // Лека анимация
        priceDisplay.style.opacity = 0.5;
        setTimeout(() => priceDisplay.style.opacity = 1, 200);
    }

    // Първоначално изчисление
    calculateLabelPrice();
});

// Скрол до формата
function scrollToContact() {
    const contactSection = document.querySelector('.contact');
    if(contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
    }
}