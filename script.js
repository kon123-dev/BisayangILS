var API_KEY = "AIzaSyBMicpLhsV6XK_z58-LuJc1tHtVm-kX9MI";

var SIGN_UP_URL = "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + API_KEY;
var SIGN_IN_URL = "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + API_KEY;
var PASSWORD_RESET_URL = "https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=" + API_KEY;
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function showScreen(id) {
  var screens = document.querySelectorAll('.screen');
  for (var i = 0; i < screens.length; i++) {
    screens[i].classList.remove('active');
  }
  document.getElementById(id).classList.add('active');

  if (id === 'signup') {
    resetSignupForm();
  }

  if (id === 'forgot-password') {
    resetForgotPasswordForm();
  }
}

function resetSignupForm() {
  document.getElementById('signup-email').value = '';
  document.getElementById('signup-pass').value = '';
  document.getElementById('signup-confirm').value = '';

  clearError('signup-email-err');
  clearError('signup-pass-err');
  clearError('signup-confirm-err');
  clearError('terms-err');
  clearError('signup-firebase-err');

  var cbSignup = document.getElementById('cb-signup');
  var cbTerms = document.getElementById('cb-terms');

  if (cbSignup.classList.contains('checked')) {
    cbSignup.classList.remove('checked');
  }
  if (cbTerms.classList.contains('checked')) {
    cbTerms.classList.remove('checked');
  }

  document.getElementById('signup-pass').type = 'password';
  document.getElementById('signup-confirm').type = 'password';
}

function resetForgotPasswordForm() {
  document.getElementById('reset-email').value = '';

  clearError('reset-email-err');
  clearError('reset-firebase-err');
}

function toggleCheckbox(checkboxId) {
  var box = document.getElementById(checkboxId);
  box.classList.toggle('checked');

  for (var i = 1; i < arguments.length; i++) {
    var input = document.getElementById(arguments[i]);
    if (input) {
      input.type = box.classList.contains('checked') ? 'text' : 'password';
    }
  }
}

function showError(id, message) {
  var el = document.getElementById(id);
  el.textContent = message;
  el.classList.add('show');
}

function clearError(id) {
  var el = document.getElementById(id);
  el.textContent = '';
  el.classList.remove('show');
}

function showToast(message) {
  var toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(function () {
    toast.classList.remove('show');
  }, 3000);
}

function getFirebaseError(code) {
  var errors = {
    'EMAIL_EXISTS':          'This email is already registered.',
    'INVALID_EMAIL':         'Please enter a valid email address.',
    'MISSING_EMAIL':         'Email is required.',
    'WEAK_PASSWORD':         'Password must be at least 6 characters.',
    'EMAIL_NOT_FOUND':       'No account found with this email.',
    'INVALID_PASSWORD':      'Incorrect password. Please try again.',
    'USER_DISABLED':         'This account has been disabled.',
    'TOO_MANY_ATTEMPTS_TRY_LATER': 'Too many attempts. Please try again later.',
    'OPERATION_NOT_ALLOWED': 'Email/password sign-in is not enabled in Firebase Auth.',
    'INVALID_LOGIN_CREDENTIALS': 'Invalid email or password.'
  };
  return errors[code] || 'Something went wrong. Please try again.';
}

function handleLogin() {
  var email = document.getElementById('login-email').value.trim();
  var pass  = document.getElementById('login-pass').value;
  var valid = true;

  clearError('login-email-err');
  clearError('login-pass-err');
  clearError('login-firebase-err');

  if (email === '') {
    showError('login-email-err', 'Email is required.');
    valid = false;
  }

  if (email && !EMAIL_PATTERN.test(email)) {
    showError('login-email-err', 'Please enter a valid email address.');
    valid = false;
  }

  if (pass === '') {
    showError('login-pass-err', 'Password is required.');
    valid = false;
  }

  if (!valid) return;

  document.getElementById('login-btn').disabled = true;
  document.getElementById('login-btn').textContent = 'Signing in...';

  var xhr = new XMLHttpRequest();
  xhr.open('POST', SIGN_IN_URL, true);
  xhr.setRequestHeader('Content-Type', 'application/json');

  xhr.onload = function () {
    var data = JSON.parse(xhr.responseText);

    document.getElementById('login-btn').disabled = false;
    document.getElementById('login-btn').textContent = 'Sign In';

    if (xhr.status === 200) {
      document.getElementById('success-email').textContent = 'Logged in as: ' + data.email;
      showScreen('success');
      showToast('Welcome back!');
    } else {
      var code = data.error.message;
      showError('login-firebase-err', getFirebaseError(code));
    }
  };

  xhr.onerror = function () {
    document.getElementById('login-btn').disabled = false;
    document.getElementById('login-btn').textContent = 'Sign In';
    showError('login-firebase-err', 'Network error. Please check your connection.');
  };

  xhr.send(JSON.stringify({
    email: email,
    password: pass,
    returnSecureToken: true
  }));
}

