import { showToast } from './utils.js';
import { validateEmail, validatePassword, validateRequired, validatePasswordMatch, getPasswordStrength, showFieldError, clearFieldError, clearAllErrors } from './validation.js';
import { API } from './api.js';

// Detect page
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// ========== LOGIN ==========
if (loginForm) {
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const passwordToggle = document.getElementById('loginPasswordToggle');
  const loginBtn = document.getElementById('loginBtn');

  // Password visibility toggle
  passwordToggle.addEventListener('click', () => {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    passwordToggle.textContent = type === 'password' ? '👁️' : '🙈';
  });

  // Real-time validation on blur
  emailInput.addEventListener('blur', () => {
    const result = validateEmail(emailInput.value);
    if (!result.valid) showFieldError(emailInput, result.message);
    else clearFieldError(emailInput);
  });
  emailInput.addEventListener('input', () => clearFieldError(emailInput));
  
  passwordInput.addEventListener('blur', () => {
    const result = validateRequired(passwordInput.value, 'Password');
    if (!result.valid) showFieldError(passwordInput, result.message);
    else clearFieldError(passwordInput);
  });
  passwordInput.addEventListener('input', () => clearFieldError(passwordInput));

  // Form submission
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAllErrors(loginForm);
    let hasError = false;

    const emailResult = validateEmail(emailInput.value);
    if (!emailResult.valid) { showFieldError(emailInput, emailResult.message); hasError = true; }
    
    const passResult = validateRequired(passwordInput.value, 'Password');
    if (!passResult.valid) { showFieldError(passwordInput, passResult.message); hasError = true; }
    
    if (hasError) return;

    loginBtn.disabled = true;
    loginBtn.innerHTML = '<span class="spinner"></span> Logging in...';

    try {
      const response = await API.login(emailInput.value, passwordInput.value);
      if (response.success) {
        showToast('Welcome back! Redirecting...', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
      } else {
        showToast(response.message || 'Login failed. Please check your credentials.', 'error');
      }
    } catch (err) {
      showToast('Login failed. Please try again.', 'error');
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = 'Log In';
    }
  });
}

// ========== REGISTER ==========
if (registerForm) {
  const nameInput = document.getElementById('registerName');
  const emailInput = document.getElementById('registerEmail');
  const passwordInput = document.getElementById('registerPassword');
  const confirmInput = document.getElementById('registerConfirmPassword');
  const passwordToggle = document.getElementById('registerPasswordToggle');
  const confirmToggle = document.getElementById('registerConfirmToggle');
  const strengthFill = document.getElementById('strengthFill');
  const strengthText = document.getElementById('strengthText');
  const registerBtn = document.getElementById('registerBtn');
  const termsCheckbox = document.getElementById('termsCheckbox');
  const termsError = document.getElementById('termsError');

  // Password toggles
  passwordToggle?.addEventListener('click', () => {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
    passwordToggle.textContent = type === 'password' ? '👁️' : '🙈';
  });
  
  confirmToggle?.addEventListener('click', () => {
    const type = confirmInput.type === 'password' ? 'text' : 'password';
    confirmInput.type = type;
    confirmToggle.textContent = type === 'password' ? '👁️' : '🙈';
  });

  // Password strength indicator
  passwordInput.addEventListener('input', () => {
    const strength = getPasswordStrength(passwordInput.value);
    strengthFill.className = 'strength-fill ' + strength.label;
    if (passwordInput.value) {
      strengthText.textContent = `Password strength: ${strength.label}`;
      strengthText.style.color = strength.color;
    } else {
      strengthText.textContent = '';
    }
    clearFieldError(passwordInput);
    
    // Also re-validate match if confirm has value
    if (confirmInput.value) {
      const matchResult = validatePasswordMatch(passwordInput.value, confirmInput.value);
      if (!matchResult.valid) showFieldError(confirmInput, matchResult.message);
      else clearFieldError(confirmInput);
    }
  });

  // Blur validation for all fields
  nameInput.addEventListener('blur', () => {
    const result = validateRequired(nameInput.value, 'Full Name');
    if (!result.valid) showFieldError(nameInput, result.message);
    else clearFieldError(nameInput);
  });
  nameInput.addEventListener('input', () => clearFieldError(nameInput));

  emailInput.addEventListener('blur', () => {
    const result = validateEmail(emailInput.value);
    if (!result.valid) showFieldError(emailInput, result.message);
    else clearFieldError(emailInput);
  });
  emailInput.addEventListener('input', () => clearFieldError(emailInput));

  passwordInput.addEventListener('blur', () => {
    const result = validatePassword(passwordInput.value);
    if (!result.valid) showFieldError(passwordInput, result.message);
    else clearFieldError(passwordInput);
  });

  confirmInput.addEventListener('blur', () => {
    const result = validatePasswordMatch(passwordInput.value, confirmInput.value);
    if (!result.valid) showFieldError(confirmInput, result.message);
    else clearFieldError(confirmInput);
  });
  confirmInput.addEventListener('input', () => clearFieldError(confirmInput));
  
  termsCheckbox.addEventListener('change', () => {
    if (termsCheckbox.checked) termsError.textContent = '';
  });

  // Form submission
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAllErrors(registerForm);
    termsError.textContent = '';
    let hasError = false;
    
    // Validate all fields
    const nameResult = validateRequired(nameInput.value, 'Full Name');
    if (!nameResult.valid) { showFieldError(nameInput, nameResult.message); hasError = true; }
    
    const emailResult = validateEmail(emailInput.value);
    if (!emailResult.valid) { showFieldError(emailInput, emailResult.message); hasError = true; }
    
    const passResult = validatePassword(passwordInput.value);
    if (!passResult.valid) { showFieldError(passwordInput, passResult.message); hasError = true; }
    
    const confirmResult = validatePasswordMatch(passwordInput.value, confirmInput.value);
    if (!confirmResult.valid) { showFieldError(confirmInput, confirmResult.message); hasError = true; }
    
    // Check terms accepted
    if (!termsCheckbox.checked) {
      termsError.textContent = 'You must agree to the Terms of Service and Privacy Policy';
      hasError = true;
    }
    
    if (hasError) return;

    registerBtn.disabled = true;
    registerBtn.innerHTML = '<span class="spinner"></span> Creating account...';

    try {
      const response = await API.signup({
        name: nameInput.value,
        email: emailInput.value,
        password: passwordInput.value
      });
      
      if (response.success) {
        showToast('Account created successfully! Redirecting...', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500);
      } else {
        showToast(response.message || 'Registration failed. Please try again.', 'error');
      }
    } catch (err) {
      showToast('Registration failed. Please try again.', 'error');
    } finally {
      registerBtn.disabled = false;
      registerBtn.textContent = 'Sign Up';
    }
  });
}
