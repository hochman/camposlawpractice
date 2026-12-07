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

  // ---------- nationality / citizenship (one or more) ----------
  var CODES = ('AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ ' +
    'CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR ' +
    'GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH ' +
    'KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT ' +
    'MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW ' +
    'SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ ' +
    'UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW').split(' ');
  var countrySelect = document.getElementById('nationality');
  var chips = document.getElementById('nationality-chips');
  var chosen = [];

  function countryName(code, language) {
    if (code === 'STATELESS') return language === 'pt' ? 'Apátrida' : 'Stateless';
    return new Intl.DisplayNames([language === 'pt' ? 'pt-BR' : 'en'], { type: 'region' }).of(code);
  }

  function renderCountries() {
    countrySelect.options.length = 1; // keep only the placeholder
    CODES.slice()
      .sort(function (a, b) { return countryName(a, lang).localeCompare(countryName(b, lang), lang); })
      .concat('STATELESS')
      .forEach(function (code) {
        if (chosen.indexOf(code) === -1) countrySelect.add(new Option(countryName(code, lang), code));
      });

    chips.textContent = '';
    chosen.forEach(function (code) {
      var item = document.createElement('li');
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = countryName(code, lang) + ' ×';
      button.setAttribute('aria-label', (lang === 'pt' ? 'Remover ' : 'Remove ') + countryName(code, lang));
      button.addEventListener('click', function () {
        chosen.splice(chosen.indexOf(code), 1);
        renderCountries();
        countrySelect.focus();
      });
      item.appendChild(button);
      chips.appendChild(item);
    });

    // Required only until at least one country has been chosen.
    countrySelect.required = chosen.length === 0;
    countrySelect.setCustomValidity('');
    // Submitted in English, whatever language the page is shown in.
    document.getElementById('nationality-value').value =
      chosen.map(function (code) { return countryName(code, 'en'); }).join('; ');
  }

  countrySelect.addEventListener('change', function () {
    if (!countrySelect.value) return;
    chosen.push(countrySelect.value);
    renderCountries();
  });

  // ---------- phone: country code, DDD (Brazil only), number ----------
  var DIAL = {};
  ('AD376 AE971 AF93 AG1 AL355 AM374 AO244 AR54 AT43 AU61 AZ994 BA387 BB1 BD880 BE32 BF226 BG359 BH973 ' +
   'BI257 BJ229 BN673 BO591 BR55 BS1 BT975 BW267 BY375 BZ501 CA1 CD243 CF236 CG242 CH41 CI225 CL56 CM237 ' +
   'CN86 CO57 CR506 CU53 CV238 CY357 CZ420 DE49 DJ253 DK45 DM1 DO1 DZ213 EC593 EE372 EG20 ER291 ES34 ' +
   'ET251 FI358 FJ679 FM691 FR33 GA241 GB44 GD1 GE995 GH233 GM220 GN224 GQ240 GR30 GT502 GW245 GY592 ' +
   'HK852 HN504 HR385 HT509 HU36 ID62 IE353 IL972 IN91 IQ964 IR98 IS354 IT39 JM1 JO962 JP81 KE254 KG996 ' +
   'KH855 KI686 KM269 KN1 KP850 KR82 KW965 KZ7 LA856 LB961 LC1 LI423 LK94 LR231 LS266 LT370 LU352 LV371 ' +
   'LY218 MA212 MC377 MD373 ME382 MG261 MH692 MK389 ML223 MM95 MN976 MO853 MR222 MT356 MU230 MV960 ' +
   'MW265 MX52 MY60 MZ258 NA264 NE227 NG234 NI505 NL31 NO47 NP977 NR674 NZ64 OM968 PA507 PE51 PG675 ' +
   'PH63 PK92 PL48 PS970 PT351 PW680 PY595 QA974 RO40 RS381 RU7 RW250 SA966 SB677 SC248 SD249 SE46 SG65 ' +
   'SI386 SK421 SL232 SM378 SN221 SO252 SR597 SS211 ST239 SV503 SY963 SZ268 TD235 TG228 TH66 TJ992 ' +
   'TL670 TM993 TN216 TO676 TR90 TT1 TV688 TW886 TZ255 UA380 UG256 US1 UY598 UZ998 VA39 VC1 VE58 VN84 ' +
   'VU678 WS685 XK383 YE967 ZA27 ZM260 ZW263').split(' ').forEach(function (item) {
    DIAL[item.slice(0, 2)] = item.slice(2);
  });
  var phoneCountry = document.getElementById('phone_country');
  var phoneDdd = document.getElementById('phone_ddd');
  var phoneNumber = document.getElementById('phone');

  // Flag emoji built from the two-letter code (Windows shows the letters instead).
  function flag(code) {
    return String.fromCodePoint(0x1F1E6 + code.charCodeAt(0) - 65, 0x1F1E6 + code.charCodeAt(1) - 65);
  }

  function renderPhoneCountries() {
    var selected = phoneCountry.value || 'AU';
    var others = Object.keys(DIAL)
      .filter(function (c) { return c !== 'AU' && c !== 'BR'; })
      .sort(function (a, b) { return countryName(a, lang).localeCompare(countryName(b, lang), lang); });
    phoneCountry.options.length = 0;
    ['AU', 'BR'].concat(others).forEach(function (c) {
      phoneCountry.add(new Option(flag(c) + ' +' + DIAL[c] + ' ' + countryName(c, lang), c));
    });
    phoneCountry.value = selected;
  }

  function updatePhone() {
    var country = phoneCountry.value;
    var brazil = country === 'BR';
    // The closed field shows only flag and code; the open list also has the country name.
    document.getElementById('phone_code_label').textContent = flag(country) + ' +' + DIAL[country];
    phoneDdd.hidden = phoneDdd.disabled = !brazil;
    phoneNumber.placeholder = brazil ? '91234-5678' : (country === 'AU' ? '412 345 678' : '');

    var ddd = phoneDdd.value.replace(/\D/g, '').slice(0, 2);
    var digits = phoneNumber.value.replace(/\D/g, '');
    var number = phoneNumber.value.trim();
    var numberOk;
    if (brazil) {
      phoneDdd.value = ddd;
      digits = digits.slice(0, 9);
      number = digits.length > 4 ? digits.slice(0, -4) + '-' + digits.slice(-4) : digits;
      phoneNumber.value = number;
      numberOk = digits.length === 8 || (digits.length === 9 && digits.charAt(0) === '9');
    } else {
      numberOk = digits.length >= 6 && digits.length <= 15;
    }
    var pt = lang === 'pt';
    phoneDdd.setCustomValidity(!brazil || /^[1-9][1-9]$/.test(ddd) ? '' :
      (pt ? 'Informe o DDD com 2 dígitos.' : 'Enter the 2-digit area code (DDD).'));
    phoneNumber.setCustomValidity(numberOk ? '' :
      (pt ? 'Informe um número de telefone válido.' : 'Please enter a valid phone number.'));

    // Australians often type the leading 0, which is dropped after +61.
    if (country === 'AU') number = number.replace(/^0/, '');
    document.getElementById('phone-value').value =
      '+' + DIAL[country] + ' ' + (brazil ? ddd + ' ' : '') + number;
  }

  phoneCountry.addEventListener('change', updatePhone);
  phoneDdd.addEventListener('input', updatePhone);
  phoneNumber.addEventListener('input', updatePhone);

  // ---------- email format ----------
  // name@domain.tld: no spaces, no leading, trailing or double dots, ending of 2+ letters.
  var EMAIL_RE = /^[A-Za-z0-9_%+'-]+(\.[A-Za-z0-9_%+'-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
  var emailInput = document.getElementById('email');

  function updateEmail() {
    var value = emailInput.value;
    emailInput.setCustomValidity(EMAIL_RE.test(value) ? '' : MESSAGES[lang][value ? 'email' : 'required']);
  }
  emailInput.addEventListener('input', updateEmail);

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
    renderCountries();
    renderPhoneCountries();
    updatePhone();
    updateEmail();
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
  form.querySelectorAll('[required]:not(#email)').forEach(function (field) {
    field.addEventListener('invalid', function () {
      field.setCustomValidity(field.validity.typeMismatch ? MESSAGES[lang].email : MESSAGES[lang].required);
    });
    field.addEventListener('input', function () { field.setCustomValidity(''); });
    field.addEventListener('change', function () { field.setCustomValidity(''); });
  });

  // After the validation listeners, which are attached to [required] fields.
  renderCountries();
  renderPhoneCountries();
  updatePhone();
  updateEmail();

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
