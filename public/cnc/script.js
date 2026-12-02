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

  var form = document.getElementById('cnc-inquiry');
  var note = document.getElementById('inquiry-note');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var button = form.querySelector('.inquiry-submit');
      button.disabled = true;
      button.textContent = 'Sending…';
      var data = new FormData(form);
      var payload = {
        name: data.get('name'),
        email: data.get('email'),
        company: data.get('company'),
        quantity: data.get('quantity'),
        message: data.get('message'),
        subject: 'CNC machining inquiry',
        form_location: 'CNC page'
      };
      fetch('https://avokodo-hardware-catalog.app.workbuddy.host/inquiry?sharecode=N3HUK3PQ3W', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (response) {
        if (!response.ok) throw new Error('server returned ' + response.status);
        return response.json().catch(function () { throw new Error('bad server response'); });
      }).then(function (result) {
        if (!result || String(result.success) !== 'true') {
          throw new Error((result && result.message) || 'form rejected');
        }
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'generate_lead', {
            event_category: 'inquiry',
            form_location: 'CNC page'
          });
        }
        form.reset();
        note.hidden = false;
        note.textContent = 'Thank you — your inquiry was sent. We will reply by email.';
        note.style.color = '#8fd6b4';
      }).catch(function (err) {
        note.hidden = false;
        note.textContent = 'Could not send (' + (err && err.message ? err.message : 'network error') + '). Please email lubroky@avokodotech.com directly.';
        note.style.color = '#ff9a9a';
      }).finally(function () {
        button.disabled = false;
        button.innerHTML = 'Send inquiry <span aria-hidden="true">↗</span>';
      });
    });
  }
});
