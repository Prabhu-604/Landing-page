/* ===========================
   FORM VALIDATION UTILITIES
   =========================== */

const Validation = {
    // Validate email format
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Validate name
    isValidName(name) {
        if (!name || name.trim().length < 2) return false;
        return /^[a-zA-Z\s'-]+$/.test(name);
    },

    // Validate card number (Luhn algorithm)
    isValidCardNumber(cardNumber) {
        const digits = cardNumber.replace(/\D/g, '');
        
        if (digits.length < 13 || digits.length > 19) return false;

        let sum = 0;
        let isEven = false;

        for (let i = digits.length - 1; i >= 0; i--) {
            let digit = parseInt(digits[i], 10);

            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }

            sum += digit;
            isEven = !isEven;
        }

        return sum % 10 === 0;
    },

    // Detect card type
    detectCardType(cardNumber) {
        const digits = cardNumber.replace(/\D/g, '');
        
        const patterns = {
            visa: /^4[0-9]{12}(?:[0-9]{3})?$/,
            mastercard: /^5[1-5][0-9]{14}$/,
            amex: /^3[47][0-9]{13}$/,
            discover: /^6(?:011|5[0-9]{2})[0-9]{12}$/,
        };

        for (const [type, pattern] of Object.entries(patterns)) {
            if (pattern.test(digits)) return type;
        }

        return null;
    },

    // Format card number
    formatCardNumber(value) {
        const digits = value.replace(/\D/g, '');
        let formatted = '';

        for (let i = 0; i < digits.length; i++) {
            if (i > 0 && i % 4 === 0) {
                formatted += ' ';
            }
            formatted += digits[i];
        }

        return formatted;
    },

    // Validate expiry date (MM/YY format)
    isValidExpiry(expiryDate) {
        const cleanDate = expiryDate.replace(/\D/g, '');
        
        if (cleanDate.length !== 4) return false;

        const month = parseInt(cleanDate.substring(0, 2), 10);
        const year = parseInt(cleanDate.substring(2, 4), 10);

        if (month < 1 || month > 12) return false;

        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;

        if (year < currentYear) return false;
        if (year === currentYear && month < currentMonth) return false;

        return true;
    },

    // Format expiry date
    formatExpiry(value) {
        const digits = value.replace(/\D/g, '');
        
        if (digits.length >= 2) {
            return digits.substring(0, 2) + ' / ' + digits.substring(2, 4);
        }
        
        return digits;
    },

    // Validate CVV
    isValidCVV(cvv) {
        const cvvRegex = /^[0-9]{3,4}$/;
        return cvvRegex.test(cvv.replace(/\D/g, ''));
    },

    // Validate ZIP code
    isValidZipCode(zip) {
        const zipRegex = /^[0-9]{5}(?:-[0-9]{4})?$/;
        return zipRegex.test(zip.trim());
    },

    // Validate account number
    isValidAccountNumber(accountNumber) {
        const cleaned = accountNumber.trim().replace(/\s/g, '');
        return cleaned.length >= 8 && cleaned.length <= 17 && /^[0-9]+$/.test(cleaned);
    },

    // Validate amount
    isValidAmount(amount) {
        const num = parseFloat(amount);
        return !isNaN(num) && num > 0 && num <= 999999.99;
    },

    // Show error message
    showError(element, message) {
        const errorElement = element.nextElementSibling;
        if (errorElement && errorElement.classList.contains('error-message')) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
            element.closest('.form-group').classList.add('error');
        }
    },

    // Clear error message
    clearError(element) {
        const errorElement = element.nextElementSibling;
        if (errorElement && errorElement.classList.contains('error-message')) {
            errorElement.textContent = '';
            errorElement.classList.remove('show');
            element.closest('.form-group').classList.remove('error');
        }
    },

    // Clear all errors in form
    clearAllErrors(form) {
        form.querySelectorAll('.error-message').forEach(error => {
            error.textContent = '';
            error.classList.remove('show');
        });
        form.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('error');
        });
    }
};

/* ===========================
   CARD INPUT FORMATTING
   =========================== */

