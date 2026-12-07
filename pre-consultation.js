(function () {
  var form = document.getElementById('pre-form');
  var statusEl = document.getElementById('pc-status');
  var submitBtn = document.getElementById('pc-submit');
  var thanks = document.getElementById('pc-thanks');
  var lang = 'en';

  document.getElementById('year').textContent = new Date().getFullYear();

  // ---------- language (EN / PT) ----------
  var texts = document.querySelectorAll('[data-pt]');
  var placeholders = document.querySelectorAll('[data-pt-placeholder]');
  texts.forEach(function (el) { el.dataset.en = el.textContent; });
  placeholders.forEach(function (el) { el.dataset.enPlaceholder = el.placeholder; });

  var MESSAGES = {
    en: {
      sending: 'Sending…',
      error: 'Oops! There was a problem submitting your form. Please try again or email info@camposlawpractice.com.au.',
      config: 'This form is not connected yet. Please email info@camposlawpractice.com.au.',
      required: 'Please fill in this field.',
      email: 'Please enter a valid email address.'
    },
    pt: {
      sending: 'Enviando…',
      error: 'Ops! Houve um problema ao enviar o formulário. Tente novamente ou escreva para info@camposlawpractice.com.au.',
      config: 'Este formulário ainda não está conectado. Escreva para info@camposlawpractice.com.au.',
      required: 'Preencha este campo.',
      email: 'Informe um e-mail válido.'
    }
  };

  function setLang(next) {
    lang = next;
    document.documentElement.lang = next;
    texts.forEach(function (el) { el.textContent = next === 'pt' ? el.dataset.pt : el.dataset.en; });
    placeholders.forEach(function (el) {
      el.placeholder = next === 'pt' ? el.dataset.ptPlaceholder : el.dataset.enPlaceholder;
    });
    document.getElementById('en-btn').classList.toggle('active', next === 'en');
    document.getElementById('pt-btn').classList.toggle('active', next === 'pt');
    document.getElementById('form-language').value = next;
  }
  document.getElementById('en-btn').addEventListener('click', function () { setLang('en'); });
  document.getElementById('pt-btn').addEventListener('click', function () { setLang('pt'); });

  // ---------- conditional questions ----------
  function isSelected(name, value) {
    return Array.prototype.some.call(form.querySelectorAll('[name="' + name + '"]'), function (i) {
      return i.checked && i.value === value;
    });
  }

  function updateConditionals() {
    form.querySelectorAll('[data-show-when]').forEach(function (block) {
      var parts = block.dataset.showWhen.split('=');
      var show = isSelected(parts[0], parts[1]);
      block.hidden = !show;
      // Hidden answers are disabled so they are not submitted.
      block.querySelectorAll('input, textarea, select').forEach(function (c) { c.disabled = !show; });
    });
  }
  form.addEventListener('change', updateConditionals);
  updateConditionals();

  // ---------- declaration date (today, local time) ----------
  var d = new Date();
  var pad = function (n) { return String(n).padStart(2, '0'); };
  document.getElementById('declaration_date').value = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

  // ---------- localised validation messages ----------
  form.querySelectorAll('[required]').forEach(function (field) {
    field.addEventListener('invalid', function () {
      field.setCustomValidity(field.validity.typeMismatch ? MESSAGES[lang].email : MESSAGES[lang].required);
    });
    field.addEventListener('input', function () { field.setCustomValidity(''); });
    field.addEventListener('change', function () { field.setCustomValidity(''); });
  });

  // ---------- submit ----------
  function showStatus(msg, type) {
    statusEl.className = type ? 'status-' + type : '';
    statusEl.textContent = msg;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    if (form.action.indexOf('REPLACE_WITH') !== -1) {
      showStatus(MESSAGES[lang].config, 'error');
      return;
    }

    var data = new FormData(form);
    // Checkbox groups arrive as one readable, comma-separated answer.
    ['enquiry_type', 'objectives'].forEach(function (name) {
      var values = data.getAll(name);
      data.delete(name);
      if (values.length) data.set(name, values.join(', '));
    });

    submitBtn.disabled = true;
    showStatus(MESSAGES[lang].sending, '');

    fetch(form.action, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' }
    }).then(function (response) {
      if (response.ok) {
        form.hidden = true;
        thanks.hidden = false;
        thanks.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        showStatus(MESSAGES[lang].error, 'error');
        submitBtn.disabled = false;
      }
    }).catch(function () {
      showStatus(MESSAGES[lang].error, 'error');
      submitBtn.disabled = false;
    });
  });
})();
