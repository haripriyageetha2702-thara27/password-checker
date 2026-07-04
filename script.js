document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements - Password Strength Checker
  const passwordInput = document.getElementById('password-input');
  const toggleVisibilityBtn = document.getElementById('toggle-password-visibility');
  const eyeOffIcon = toggleVisibilityBtn.querySelector('.eye-off-icon');
  const eyeIcon = toggleVisibilityBtn.querySelector('.eye-icon');
  
  const strengthText = document.getElementById('strength-text');
  const scoreText = document.getElementById('score-text');
  const strengthProgress = document.getElementById('strength-progress');
  
  const reqLength = document.getElementById('req-length');
  const reqUppercase = document.getElementById('req-uppercase');
  const reqLowercase = document.getElementById('req-lowercase');
  const reqNumber = document.getElementById('req-number');
  const reqSpecial = document.getElementById('req-special');
  
  const successMessage = document.getElementById('success-message');
  const suggestionsBox = document.getElementById('suggestions-box');
  const suggestionsList = document.getElementById('suggestions-list');

  // DOM Elements - Password Generator
  const generateBtn = document.getElementById('generate-btn');

  // DOM Elements - Theme Toggle
  const themeToggleBtn = document.getElementById('theme-toggle');

  // List of common passwords to avoid
  const commonPasswords = [
    'password', '123456', '12345678', '123456789', 'qwerty', '12345', 'password123',
    'admin', 'letmein', '1234567', 'password12', '123123', 'qwertyuiop', '111111',
    'password1', 'iloveyou', 'p@ssword', 'p@ssw0rd', 'admin123', 'welcome', 'login'
  ];

  // --- Real-time Password Strength Analysis ---
  
  function analyzePassword() {
    const password = passwordInput.value;
    
    if (password === '') {
      resetStrengthDisplay();
      return;
    }

    // 1. Evaluate checklist criteria
    const hasMinLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    // Support standard special characters (matches !@#$%^&* and others)
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password);

    // Update Checklist UI
    updateChecklistItem(reqLength, hasMinLength);
    updateChecklistItem(reqUppercase, hasUppercase);
    updateChecklistItem(reqLowercase, hasLowercase);
    updateChecklistItem(reqNumber, hasNumber);
    updateChecklistItem(reqSpecial, hasSpecial);

    // 2. Check for common passwords
    const lowerPassword = password.toLowerCase();
    const isCommon = commonPasswords.some(common => lowerPassword.includes(common)) || 
                     /^(\w)\1+$/.test(password); // consecutive repeating characters like "aaaaaa"

    // 3. Calculate Score (0-100)
    let score = 0;
    
    // Length contribution (up to 40 points)
    if (password.length > 0) {
      score += Math.min(password.length * 4, 40);
    }
    
    // Character diversity (up to 60 points)
    if (hasUppercase) score += 15;
    if (hasLowercase) score += 15;
    if (hasNumber) score += 15;
    if (hasSpecial) score += 15;

    // Deductions
    if (isCommon) {
      score = Math.min(score, 20); // Hard cap on common passwords
    }
    
    // Deduct points for sequential numbers/letters (e.g. 123, abc)
    if (hasSequentialChars(password)) {
      score = Math.max(score - 15, 10);
    }

    // 4. Determine Strength Level & UI Update
    let strength = 'weak';
    let label = 'Weak 🔴';
    
    // If all requirements are met and password is not common, it can be strong
    const allMet = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecial;

    if (score >= 80 && allMet && !isCommon) {
      strength = 'strong';
      label = 'Strong 🟢';
    } else if (score >= 45 && (hasMinLength && (hasUppercase || hasLowercase) && (hasNumber || hasSpecial))) {
      strength = 'balanced';
      label = 'Balanced 🟡';
    } else {
      strength = 'weak';
      label = 'Weak 🔴';
    }

    // Adjust score display
    scoreText.textContent = score;

    // Update strength text and color classes
    strengthText.textContent = label;
    strengthText.className = `strength-${strength}`;

    // Update progress bar
    strengthProgress.className = `progress-bar ${strength}`;

    // 5. Generate Recommendations / Success Feedback
    const suggestions = [];

    if (!hasMinLength) {
      suggestions.push('Increase password length (minimum 8 characters).');
    }
    if (!hasUppercase) {
      suggestions.push('Add uppercase letters (A-Z).');
    }
    if (!hasLowercase) {
      suggestions.push('Add lowercase letters (a-z).');
    }
    if (!hasNumber) {
      suggestions.push('Add numbers (0-9).');
    }
    if (!hasSpecial) {
      suggestions.push('Add special characters (e.g., !@#$%^&*).');
    }
    if (isCommon) {
      suggestions.push('Avoid common passwords, words, or simple keyboard patterns.');
    }

    if (strength === 'strong') {
      successMessage.classList.remove('hidden');
      suggestionsBox.classList.add('hidden');
    } else {
      successMessage.classList.add('hidden');
      displaySuggestions(suggestions);
    }
  }

  function updateChecklistItem(item, isMet) {
    const crossIcon = item.querySelector('.cross-icon');
    const checkIcon = item.querySelector('.check-icon');
    
    if (isMet) {
      item.className = 'checklist-item req-met';
      crossIcon.classList.add('hidden');
      checkIcon.classList.remove('hidden');
    } else {
      item.className = 'checklist-item req-unmet';
      crossIcon.classList.remove('hidden');
      checkIcon.classList.add('hidden');
    }
  }

  function displaySuggestions(suggestions) {
    suggestionsList.innerHTML = '';
    
    if (suggestions.length === 0) {
      suggestionsBox.classList.add('hidden');
      return;
    }

    suggestions.forEach(suggestion => {
      const li = document.createElement('li');
      li.textContent = suggestion;
      suggestionsList.appendChild(li);
    });

    suggestionsBox.classList.remove('hidden');
  }

  function resetStrengthDisplay() {
    strengthText.textContent = 'Empty';
    strengthText.className = 'strength-empty';
    scoreText.textContent = '0';
    strengthProgress.className = 'progress-bar';
    
    // Reset Checklist to unmet
    const checklistItems = [reqLength, reqUppercase, reqLowercase, reqNumber, reqSpecial];
    checklistItems.forEach(item => {
      updateChecklistItem(item, false);
    });

    successMessage.classList.add('hidden');
    suggestionsBox.classList.add('hidden');
  }

  // Simple check for sequential character strings like "123", "abc", "qwe"
  function hasSequentialChars(str) {
    const clean = str.toLowerCase();
    for (let i = 0; i < clean.length - 2; i++) {
      const code1 = clean.charCodeAt(i);
      const code2 = clean.charCodeAt(i + 1);
      const code3 = clean.charCodeAt(i + 2);
      
      // Check alphabetical or numerical sequence (asc/desc)
      if ((code2 === code1 + 1 && code3 === code2 + 1) || 
          (code2 === code1 - 1 && code3 === code2 - 1)) {
        return true;
      }
    }
    return false;
  }

  // Password input event listener
  passwordInput.addEventListener('input', analyzePassword);

  // Toggle password input visibility (Show/Hide)
  toggleVisibilityBtn.addEventListener('click', () => {
    const isPassword = passwordInput.getAttribute('type') === 'password';
    passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
    
    if (isPassword) {
      eyeOffIcon.classList.add('hidden');
      eyeIcon.classList.remove('hidden');
      toggleVisibilityBtn.setAttribute('aria-label', 'Hide password');
      toggleVisibilityBtn.setAttribute('title', 'Hide password');
    } else {
      eyeOffIcon.classList.remove('hidden');
      eyeIcon.classList.add('hidden');
      toggleVisibilityBtn.setAttribute('aria-label', 'Show password');
      toggleVisibilityBtn.setAttribute('title', 'Show password');
    }
  });

  // --- Similar Passwords Generator ---

  // Generate button listener
  generateBtn.addEventListener('click', () => {
    const basePassword = passwordInput.value.trim();
    const suggestionsContainer = document.getElementById('suggestions-container');
    const generatorNote = document.getElementById('generator-note');

    suggestionsContainer.innerHTML = ''; // Clear container

    let suggestions = [];

    if (basePassword === '') {
      // Fallback: Generate 5 completely random secure passwords
      for (let i = 0; i < 5; i++) {
        suggestions.push(generateRandomSecurePassword());
      }
      generatorNote.classList.add('hidden'); // Hide the "similar to input" note
    } else {
      // Generate 5 similar passwords based on the input
      suggestions = generateSimilarVariants(basePassword);
      generatorNote.classList.remove('hidden'); // Show the "similar to input" note
    }

    // Render suggestions
    suggestions.forEach(password => {
      const card = document.createElement('div');
      card.className = 'suggestion-card';
      
      // Allow user to click the text to populate it back into the checker
      const textSpan = document.createElement('span');
      textSpan.className = 'suggestion-text';
      textSpan.textContent = password;
      textSpan.title = 'Click to test in analyzer';
      textSpan.style.cursor = 'pointer';
      textSpan.addEventListener('click', () => {
        passwordInput.value = password;
        analyzePassword();
      });

      const copySubBtn = document.createElement('button');
      copySubBtn.className = 'suggestion-copy-btn';
      copySubBtn.type = 'button';
      copySubBtn.setAttribute('aria-label', 'Copy password');
      copySubBtn.setAttribute('title', 'Copy to clipboard');

      // Copy icon SVG
      copySubBtn.innerHTML = `
        <svg class="copy-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
        </svg>
        <svg class="copy-success-icon hidden" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span class="tooltip">Copy</span>
      `;

      copySubBtn.addEventListener('click', async (e) => {
        e.stopPropagation(); // Avoid triggering card click
        const copyIcon = copySubBtn.querySelector('.copy-icon');
        const copySuccessIcon = copySubBtn.querySelector('.copy-success-icon');
        const tooltip = copySubBtn.querySelector('.tooltip');

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(password);
          } else {
            // Fallback for non-secure contexts
            const tempInput = document.createElement('input');
            tempInput.value = password;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand('copy');
            document.body.removeChild(tempInput);
          }

          // Show success feedback
          copyIcon.classList.add('hidden');
          copySuccessIcon.classList.remove('hidden');
          tooltip.textContent = 'Copied!';
          copySubBtn.classList.add('copied');

          setTimeout(() => {
            copyIcon.classList.remove('hidden');
            copySuccessIcon.classList.add('hidden');
            tooltip.textContent = 'Copy';
            copySubBtn.classList.remove('copied');
          }, 2000);
        } catch (err) {
          console.error('Failed to copy: ', err);
        }
      });

      card.appendChild(textSpan);
      card.appendChild(copySubBtn);
      suggestionsContainer.appendChild(card);
    });
  }
  );

  // Cryptographically secure random strong password generator (Fallback)
  function generateRandomSecurePassword() {
    const upperPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowerPool = 'abcdefghijklmnopqrstuvwxyz';
    const numberPool = '0123456789';
    const symbolPool = '!@#$%^&*';
    
    const length = 16;
    let passwordArr = [
      getRandomChar(upperPool),
      getRandomChar(lowerPool),
      getRandomChar(numberPool),
      getRandomChar(symbolPool)
    ];
    
    const combinedPool = upperPool + lowerPool + numberPool + symbolPool;
    for (let i = 4; i < length; i++) {
      passwordArr.push(getRandomChar(combinedPool));
    }
    
    return shuffleArray(passwordArr).join('');
  }

  // Cryptographically secure character selector
  function getRandomChar(pool) {
    const randomBuffer = new Uint32Array(1);
    window.crypto.getRandomValues(randomBuffer);
    const randomIndex = randomBuffer[0] % pool.length;
    return pool[randomIndex];
  }

  // Cryptographically secure Fisher-Yates array shuffle
  function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const randomBuffer = new Uint32Array(1);
      window.crypto.getRandomValues(randomBuffer);
      const j = randomBuffer[0] % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Deterministic variants builder based on user inputs
  function generateSimilarVariants(base) {
    const variants = [];
    
    // Helper to capitalize first character
    const capFirst = (str) => {
      if (!str) return str;
      return str.charAt(0).toUpperCase() + str.slice(1);
    };

    // Helper to force minimum criteria for 🟢 Strong
    const forceStrong = (str) => {
      let result = str;
      const hasUpper = /[A-Z]/.test(result);
      const hasLower = /[a-z]/.test(result);
      const hasNum = /\d/.test(result);
      const hasSym = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(result);

      while (result.length < 8) {
        result += 'x';
      }

      if (!hasUpper) {
        const lowerIndex = result.search(/[a-z]/);
        if (lowerIndex !== -1) {
          result = result.substring(0, lowerIndex) + result.charAt(lowerIndex).toUpperCase() + result.substring(lowerIndex + 1);
        } else {
          result += 'X';
        }
      }
      
      if (!hasLower) {
        result += 'x';
      }

      if (!hasNum) {
        result += '2';
      }

      if (!hasSym) {
        result += '!';
      }

      return result;
    };

    // VARIATION 1: Capitalize First + Short Number Suffix
    let v1 = capFirst(base);
    if (/\d$/.test(v1)) {
      v1 += '@2026';
    } else {
      v1 += '26';
    }
    variants.push(forceStrong(v1));

    // VARIATION 2: Separator Swap + Full Year Suffix
    let v2 = capFirst(base);
    if (v2.includes('@')) {
      v2 = v2.replace('@', '#');
      v2 += '2026';
    } else if (/\d+$/.test(v2)) {
      const match = v2.match(/^(.*?)(\d+)$/);
      if (match) {
        v2 = match[1] + '#' + match[2] + 'Secure';
      } else {
        v2 += '#Secure';
      }
    } else {
      v2 += '#2026';
    }
    variants.push(forceStrong(v2));

    // VARIATION 3: Capitalize + End Symbol + Pro/Year Suffix
    let v3 = capFirst(base);
    if (/\d$/.test(v3)) {
      v3 += '!Pro';
    } else if (v3.includes('@')) {
      v3 += '!26';
    } else {
      v3 += '$2026';
    }
    variants.push(forceStrong(v3));

    // VARIATION 4: Leet-speak Substitution + End Symbol Suffix
    let v4 = capFirst(base);
    let replaced = false;
    if (v4.includes('i')) {
      v4 = v4.replace('i', '1');
      replaced = true;
    }
    if (v4.includes('o')) {
      v4 = v4.replace('o', '0');
      replaced = true;
    }
    if (v4.includes('a')) {
      v4 = v4.replace('a', '!');
      replaced = true;
    }
    if (v4.includes('s')) {
      v4 = v4.replace('s', '$');
      replaced = true;
    }
    if (!replaced) {
      v4 += '1';
    }

    if (v4.includes('@')) {
      v4 += '#';
    } else if (/\d$/.test(v4)) {
      v4 += '$Secure';
    } else {
      v4 += '#';
    }
    variants.push(forceStrong(v4));

    // VARIATION 5: Internal Capitalization + Suffix
    let v5 = capFirst(base);
    if (v5.length > 4 && /[a-zA-Z]/.test(v5.charAt(4))) {
      v5 = v5.substring(0, 4) + v5.charAt(4).toUpperCase() + v5.substring(5);
    }
    
    if (v5.includes('@')) {
      v5 += '26!';
    } else if (v5.includes('#')) {
      v5 += '2026!';
    } else if (/\d$/.test(v5)) {
      v5 += '@Secure';
    } else {
      v5 += '_26';
    }
    variants.push(forceStrong(v5));

    // Filter duplicates just in case
    return [...new Set(variants)].slice(0, 5);
  }

  // --- Theme Toggle Control ---

  // Check for saved theme preference, otherwise default to dark mode
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });
});

