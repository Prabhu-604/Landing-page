/* ===========================
   PAYMENT HANDLING
   =========================== */

class PaymentHandler {
    constructor() {
        this.currentAmount = 500.00;
        this.processingFee = 0.00;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateAmountDisplay();
    }

    setupEventListeners() {
        // Edit amount
        const editAmountBtn = document.getElementById('editAmountBtn');
        const amountForm = document.getElementById('amountForm');
        const closeAmountModal = document.getElementById('closeAmountModal');
        const amountModal = document.getElementById('amountModal');

        if (editAmountBtn) {
            editAmountBtn.addEventListener('click', () => {
                document.getElementById('amountInput').value = this.currentAmount;
                amountModal.classList.add('active');
            });
        }

        if (amountForm) {
            amountForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const amount = parseFloat(document.getElementById('amountInput').value);
                if (Validation.isValidAmount(amount)) {
                    this.currentAmount = amount;
                    this.updateAmountDisplay();
                    amountModal.classList.remove('active');
                } else {
                    alert('Please enter a valid amount');
                }
            });
        }

        if (closeAmountModal) {
            closeAmountModal.addEventListener('click', () => {
                amountModal.classList.remove('active');
            });
        }

        // Close modal on background click
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });

        // Tab switching
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchTab(btn.dataset.tab);
            });
        });

        // Form submissions
        const cardForm = document.getElementById('cardForm');
        const bankForm = document.getElementById('bankForm');

        if (cardForm) {
            cardForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleCardPayment();
            });
        }

        if (bankForm) {
            bankForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleBankTransfer();
            });
        }

        // QR Scanner
        const qrScannerBtn = document.getElementById('qrScannerBtn');
        const closeQRBtn = document.getElementById('closeQRBtn');
        const qrScannerContainer = document.getElementById('qrScannerContainer');

        if (qrScannerBtn) {
            qrScannerBtn.addEventListener('click', () => {
                qrScannerContainer.classList.toggle('hidden');
            });
        }

        if (closeQRBtn) {
            closeQRBtn.addEventListener('click', () => {
                qrScannerContainer.classList.add('hidden');
            });
        }

        // Close error modal
        const closeErrorBtn = document.getElementById('closeErrorBtn');
        if (closeErrorBtn) {
            closeErrorBtn.addEventListener('click', () => {
                document.getElementById('errorModal').classList.remove('active');
            });
        }
    }

    updateAmountDisplay() {
        // Update amount in display
        document.getElementById('displayAmount').textContent = this.currentAmount.toFixed(2);

        // Update amount in payment buttons
        document.getElementById('cardPayAmount').textContent = this.currentAmount.toFixed(2);
        document.getElementById('bankPayAmount').textContent = this.currentAmount.toFixed(2);

        // Update summary
        this.calculateProcessingFee();
        this.updateSummary();
    }

    calculateProcessingFee() {
        // 2.5% processing fee
        this.processingFee = this.currentAmount * 0.025;
    }

    updateSummary() {
        const total = this.currentAmount + this.processingFee;
        document.getElementById('summaryAmount').textContent = `$${this.currentAmount.toFixed(2)}`;
        document.getElementById('summaryFee').textContent = `$${this.processingFee.toFixed(2)}`;
        document.getElementById('summaryTotal').textContent = `$${total.toFixed(2)}`;
    }

    switchTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });

        // Remove active from all buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Show selected tab
        const selectedTab = document.getElementById(tabName);
        if (selectedTab) {
            selectedTab.classList.add('active');
        }

        // Mark button as active
        event.target.classList.add('active');

        // Update bank amount field
        if (tabName === 'bank-transfer') {
            const bankAmountInput = document.getElementById('bankAmount');
            if (bankAmountInput) {
                bankAmountInput.value = this.currentAmount.toFixed(2);
            }
        }
    }

    handleCardPayment() {
        // Validate form
        if (!validateCardForm()) {
            return;
        }

        // Show loading state
        const submitBtn = document.getElementById('cardSubmitBtn');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');

        submitBtn.disabled = true;
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');

        // Simulate payment processing
        setTimeout(() => {
            this.showSuccessModal('card', {
                cardNumber: document.getElementById('cardNumber').value,
                cardholderName: document.getElementById('cardholderName').value,
            });

            submitBtn.disabled = false;
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');

            // Reset form
            document.getElementById('cardForm').reset();
        }, 2000);
    }

    handleBankTransfer() {
        // Validate form
        if (!validateBankForm()) {
            return;
        }

        // Show loading state
        const submitBtn = document.getElementById('bankSubmitBtn');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');

        submitBtn.disabled = true;
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');

        // Simulate payment processing
        setTimeout(() => {
            this.showSuccessModal('bank', {
                payeeName: document.getElementById('payeeName').value,
                accountNumber: document.getElementById('accountNumber').value,
            });

            submitBtn.disabled = false;
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');

            // Reset form
            document.getElementById('bankForm').reset();
        }, 2000);
    }

    showSuccessModal(paymentMethod, details) {
        const modal = document.getElementById('successModal');
        const total = this.currentAmount + this.processingFee;

        // Update success message
        const successMessage = document.getElementById('successMessage');
        successMessage.textContent = `Your payment of $${this.currentAmount.toFixed(2)} has been processed successfully.`;

        // Update details based on payment method
        const detailsContainer = document.getElementById('successDetails');
        let detailsHTML = '';

        if (paymentMethod === 'card') {
            const lastFourDigits = details.cardNumber.replace(/\s/g, '').slice(-4);
            detailsHTML = `
                <div>Payment Method: Credit/Debit Card</div>
                <div>Card Ending In: ****${lastFourDigits}</div>
                <div>Cardholder: ${details.cardholderName}</div>
                <div>Transaction Amount: $${this.currentAmount.toFixed(2)}</div>
                <div>Processing Fee: $${this.processingFee.toFixed(2)}</div>
                <div>Total Charged: $${total.toFixed(2)}</div>
                <div>Transaction ID: ${this.generateTransactionId()}</div>
                <div>Date & Time: ${new Date().toLocaleString()}</div>
            `;
        } else if (paymentMethod === 'bank') {
            detailsHTML = `
                <div>Payment Method: Bank Transfer</div>
                <div>Payee Name: ${details.payeeName}</div>
                <div>From Account: ****${details.accountNumber.slice(-4)}</div>
                <div>Amount: $${this.currentAmount.toFixed(2)}</div>
                <div>Transaction ID: ${this.generateTransactionId()}</div>
                <div>Date & Time: ${new Date().toLocaleString()}</div>
                <div>Status: Processing</div>
            `;
        }

        detailsContainer.innerHTML = detailsHTML;

        // Show modal
        modal.classList.add('active');
    }

    showErrorModal(message) {
        const modal = document.getElementById('errorModal');
        document.getElementById('errorMessage').textContent = message;
        modal.classList.add('active');
    }

    generateTransactionId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 9);
        return `TXN${timestamp}${random.toUpperCase()}`;
    }
}

// Initialize payment handler when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (document.body.classList.contains('payment-page')) {
            new PaymentHandler();
        }
    });
} else {
    if (document.body.classList.contains('payment-page')) {
        new PaymentHandler();
    }
}
