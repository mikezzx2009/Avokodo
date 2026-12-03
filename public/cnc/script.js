// Light interaction: pause other videos when one starts playing.
document.addEventListener('DOMContentLoaded', function () {
  var videos = Array.prototype.slice.call(document.querySelectorAll('video'));
  videos.forEach(function (video) {
    video.addEventListener('play', function () {
      videos.forEach(function (other) {
        if (other !== video && !other.paused) other.pause();
      });
    });
  });

  // Mail service runs on the user's own server IP. The only exposed port is
  // 20682 (SSH + HTTP multiplexed by sslh), so the form submits by a top-level
  // navigation — HTTPS pages may navigate to HTTP, unlike fetch/XHR.
  var MAIL_ENDPOINT = 'http://204.202.3.201:20682/inquiry';

  var form = document.getElementById('cnc-inquiry');
  var note = document.getElementById('inquiry-note');

  function showNote(text, color) {
    if (!note) return;
    note.hidden = false;
    note.textContent = text;
    note.style.color = color;
  }

  // Handle the return jump from the mailer (inquiry=sent / inquiry=failed).
  try {
    var params = new URLSearchParams(window.location.search);
    var status = params.get('inquiry');
    if (status === 'sent') {
      showNote('Thank you — your inquiry was sent. We will reply by email.', '#8fd6b4');
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          event_category: 'inquiry',
          form_location: 'CNC page'
        });
      }
      params.delete('inquiry');
      var clean = params.toString();
      history.replaceState(null, '', window.location.pathname + (clean ? '?' + clean : '') + window.location.hash);
    } else if (status === 'failed') {
      showNote('Could not send. Please email lubroky@avokodotech.com directly.', '#ff9a9a');
      params.delete('inquiry');
      history.replaceState(null, '', window.location.pathname + (params.toString() ? '?' + params.toString() : '') + window.location.hash);
    }
  } catch {
    // Older browsers: ignore the status handling.
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var button = form.querySelector('.inquiry-submit');
      button.disabled = true;
      button.textContent = 'Sending…';

      var data = new FormData(form);
      var query = new URLSearchParams();
      query.set('name', data.get('name') || '');
      query.set('email', data.get('email') || '');
      query.set('company', data.get('company') || '');
      query.set('quantity', data.get('quantity') || '');
      query.set('message', data.get('message') || '');
      query.set('subject', 'CNC machining inquiry');
      query.set('form_location', 'CNC page');
      query.set('source', 'cnc');

      showNote('Sending your inquiry…', '#cfd8e3');
      window.location.href = MAIL_ENDPOINT + '?' + query.toString();
    });
  }
});
