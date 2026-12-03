(() => {
  const views = {
    login: document.getElementById('login-view'),
    register: document.getElementById('register-view'),
    otp: document.getElementById('otp-view'),
  };

  // Login elements
  const loginForm = document.getElementById('login-form');
  const loginPhone = document.getElementById('login-phone');
  const loginPassword = document.getElementById('login-password');
  const loginPin = document.getElementById('login-pin');
  const rememberMe = document.getElementById('remember-me');
  const agreePrivacy = document.getElementById('agree-privacy');
  const loginError = document.getElementById('login-error');
  const goRegisterBtn = document.getElementById('go-register-btn');
  const forgetPasswordBtn = document.getElementById('forget-password-btn');

  // Register elements
  const registerForm = document.getElementById('register-form');
  const registerBackBtn = document.getElementById('register-back-btn');
  const regUsername = document.getElementById('reg-username');
  const regPassword = document.getElementById('reg-password');
  const regPhone = document.getElementById('reg-phone');
  const regOtp = document.getElementById('reg-otp');
  const regInvite = document.getElementById('reg-invite');
  const registerError = document.getElementById('register-error');

  // OTP elements
  const otpForm = document.getElementById('otp-form');
  const otpInput = document.getElementById('otp-input');
  const otpError = document.getElementById('otp-error');
  const maskedPhoneEl = document.getElementById('masked-phone');
  const resendOtpBtn = document.getElementById('resend-otp-btn');
  const otpConfirmBtn = otpForm.querySelector('button[type="submit"]');
  const backToLoginBtn = document.getElementById('back-to-login-btn');

  // Privacy modal elements
  const privacyModal = document.getElementById('privacy-modal');
  const openPrivacyBtn = document.getElementById('open-privacy-btn');
  const closePrivacyBtn = document.getElementById('close-privacy-btn');
  const agreeModalBtn = document.getElementById('agree-modal-btn');

  // Toast
  const toastEl = document.getElementById('toast');

  const STORAGE_KEY = 'diwapay_remember_phone';
  let resendTimer = null;
  let resendSeconds = 45;
  let otpRedirectTimer = null;
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  function keepDigitsOnly(inputEl) {
    inputEl.addEventListener('input', () => {
      inputEl.value = inputEl.value.replace(/\D/g, '');
    });
  }

  function formatMaskedPhone(phone) {
    const clean = (phone || '').replace(/\D/g, '');
    const lastTwo = clean.length >= 2 ? clean.slice(-2) : '66';
    return `+91 \u2022\u2022\u2022\u2022\u2022 \u2022\u2022${lastTwo}`;
  }

  function stopResendCountdown() {
    if (resendTimer) {
      clearInterval(resendTimer);
      resendTimer = null;
    }
  }

  function startResendCountdown(seconds = 45) {
    stopResendCountdown();
    resendSeconds = seconds;
    resendOtpBtn.disabled = true;
    resendOtpBtn.textContent = `Resend OTP in ${resendSeconds}s`;

    resendTimer = setInterval(() => {
      resendSeconds -= 1;
      if (resendSeconds <= 0) {
        stopResendCountdown();
        resendOtpBtn.disabled = false;
        resendOtpBtn.textContent = 'Resend OTP';
      } else {
        resendOtpBtn.textContent = `Resend OTP in ${resendSeconds}s`;
      }
    }, 1000);
  }

  function clearOtpRedirect() {
    if (otpRedirectTimer) {
      clearTimeout(otpRedirectTimer);
      otpRedirectTimer = null;
    }
    if (otpConfirmBtn) {
      otpConfirmBtn.disabled = false;
    }
  }

  function switchView(targetName) {
    Object.entries(views).forEach(([name, el]) => {
      el.hidden = name !== targetName;
    });
    if (targetName !== 'otp') {
      stopResendCountdown();
      clearOtpRedirect();
    }
  }

  function openOtpView(phone, clearInitialError = true) {
    maskedPhoneEl.textContent = formatMaskedPhone(phone);
    if (clearInitialError) {
      otpInput.value = '';
      otpError.textContent = '';
    }
    switchView('otp');
    startResendCountdown(45);
    otpInput.focus();
  }

  function openPrivacyModal() {
    privacyModal.hidden = false;
    closePrivacyBtn.focus();
  }

  function closePrivacyModal() {
    privacyModal.hidden = true;
  }

  // Digits-only constraints
  [loginPhone, loginPin, regPhone, regOtp, otpInput].forEach(keepDigitsOnly);

  [loginPhone, loginPassword, loginPin].forEach((el) => {
    el.addEventListener('input', () => {
      if (loginError.textContent) {
        loginError.textContent = '';
      }
    });
  });

  // Restore remembered phone
  try {
    const savedPhone = localStorage.getItem(STORAGE_KEY);
    if (savedPhone) {
      loginPhone.value = savedPhone;
      rememberMe.checked = true;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  // Navigation handlers
  goRegisterBtn.addEventListener('click', () => {
    loginError.textContent = '';
    registerError.textContent = '';
    switchView('register');
  });

  registerBackBtn.addEventListener('click', () => {
    registerError.textContent = '';
    switchView('login');
  });

  function clearLoginDetails() {
    loginPhone.value = '';
    loginPassword.value = '';
    loginPin.value = '';
    rememberMe.checked = false;
  }

  backToLoginBtn.addEventListener('click', () => {
    otpError.textContent = '';
    clearLoginDetails();
    switchView('login');
  });

  // Privacy Modal handlers
  openPrivacyBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openPrivacyModal();
  });

  closePrivacyBtn.addEventListener('click', closePrivacyModal);

  agreeModalBtn.addEventListener('click', () => {
    agreePrivacy.checked = true;
    loginError.textContent = '';
    closePrivacyModal();
  });

  privacyModal.addEventListener('click', (e) => {
    if (e.target === privacyModal) {
      closePrivacyModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !privacyModal.hidden) {
      closePrivacyModal();
    }
  });

  // Login submission
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginError.textContent = '';

    const phone = loginPhone.value.trim();
    const password = loginPassword.value.trim();
    const pin = loginPin.value.trim();

    if (phone.length !== 10) {
      loginError.textContent = 'Please enter a valid 10-digit phone number.';
      loginPhone.focus();
      return;
    }
    if (!password) {
      loginError.textContent = 'Please enter your password.';
      loginPassword.focus();
      return;
    }
    if (pin.length !== 6) {
      loginError.textContent = 'Please enter your 6-digit PIN.';
      loginPin.focus();
      return;
    }
    if (!agreePrivacy.checked) {
      loginError.textContent = 'Please agree to the User Privacy Agreement.';
      return;
    }

    try {
      if (rememberMe.checked) {
        localStorage.setItem(STORAGE_KEY, phone);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors
    }

    openOtpView(phone, true);
  });

  // Forget password action
  forgetPasswordBtn.addEventListener('click', () => {
    loginError.textContent = '';
    const phone = loginPhone.value.trim();
    if (phone.length !== 10) {
      loginError.textContent = 'Enter your 10-digit phone number to verify OTP.';
      loginPhone.focus();
      return;
    }
    openOtpView(phone, true);
    showToast('Verification code sent for password reset.');
  });

  // Register submission
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    registerError.textContent = '';

    const username = regUsername.value.trim();
    const password = regPassword.value.trim();
    const phone = regPhone.value.trim();
    const otp = regOtp.value.trim();
    const invite = regInvite.value.trim();

    if (!username) {
      registerError.textContent = 'Please enter a user name.';
      regUsername.focus();
      return;
    }
    if (password.length < 6) {
      registerError.textContent = 'Password must be at least 6 characters.';
      regPassword.focus();
      return;
    }
    if (phone.length !== 10) {
      registerError.textContent = 'Please enter a valid 10-digit phone number.';
      regPhone.focus();
      return;
    }
    if (!otp) {
      openOtpView(phone, true);
      showToast('Please enter the verification code.');
      return;
    }
    if (!invite) {
      registerError.textContent = 'Please enter your invite code.';
      regInvite.focus();
      return;
    }

    loginPhone.value = phone;
    switchView('login');
    showToast('Registration submitted. Please log in.');
  });

  // OTP Verification
  otpInput.addEventListener('input', () => {
    if (otpError.textContent) {
      otpError.textContent = '';
    }
  });

  resendOtpBtn.addEventListener('click', () => {
    if (resendOtpBtn.disabled) return;
    otpError.textContent = '';
    startResendCountdown(45);
    showToast('A new verification code has been sent.');
  });

  otpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = otpInput.value.trim();

    if (!code) {
      otpError.textContent = 'Invalid OTP';
      otpInput.focus();
      return;
    }

    clearOtpRedirect();
    otpError.textContent = 'Invalid OTP';
    showToast('Invalid OTP');
    if (otpConfirmBtn) {
      otpConfirmBtn.disabled = true;
    }

    otpRedirectTimer = setTimeout(() => {
      otpInput.value = '';
      otpError.textContent = '';
      clearLoginDetails();
      switchView('login');
      loginError.textContent = 'Invalid OTP';
    }, 1200);
  });
})();
