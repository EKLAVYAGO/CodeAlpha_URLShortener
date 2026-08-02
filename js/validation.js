export function validateURL(url) {
    if (!url) return { valid: false, message: 'URL is required' };
    try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return { valid: false, message: 'URL must start with http:// or https://' };
        }
        return { valid: true, message: '' };
    } catch (e) {
        return { valid: false, message: 'Invalid URL format' };
    }
}

export function validateEmail(email) {
    if (!email) return { valid: false, message: 'Email is required' };
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) {
        return { valid: false, message: 'Invalid email address' };
    }
    return { valid: true, message: '' };
}

export function getPasswordStrength(password) {
    if (!password) return { score: 0, label: 'empty', color: 'transparent' };
    
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    let label = 'empty';
    let color = 'transparent';
    
    if (score <= 1) { label = 'weak'; color = 'var(--error)'; }
    else if (score === 2) { label = 'weak'; color = 'var(--error)'; }
    else if (score === 3) { label = 'fair'; color = 'var(--warning)'; }
    else if (score === 4) { label = 'good'; color = '#eab308'; }
    else if (score === 5) { label = 'strong'; color = 'var(--success)'; score = 4; } // Max score logic
    
    return { score, label, color };
}

export function validatePassword(password) {
    if (!password) return { valid: false, message: 'Password is required', strength: getPasswordStrength('') };
    if (password.length < 8) return { valid: false, message: 'Password must be at least 8 characters', strength: getPasswordStrength(password) };
    
    return { valid: true, message: '', strength: getPasswordStrength(password) };
}

export function validateAlias(alias) {
    if (!alias) return { valid: true, message: '' }; // Optional
    if (alias.length < 3 || alias.length > 20) {
        return { valid: false, message: 'Alias must be between 3 and 20 characters' };
    }
    if (!/^[a-zA-Z0-9-]+$/.test(alias)) {
        return { valid: false, message: 'Alias can only contain letters, numbers, and hyphens' };
    }
    if (alias.indexOf('--') !== -1) {
        return { valid: false, message: 'Alias cannot contain consecutive hyphens' };
    }
    if (alias.startsWith('-') || alias.endsWith('-')) {
        return { valid: false, message: 'Alias cannot start or end with a hyphen' };
    }
    return { valid: true, message: '' };
}

export function validateRequired(value, fieldName) {
    if (!value || String(value).trim() === '') {
        return { valid: false, message: `${fieldName} is required` };
    }
    return { valid: true, message: '' };
}

export function validatePasswordMatch(password, confirmPassword) {
    if (password !== confirmPassword) {
        return { valid: false, message: 'Passwords do not match' };
    }
    return { valid: true, message: '' };
}

export function showFieldError(inputElement, message) {
    if (!inputElement) return;
    inputElement.classList.add('error');
    
    const parent = inputElement.closest('.form-group') || inputElement.parentElement;
    let errorEl = parent.querySelector('.form-error');
    if (!errorEl) {
        errorEl = document.createElement('span');
        errorEl.className = 'form-error';
        parent.appendChild(errorEl);
    }
    errorEl.textContent = message;
}

export function clearFieldError(inputElement) {
    if (!inputElement) return;
    inputElement.classList.remove('error');
    
    const parent = inputElement.closest('.form-group') || inputElement.parentElement;
    const errorEl = parent.querySelector('.form-error');
    if (errorEl) {
        errorEl.textContent = '';
    }
}

export function clearAllErrors(form) {
    if (!form) return;
    const inputs = form.querySelectorAll('.form-input');
    inputs.forEach(input => clearFieldError(input));
}