function handleSignup() {
  var email   = document.getElementById('signup-email').value.trim();
  var pass    = document.getElementById('signup-pass').value;
  var confirm = document.getElementById('signup-confirm').value;
  var terms   = document.getElementById('cb-terms').classList.contains('checked');
  var valid   = true;

  clearError('signup-email-err');
  clearError('signup-pass-err');
  clearError('signup-confirm-err');
  clearError('terms-err');
  clearError('signup-firebase-err');

  if (email === '') {
    showError('signup-email-err', 'Email is required.');
    valid = false;
  }

  if (email && !EMAIL_PATTERN.test(email)) {
    showError('signup-email-err', 'Please enter a valid email address.');
    valid = false;
  }

  if (pass.length < 6) {
    showError('signup-pass-err', 'Password must be at least 6 characters.');
    valid = false;
  }

  if (pass !== confirm) {
    showError('signup-confirm-err', 'Passwords do not match.');
    valid = false;
  }

  if (!terms) {
    showError('terms-err', 'Please accept the terms and conditions.');
    valid = false;
  }

  if (!valid) return;

  document.getElementById('signup-btn').disabled = true;
  document.getElementById('signup-btn').textContent = 'Creating account...';

  var xhr = new XMLHttpRequest();
  xhr.open('POST', SIGN_UP_URL, true);
  xhr.setRequestHeader('Content-Type', 'application/json');

  xhr.onload = function () {
    var data = JSON.parse(xhr.responseText);

    document.getElementById('signup-btn').disabled = false;
    document.getElementById('signup-btn').textContent = 'Sign Up';

    if (xhr.status === 200) {
      showToast('Account created! Please sign in.');
      showScreen('login');
    } else {
      var code = data.error.message;
      showError('signup-firebase-err', getFirebaseError(code));
    }
  };

  xhr.onerror = function () {
    document.getElementById('signup-btn').disabled = false;
    document.getElementById('signup-btn').textContent = 'Sign Up';
    showError('signup-firebase-err', 'Network error. Please check your connection.');
  };

  xhr.send(JSON.stringify({
    email: email,
    password: pass,
    returnSecureToken: true
  }));
}

function handleLogout() {
  showScreen('login');
  showToast('Logged out successfully.');
}

function handlePasswordReset() {
  var email = document.getElementById('reset-email').value.trim();
  var valid = true;

  clearError('reset-email-err');
  clearError('reset-firebase-err');

  if (email === '') {
    showError('reset-email-err', 'Email is required.');
    valid = false;
  }

  if (email && !EMAIL_PATTERN.test(email)) {
    showError('reset-email-err', 'Please enter a valid email address.');
    valid = false;
  }

  if (!valid) return;

  document.getElementById('reset-btn').disabled = true;
  document.getElementById('reset-btn').textContent = 'Sending...';

  var xhr = new XMLHttpRequest();
  xhr.open('POST', PASSWORD_RESET_URL, true);
  xhr.setRequestHeader('Content-Type', 'application/json');

  xhr.onload = function () {
    var data = {};
    try {
      data = JSON.parse(xhr.responseText || '{}');
    } catch (e) {
      data = {};
    }

    document.getElementById('reset-btn').disabled = false;
    document.getElementById('reset-btn').textContent = 'Send Reset Link';

    if (xhr.status === 200) {
      document.getElementById('reset-email-display').textContent = 'Password reset link sent to: ' + email;
      showScreen('reset-sent');
      showToast('Reset link sent to your email!');

      document.getElementById('reset-email').value = '';
    } else {
      var code = data.error && data.error.message ? data.error.message : '';
      showError('reset-firebase-err', getFirebaseError(code));
    }
  };

  xhr.onerror = function () {
    document.getElementById('reset-btn').disabled = false;
    document.getElementById('reset-btn').textContent = 'Send Reset Link';
    showError('reset-firebase-err', 'Network error. Please check your connection.');
  };

  xhr.send(JSON.stringify({
    email: email,
    requestType: 'PASSWORD_RESET'
  }));
}
