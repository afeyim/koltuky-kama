// Koltuk yıkama fiyatı (koltuk başına)
const PRICE_PER_SOFA = 500; // TL
const MIN_SERVICE_FEE = 500; // TL
const DISCOUNT_CODES = { 
    'INDIRIM10': 0.10,  // %10 indirim
    'INDIRIM15': 0.15,  // %15 indirim
    'YENI20': 0.20      // %20 indirim (yeni müşteriler için)
};

// WhatsApp phone number (update this with your actual number)
const WHATSAPP_NUMBER = '905454320060'; // Format: 90 + phone number without leading 0

// Current sofa count
let sofaCount = 0;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    setupCounterButtons();
    setupFormBindings();
    setupDateRestrictions();
    setupValidation();
});

// Setup counter buttons
function setupCounterButtons() {
    const decreaseBtn = document.getElementById('decrease-btn');
    const increaseBtn = document.getElementById('increase-btn');
    
    decreaseBtn.addEventListener('click', () => changeSofaCount(-1));
    increaseBtn.addEventListener('click', () => changeSofaCount(1));
}

// Change sofa count
function changeSofaCount(change) {
    const newCount = Math.max(0, Math.min(50, sofaCount + change));
    sofaCount = newCount;
    updateUI();
}

// Set sofa count directly (for quick buttons)
function setSofaCount(count) {
    sofaCount = Math.max(0, Math.min(50, count));
    updateUI();
}

// Update UI based on sofa count
function updateUI() {
    updateSofaCount();
    updateSofaTotal();
    updateOrderSummary();
    updateTotalPrice();
    updateOrderButton();
}

// Update sofa count display
function updateSofaCount() {
    const sofaCountInput = document.getElementById('sofa-count');
    if (sofaCountInput) {
        sofaCountInput.value = sofaCount;
    }
    
    // Update button states
    const decreaseBtn = document.getElementById('decrease-btn');
    const increaseBtn = document.getElementById('increase-btn');
    
    if (decreaseBtn) {
        decreaseBtn.disabled = sofaCount === 0;
        decreaseBtn.style.opacity = sofaCount === 0 ? '0.5' : '1';
    }
    
    if (increaseBtn) {
        increaseBtn.disabled = sofaCount >= 50;
        increaseBtn.style.opacity = sofaCount >= 50 ? '0.5' : '1';
    }
}

// Update sofa total price
function updateSofaTotal() {
    const sofaTotalPrice = document.getElementById('sofa-total-price');
    if (sofaTotalPrice) {
        const total = sofaCount * PRICE_PER_SOFA;
        sofaTotalPrice.textContent = `₺${total.toLocaleString('tr-TR')}`;
    }
}

// Update order summary
function updateOrderSummary() {
    const orderDetails = document.getElementById('order-details');
    const orderItemPrice = document.getElementById('order-item-price');
    
    if (orderDetails) {
        if (sofaCount === 0) {
            orderDetails.textContent = '0 koltuk';
        } else if (sofaCount === 1) {
            orderDetails.textContent = '1 koltuk';
        } else {
            orderDetails.textContent = `${sofaCount} koltuk`;
        }
    }
    
    if (orderItemPrice) {
        const total = sofaCount * PRICE_PER_SOFA;
        orderItemPrice.textContent = `₺${total.toLocaleString('tr-TR')}`;
    }
}

// Calculate and update total price
function updateTotalPrice() {
    const totalPriceElement = document.getElementById('total-price');
    const subtotalElement = document.getElementById('subtotal-price');
    const discountRow = document.getElementById('discount-row');
    const discountAmount = document.getElementById('discount-amount');
    const minFeeRow = document.getElementById('min-fee-row');
    const priceNote = document.getElementById('price-note');
    
    if (totalPriceElement) {
        const raw = sofaCount * PRICE_PER_SOFA;
        const discount = getDiscount(raw);
        const afterDiscount = Math.max(0, raw - discount);
        const finalTotal = Math.max(MIN_SERVICE_FEE, afterDiscount);
        
        // Update subtotal
        if (subtotalElement) {
            subtotalElement.textContent = `₺${raw.toLocaleString('tr-TR')}`;
        }
        
        // Update discount row
        if (discountRow && discountAmount) {
            if (discount > 0) {
                discountRow.style.display = 'flex';
                discountAmount.textContent = `-₺${discount.toLocaleString('tr-TR')}`;
            } else {
                discountRow.style.display = 'none';
            }
        }
        
        // Update minimum fee row
        if (minFeeRow) {
            if (finalTotal === MIN_SERVICE_FEE && afterDiscount < MIN_SERVICE_FEE) {
                minFeeRow.style.display = 'flex';
            } else {
                minFeeRow.style.display = 'none';
            }
        }
        
        // Update total
        totalPriceElement.textContent = `₺${finalTotal.toLocaleString('tr-TR')}`;
        
        if (priceNote) {
            priceNote.style.display = finalTotal === MIN_SERVICE_FEE && afterDiscount < MIN_SERVICE_FEE ? 'block' : 'none';
        }
    }
}

// Update order button state
function updateOrderButton() {
    const orderButton = document.getElementById('order-button');
    
    if (orderButton) {
        const isValid = validateForm();
        orderButton.disabled = !isValid || sofaCount === 0;
    }
}

