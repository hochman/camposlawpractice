(function () {
  var form = document.getElementById('pre-form');
  var statusEl = document.getElementById('pc-status');
  var submitBtn = document.getElementById('pc-submit');
  var thanks = document.getElementById('pc-thanks');
  var lang = 'en';

  document.getElementById('year').textContent = new Date().getFullYear();

  // ---------- language (EN / PT) ----------
  var texts = Array.prototype.slice.call(document.querySelectorAll('[data-pt]'));
  var placeholders = Array.prototype.slice.call(document.querySelectorAll('[data-pt-placeholder]'));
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

  var emailError = document.getElementById('email-error');
  var showEmailError = false;
  var emailTimer;

  // Says what is wrong, most specific first. Returns '' when the address is fine.
  function emailProblem(value) {
    var pt = lang === 'pt';
    var say = function (en, ptText) { return pt ? ptText : en; };
    if (!value) return MESSAGES[lang].required;
    if (EMAIL_RE.test(value)) return '';
    var parts = value.split('@');
    if (/\s/.test(value)) return say('The email cannot contain spaces.', 'O e-mail não pode ter espaços.');
    if (parts.length === 1) return say('The "@" is missing.', 'Falta o "@".');
    if (parts.length > 2) return say('Use only one "@".', 'Use apenas um "@".');
    if (!parts[0]) return say('Something is missing before the "@".', 'Falta o nome antes do "@".');
    if (!parts[1]) return say('The domain is missing after the "@" (e.g. gmail.com).', 'Falta o domínio depois do "@" (ex.: gmail.com).');
    if (value.indexOf('..') !== -1) return say('There are two dots in a row.', 'Há dois pontos seguidos.');
    if (/^\.|\.$/.test(parts[0]) || /^\.|\.$/.test(parts[1])) return say('A dot is in the wrong place.', 'Há um ponto no lugar errado.');
    if (parts[1].indexOf('.') === -1) return say('The domain is incomplete (e.g. .com or .com.au).', 'O domínio está incompleto (ex.: .com ou .com.br).');
    if (!/\.[A-Za-z]{2,}$/.test(parts[1])) return say('The ending needs at least 2 letters (e.g. .com).', 'O final precisa de pelo menos 2 letras (ex.: .com).');
    return say('There is a character that is not allowed.', 'Há um caractere não permitido.');
  }

  function updateEmail() {
    var problem = emailProblem(emailInput.value);
    emailInput.setCustomValidity(problem);
    var visible = showEmailError && problem !== '';
    emailError.textContent = visible ? (emailInput.value ? (lang === 'pt' ? 'E-mail inválido. ' : 'Invalid email. ') : '') + problem : '';
    emailInput.setAttribute('aria-invalid', String(visible));
  }

  function revealEmailError() {
    clearTimeout(emailTimer);
    showEmailError = true;
    updateEmail();
  }

  // Show it on leaving the field, or after a short pause in typing.
  emailInput.addEventListener('input', function () {
    clearTimeout(emailTimer);
    updateEmail();
    emailTimer = setTimeout(function () { if (emailInput.value) revealEmailError(); }, 800);
  });
  emailInput.addEventListener('blur', function () { if (emailInput.value) revealEmailError(); });
  emailInput.addEventListener('invalid', revealEmailError);

  // ---------- address: country, state and city suggestions ----------
  // Free public sources, no key: IBGE for Brazil, CountriesNow elsewhere. Only the chosen
  // country and state are sent. If a source fails, the client can still type freely.
  var addressCountry = document.getElementById('address_country');
  var stateInput = document.getElementById('address_state');
  var cityInput = document.getElementById('address_city');
  var IBGE = 'https://servicodados.ibge.gov.br/api/v1/localidades/estados';
  var COUNTRIES_NOW = 'https://countriesnow.space/api/v0.1/countries/';
  var brazilStates = {};

  function renderAddressCountries() {
    var selected = addressCountry.value;
    addressCountry.options.length = 1;
    CODES.slice()
      .sort(function (x, y) { return countryName(x, lang).localeCompare(countryName(y, lang), lang); })
      .forEach(function (code) { addressCountry.add(new Option(countryName(code, lang), code)); });
    addressCountry.value = selected;
  }

  function fillList(id, names) {
    var list = document.getElementById(id);
    list.textContent = '';
    names.forEach(function (name) {
      var option = document.createElement('option');
      option.value = name;
      list.appendChild(option);
    });
  }

  function getJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }

  function loadStates() {
    var code = addressCountry.value;
    fillList('state-list', []);
    fillList('city-list', []);
    if (!code) return;
    var request = code === 'BR'
      ? getJson(IBGE + '?orderBy=nome').then(function (states) {
          return states.map(function (s) { brazilStates[s.nome] = s.sigla; return s.nome; });
        })
      : getJson(COUNTRIES_NOW + 'states/q?country=' + encodeURIComponent(countryName(code, 'en')))
          .then(function (body) { return body.data.states.map(function (s) { return s.name; }); });
    // Ignore a late answer for a country that is no longer selected.
    request.then(function (names) { if (addressCountry.value === code) fillList('state-list', names); })
      .catch(function () {});
  }

  function loadCities() {
    var code = addressCountry.value;
    var state = stateInput.value.trim();
    fillList('city-list', []);
    if (!code || !state) return;
    var request;
    if (code === 'BR') {
      if (!brazilStates[state]) return;
      request = getJson(IBGE + '/' + brazilStates[state] + '/municipios?orderBy=nome')
        .then(function (cities) { return cities.map(function (c) { return c.nome; }); });
    } else {
      request = getJson(COUNTRIES_NOW + 'state/cities/q?country=' + encodeURIComponent(countryName(code, 'en')) +
        '&state=' + encodeURIComponent(state)).then(function (body) { return body.data; });
    }
    request.then(function (names) {
      if (addressCountry.value === code && stateInput.value.trim() === state) fillList('city-list', names);
    }).catch(function () {});
  }

  addressCountry.addEventListener('change', function () {
    stateInput.value = '';
    cityInput.value = '';
    document.getElementById('address-country-value').value =
      addressCountry.value ? countryName(addressCountry.value, 'en') : '';
    loadStates();
  });
  stateInput.addEventListener('change', function () {
    cityInput.value = '';
    loadCities();
  });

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
    renderAddressCountries();
  }
  document.getElementById('en-btn').addEventListener('click', function () { setLang('en'); });
  document.getElementById('pt-btn').addEventListener('click', function () { setLang('pt'); });

  // ---------- conditional questions ----------
  function isSelected(name, value) {
    return Array.prototype.some.call(form.querySelectorAll('[name="' + name + '"]'), function (i) {
      return i.checked && !i.disabled && i.value === value;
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

  // ---------- previous Australian visas: one block of questions per visa ----------
  var visaCount = document.getElementById('visa_count');
  var visaBlocks = document.getElementById('visa-blocks');
  var visaTemplate = document.getElementById('visa-template');

  function addVisaBlock(n) {
    var holder = document.createElement('div');
    holder.innerHTML = visaTemplate.innerHTML.replace(/\{n\}/g, n);
    var section = holder.firstElementChild;
    section.querySelectorAll('[data-pt]').forEach(function (el) {
      el.dataset.en = el.textContent;
      el.textContent = lang === 'pt' ? el.dataset.pt : el.dataset.en;
      texts.push(el);
    });
    section.querySelectorAll('[data-pt-placeholder]').forEach(function (el) {
      el.dataset.enPlaceholder = el.placeholder;
      if (lang === 'pt') el.placeholder = el.dataset.ptPlaceholder;
      placeholders.push(el);
    });
    visaBlocks.appendChild(section);
  }

  visaCount.addEventListener('change', function () {
    var wanted = parseInt(visaCount.value, 10) || 0;
    // Keep what was already typed: only add blocks at the end or remove from the end.
    while (visaBlocks.children.length > wanted) visaBlocks.lastElementChild.remove();
    while (visaBlocks.children.length < wanted) addVisaBlock(visaBlocks.children.length + 1);
    updateConditionals();
  });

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

  renderAddressCountries();

  // ---------- info bubbles: tap to open, tap elsewhere or Esc to close ----------
  var infoButtons = document.querySelectorAll('.pc-info');
  function openInfo(target) {
    infoButtons.forEach(function (button) {
      var open = button === target && button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
    });
  }
  document.addEventListener('click', function (event) { openInfo(event.target); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') openInfo(null); });

  // ---------- viewer code: lets the practice see the form as the client filled it ----------
  // The code travels inside the submission and is read by pre-consultation-view.html.
  function viewerCode() {
    var fields = [];
    new FormData(form).forEach(function (value, name) {
      if (name.charAt(0) !== '_' && value !== '') fields.push([name, value]);
    });
    var state = {
      lang: lang,
      nationality: chosen,
      phone: [phoneCountry.value, phoneDdd.value, phoneNumber.value],
      addressCountry: addressCountry.value,
      fields: fields
    };
    var bytes = new TextEncoder().encode(JSON.stringify(state));
    var binary = '';
    bytes.forEach(function (b) { binary += String.fromCharCode(b); });
    return '[CLP1:' + btoa(binary) + ']';
  }

  // Fills the form from a decoded code and makes it read-only.
  window.pcRestore = function (state) {
    form.reset();
    visaBlocks.textContent = '';
    setLang(state.lang === 'pt' ? 'pt' : 'en');
    chosen = state.nationality.filter(function (c) { return /^[A-Z]{2}$/.test(c); });
    renderCountries();
    phoneCountry.value = state.phone[0];
    phoneDdd.value = state.phone[1];
    phoneNumber.value = state.phone[2];
    updatePhone();
    addressCountry.value = state.addressCountry;

    var count = state.fields.filter(function (f) { return f[0] === 'previous_visa_count'; })[0];
    if (count) {
      for (var n = 1; n <= Math.min(parseInt(count[1], 10) || 0, 10); n++) addVisaBlock(n);
    }
    var controls = Array.prototype.slice.call(form.elements);
    state.fields.forEach(function (field) {
      controls.forEach(function (el) {
        if (el.name !== field[0] || el.type === 'hidden') return;
        if (el.type === 'radio' || el.type === 'checkbox') {
          if (el.value === field[1]) el.checked = true;
        } else {
          el.value = field[1];
        }
      });
    });
    // Parents come before the questions that depend on them, so one pass is enough.
    updateConditionals();

    document.body.classList.add('pc-viewing');
    form.querySelectorAll('input, select, textarea, button').forEach(function (el) { el.disabled = true; });
    form.querySelectorAll('textarea').forEach(function (el) {
      el.style.height = 'auto';
      el.style.height = (el.scrollHeight + 4) + 'px';
    });
  };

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
    var code = viewerCode();
    // Checkbox groups arrive as one readable, comma-separated answer.
    ['enquiry_type', 'objectives'].forEach(function (name) {
      var values = data.getAll(name);
      data.delete(name);
      if (values.length) data.set(name, values.join(', '));
    });

    data.set('viewer_code', code);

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