function setupCardFormatting() {
    const cardNumberInput = document.getElementById('cardNumber');
    const expiryInput = document.getElementById('expiryDate');
    const cvvInput = document.getElementById('cvv');

    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', (e) => {
            let value = e.target.value;
            value = Validation.formatCardNumber(value);
            e.target.value = value;

            // Detect and update card type
            const detectedType = Validation.detectCardType(value);
            updateCardIcon(detectedType);
        });

        cardNumberInput.addEventListener('blur', (e) => {
            Validation.clearError(e.target);
        });
    }

    if (expiryInput) {
        expiryInput.addEventListener('input', (e) => {
            let value = e.target.value;
            value = Validation.formatExpiry(value);
            e.target.value = value;
        });

        expiryInput.addEventListener('blur', (e) => {
            Validation.clearError(e.target);
        });
    }

    if (cvvInput) {
        cvvInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').substring(0, 4);
        });

        cvvInput.addEventListener('blur', (e) => {
            Validation.clearError(e.target);
        });
    }
}

/* ===========================
   CARD ICON DISPLAY
   =========================== */

function updateCardIcon(cardType) {
    const iconElement = document.getElementById('cardTypeIcon');
    
    if (!iconElement) return;

    const icons = {
        visa: '💳',
        mastercard: '💳',
        amex: '💳',
        discover: '💳',
    };

    iconElement.textContent = icons[cardType] || '💳';
}

/* ===========================
   CVV TOGGLE
   =========================== */

function setupCVVToggle() {
    const toggleBtn = document.getElementById('toggleCVV');
    const cvvInput = document.getElementById('cvv');

    if (toggleBtn && cvvInput) {
        toggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            if (cvvInput.type === 'password') {
                cvvInput.type = 'text';
                toggleBtn.textContent = '🙈';
            } else {
                cvvInput.type = 'password';
                toggleBtn.textContent = '👁️';
            }
        });
    }
}

/* ===========================
   VALIDATE CARD FORM
   =========================== */

function validateCardForm() {
    const form = document.getElementById('cardForm');
    if (!form) return true;

    Validation.clearAllErrors(form);

    const cardholderName = document.getElementById('cardholderName').value;
    const cardNumber = document.getElementById('cardNumber').value;
    const expiryDate = document.getElementById('expiryDate').value;
    const cvv = document.getElementById('cvv').value;
    const zipCode = document.getElementById('zipCode').value;

    let isValid = true;

    // Validate name
    if (!Validation.isValidName(cardholderName)) {
        Validation.showError(document.getElementById('cardholderName'), 'Please enter a valid name');
        isValid = false;
    }

    // Validate card number
    if (!Validation.isValidCardNumber(cardNumber)) {
        Validation.showError(document.getElementById('cardNumber'), 'Invalid card number');
        isValid = false;
    }

    // Validate expiry
    if (!Validation.isValidExpiry(expiryDate)) {
        Validation.showError(document.getElementById('expiryDate'), 'Invalid or expired card');
        isValid = false;
    }

    // Validate CVV
    if (!Validation.isValidCVV(cvv)) {
        Validation.showError(document.getElementById('cvv'), 'Invalid security code');
        isValid = false;
    }

    // Validate ZIP
    if (!Validation.isValidZipCode(zipCode)) {
        Validation.showError(document.getElementById('zipCode'), 'Invalid ZIP code');
        isValid = false;
    }

    return isValid;
}

/* ===========================
   VALIDATE BANK FORM
   =========================== */

function validateBankForm() {
    const form = document.getElementById('bankForm');
    if (!form) return true;

    Validation.clearAllErrors(form);

    const payeeName = document.getElementById('payeeName').value;
    const bankAmount = document.getElementById('bankAmount').value;
    const accountNumber = document.getElementById('accountNumber').value;
    const payeeAccount = document.getElementById('payeeAccount').value;

    let isValid = true;

    // Validate payee name
    if (!Validation.isValidName(payeeName)) {
        Validation.showError(document.getElementById('payeeName'), 'Please enter a valid name');
        isValid = false;
    }

    // Validate amount
    if (!Validation.isValidAmount(bankAmount)) {
        Validation.showError(document.getElementById('bankAmount'), 'Please enter a valid amount');
        isValid = false;
    }

    // Validate account number
    if (!Validation.isValidAccountNumber(accountNumber)) {
        Validation.showError(document.getElementById('accountNumber'), 'Invalid account number');
        isValid = false;
    }

    // Validate payee account
    if (!Validation.isValidAccountNumber(payeeAccount)) {
        Validation.showError(document.getElementById('payeeAccount'), 'Invalid payee account number');
        isValid = false;
    }

    return isValid;
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setupCardFormatting();
        setupCVVToggle();
    });
} else {
    setupCardFormatting();
    setupCVVToggle();
}