// Send order via WhatsApp
function sendWhatsAppOrder() {
    if (sofaCount === 0) return;
    
    // Validate form
    if (!validateForm()) {
        alert('Lütfen zorunlu alanları doldurun (Ad Soyad, Telefon, Randevu Tarihi, İlçe)');
        return;
    }
    
    // Calculate total
    const raw = sofaCount * PRICE_PER_SOFA;
    const discount = getDiscount(raw);
    const afterDiscount = Math.max(0, raw - discount);
    const total = Math.max(MIN_SERVICE_FEE, afterDiscount);
    
    // Collect form values
    const customerName = (document.getElementById('customer-name')?.value || '').trim();
    const customerPhone = (document.getElementById('customer-phone')?.value || '').trim();
    const roomCount = parseInt(document.getElementById('room-count')?.value || '1', 10);
    const stainType = document.getElementById('stain-type')?.value || 'Yok/Standart';
    const appointmentDate = document.getElementById('appointment-date')?.value || 'Belirtilmedi';
    const appointmentTime = document.getElementById('appointment-time')?.value || 'Belirtilmedi';
    const district = document.getElementById('district')?.value || 'Belirtilmedi';
    const address = (document.getElementById('address')?.value || '').trim();
    const notes = (document.getElementById('notes')?.value || '').trim();
    const coupon = (document.getElementById('coupon')?.value || '').trim().toUpperCase();
    
    // Build message
    let message = 'Merhaba! Koltuk yıkama hizmeti için sipariş vermek istiyorum.\n\n';
    
    message += `👤 Ad Soyad: ${customerName}\n`;
    message += `📱 Telefon: ${customerPhone}\n`;
    message += `🛋️ Koltuk Sayısı: ${sofaCount} koltuk\n`;
    message += `🏠 Oda Sayısı: ${roomCount}\n`;
    message += `🧼 Leke Türü: ${stainType}\n`;
    message += `📅 Randevu Tarihi: ${formatDate(appointmentDate)}\n`;
    if (appointmentTime !== 'Belirtilmedi') message += `🕒 Randevu Saati: ${appointmentTime}\n`;
    message += `📍 İlçe: ${district}\n`;
    if (address) message += `📫 Adres: ${address}\n`;
    if (notes) message += `📝 Özel Notlar: ${notes}\n`;
    if (coupon) message += `🏷️ İndirim Kodu: ${coupon}${discount > 0 ? ' (uygulandı)' : ' (geçersiz)'}\n`;
    message += `\n💰 Fiyat Detayları:\n`;
    message += `   Ara Toplam: ₺${raw.toLocaleString('tr-TR')}\n`;
    if (discount > 0) message += `   İndirim: -₺${discount.toLocaleString('tr-TR')}\n`;
    if (total === MIN_SERVICE_FEE && afterDiscount < MIN_SERVICE_FEE) message += `   Minimum Ücret: ₺${MIN_SERVICE_FEE.toLocaleString('tr-TR')}\n`;
    message += `   📊 Toplam Fiyat: ₺${total.toLocaleString('tr-TR')}\n\n`;
    message += 'Detaylı bilgi almak ve randevu oluşturmak istiyorum.';
    
    // Encode message for URL
    const encodedMessage = encodeURIComponent(message);
    
    // Create WhatsApp URL
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    // Open WhatsApp in new tab
    window.open(whatsappUrl, '_blank');
}

// Form bindings
function setupFormBindings() {
    const inputs = [
        document.getElementById('customer-name'),
        document.getElementById('customer-phone'),
        document.getElementById('room-count'),
        document.getElementById('stain-type'),
        document.getElementById('appointment-date'),
        document.getElementById('appointment-time'),
        document.getElementById('district'),
        document.getElementById('address'),
        document.getElementById('notes'),
        document.getElementById('coupon')
    ];
    
    inputs.forEach(el => {
        if (!el) return;
        el.addEventListener('input', () => {
            updateOrderSummary();
            updateTotalPrice();
            updateOrderButton();
        });
        el.addEventListener('change', () => {
            updateOrderSummary();
            updateTotalPrice();
            updateOrderButton();
        });
    });
}

// Setup date restrictions (prevent past dates)
function setupDateRestrictions() {
    const dateInput = document.getElementById('appointment-date');
    if (dateInput) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const minDate = tomorrow.toISOString().split('T')[0];
        dateInput.setAttribute('min', minDate);
    }
}

// Form validation
function validateForm() {
    const customerName = document.getElementById('customer-name')?.value.trim();
    const customerPhone = document.getElementById('customer-phone')?.value.trim();
    const appointmentDate = document.getElementById('appointment-date')?.value;
    const district = document.getElementById('district')?.value;
    
    return customerName && customerPhone && appointmentDate && district;
}

// Setup validation
function setupValidation() {
    const form = document.querySelector('.order-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
        });
    }
}

// Discount helper
function getDiscount(amount) {
    const code = (document.getElementById('coupon')?.value || '').trim().toUpperCase();
    if (code && DISCOUNT_CODES[code]) {
        return Math.round(amount * DISCOUNT_CODES[code]);
    }
    return 0;
}

// Date formatting helper (YYYY-MM-DD -> DD.MM.YYYY)
function formatDate(value) {
    if (!value) return 'Belirtilmedi';
    const [y, m, d] = value.split('-');
    if (!y || !m || !d) return value;
    return `${d}.${m}.${y}`;
}

// Initialize order button click handler
document.addEventListener('DOMContentLoaded', () => {
    const orderButton = document.getElementById('order-button');
    if (orderButton) {
        orderButton.addEventListener('click', sendWhatsAppOrder);
    }
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add scroll animation on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animation
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll('.sofa-counter-card, .review-card, .contact-card');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Make functions globally available
window.changeSofaCount = changeSofaCount;
window.setSofaCount = setSofaCount;
