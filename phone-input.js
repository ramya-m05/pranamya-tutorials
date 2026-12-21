// Phone boxes on the website and in the admin dashboard accept only a 10-digit
// Indian mobile number. Letters and symbols are dropped as they are typed.
(() => {
  const clean = (value) => {
    let digits = value.replace(/\D/g, '');
    // Pasted or auto-filled numbers often come as +91 98765 43210 or 098765 43210.
    if (/^\s*\+91/.test(value)) digits = digits.slice(2);
    else if (/^(91\d{10}|0\d{10})$/.test(digits)) digits = digits.slice(-10);
    return digits.slice(0, 10);
  };

  document.querySelectorAll('input[type="tel"][name="phone"]').forEach((input) => {
    input.inputMode = 'numeric';
    input.pattern = '[6-9][0-9]{9}';
    input.title = 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9';
    input.addEventListener('input', () => {
      // Leave "+", "+9" and "+91" alone while someone is still typing the country code.
      if (/^\s*\+(9|91)?$/.test(input.value)) return;
      const digits = clean(input.value);
      if (digits !== input.value) input.value = digits;
    });
  });
})();
