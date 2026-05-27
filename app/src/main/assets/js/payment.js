const PaymentGateway = {
    // Luhn Algorithm validation for credit card numbers
    validateLuhn: function(cardNumber) {
        let num = cardNumber.replace(/\D/g, '');
        let sum = 0;
        let shouldDouble = false;
        
        for (let i = num.length - 1; i >= 0; i--) {
            let digit = parseInt(num.charAt(i));

            if (shouldDouble) {
                if ((digit *= 2) > 9) digit -= 9;
            }

            sum += digit;
            shouldDouble = !shouldDouble;
        }

        return (sum % 10 === 0) && (num.length >= 13 && num.length <= 19);
    },

    // Get card type based on number prefix
    getCardType: function(cardNumber) {
        let cleanNumber = cardNumber.replace(/\D/g, '');
        
        if (cleanNumber.startsWith('4')) {
            return 'visa';
        } else if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[0-1]|2720)/.test(cleanNumber)) {
            return 'mastercard';
        } else if (/^(34|37)/.test(cleanNumber)) {
            return 'amex';
        } else if (/^(6011|65|64[4-9]|622)/.test(cleanNumber)) {
            return 'discover';
        }
        return 'unknown';
    },

    // Formatter for Card Numbers (adds spaces every 4 digits)
    formatCardNumber: function(value) {
        let v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        let matches = v.match(/\d{4,16}/g);
        let match = (matches && matches[0]) || '';
        let parts = [];

        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }

        if (parts.length > 0) {
            return parts.join(' ');
        } else {
            return v;
        }
    },

    // Formatter for Card Expiry Date (MM/YY)
    formatExpiry: function(value) {
        let clean = value.replace(/\D/g, '');
        if (clean.length > 2) {
            return clean.substring(0, 2) + '/' + clean.substring(2, 4);
        }
        return clean;
    },

    // Validate Expiry Date is in future
    validateExpiry: function(expiry) {
        let parts = expiry.split('/');
        if (parts.length !== 2) return false;
        
        let month = parseInt(parts[0], 10);
        let year = parseInt(parts[1], 10);
        if (isNaN(month) || isNaN(year)) return false;
        if (month < 1 || month > 12) return false;

        let now = new Date();
        let currentYear = now.getFullYear() % 100; // 2 digit year
        let currentMonth = now.getMonth() + 1; // 1-indexed

        if (year < currentYear) return false;
        if (year === currentYear && month < currentMonth) return false;
        return true;
    },

    // Simulated API call for checking payment verification
    processPayment: function(cardDetails, amount, callback) {
        // Step 1: Simulated verification API delay (1.5 seconds)
        setTimeout(() => {
            // Verify card number via Luhn
            let isValidCard = this.validateLuhn(cardDetails.number);
            let isValidExpiry = this.validateExpiry(cardDetails.expiry);
            let isValidCVV = cardDetails.cvv.replace(/\D/g, '').length >= 3;

            if (!isValidCard) {
                callback({ success: false, step: 'validate', error: 'Invalid card number. Failed security checksum check.' });
            } else if (!isValidExpiry) {
                callback({ success: false, step: 'validate', error: 'Invalid or expired date.' });
            } else if (!isValidCVV) {
                callback({ success: false, step: 'validate', error: 'Invalid security code (CVV).' });
            } else {
                // Return that OTP verification is required
                let simulatedOTP = Math.floor(100000 + Math.random() * 900000).toString();
                callback({ 
                    success: true, 
                    step: 'otp_required', 
                    simulatedOTP: simulatedOTP,
                    message: 'Security validation successful. OTP has been sent.'
                });
            }
        }, 1500);
    },

    // Simulated API call for verifying the OTP code
    verifyOTP: function(inputOTP, actualOTP, callback) {
        setTimeout(() => {
            if (inputOTP === actualOTP) {
                let transactionId = 'TXN-' + Math.random().toString(36).substring(2, 11).toUpperCase();
                callback({
                    success: true,
                    transactionId: transactionId,
                    date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                });
            } else {
                callback({
                    success: false,
                    error: 'Incorrect OTP. Please enter the correct code shown on screen.'
                });
            }
        }, 1000);
    }
};
