/* Outlook add-in: shows the pre-consultation form from the [CLP1:...] code in the open e-mail.
   Everything happens in the browser. Nothing is sent or stored.
   The same page is used for the side panel and for the larger dialog (?dialog=1). */
(function () {
  var isDialog = /[?&]dialog=1/.test(location.search);
  var frame = document.getElementById('form-frame');
  var expand = document.getElementById('expand');
  var print = document.getElementById('print');
  var message = document.getElementById('message');
  var current = null; // the [CLP1:...] code being shown
  var request = 0;    // ignores late answers after the user moves to another e-mail

  var frameReady = new Promise(function (resolve) {
    frame.addEventListener('load', resolve, { once: true });
    frame.src = '../pre-consultation.html';
  });

  // Only the marked code is accepted; line breaks and quote marks inside it are ignored.
  function findCode(text) {
    var match = text.match(/CLP1:([A-Za-z0-9+\/=\s>]+)\]/);
    return match ? '[CLP1:' + match[1].replace(/[^A-Za-z0-9+\/=]/g, '') + ']' : null;
  }

  function decode(code) {
    var binary = atob(code.slice(6, -1));
    var bytes = Uint8Array.from(binary, function (c) { return c.charCodeAt(0); });
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function clear(text) {
    current = null;
    frame.hidden = true;
    expand.disabled = print.disabled = true;
    message.textContent = text;
  }

  function render(code) {
    var mine = request;
    return frameReady.then(function () {
      if (mine !== request) return;
      try {
        frame.hidden = false;
        frame.contentWindow.pcRestore(decode(code));
        current = code;
        expand.disabled = print.disabled = false;
        message.textContent = '';
      } catch (e) {
        clear('O código deste e-mail está incompleto ou inválido.');
      }
    });
  }

  function readEmail() {
    var mine = ++request;
    var item = Office.context.mailbox.item;
    if (!item) return clear('Selecione um e-mail do formulário.');
    clear('Lendo o e-mail...');
    item.body.getAsync(Office.CoercionType.Text, function (result) {
      if (mine !== request) return;
      if (result.status !== Office.AsyncResultStatus.Succeeded) return clear('Não foi possível ler o e-mail.');
      var code = findCode(result.value);
      if (!code) return clear('Este e-mail não tem um formulário (campo viewer_code).');
      render(code);
    });
  }

  function openDialog() {
    var url = location.href.split('?')[0].split('#')[0] + '?dialog=1';
    var code = current;
    Office.context.ui.displayDialogAsync(url, { height: 90, width: 60, displayInIframe: true }, function (result) {
      if (result.status !== Office.AsyncResultStatus.Succeeded) {
        message.textContent = 'Não foi possível abrir a janela maior.';
        return;
      }
      var dialog = result.value;
      dialog.addEventHandler(Office.EventType.DialogMessageReceived, function (arg) {
        if (arg.message === 'ready') dialog.messageChild(code);
      });
    });
  }

  print.addEventListener('click', function () { frame.contentWindow.print(); });
  expand.addEventListener('click', openDialog);

  Office.onReady(function () {
    if (isDialog) {
      expand.hidden = true;
      Office.context.ui.addHandlerAsync(Office.EventType.DialogParentMessageReceived, function (arg) {
        request++;
        render(arg.message);
      }, function () { Office.context.ui.messageParent('ready'); });
      return;
    }
    // Keeps a pinned panel in step with the selected e-mail.
    Office.context.mailbox.addHandlerAsync(Office.EventType.ItemChanged, readEmail);
    readEmail();
  });
})();
