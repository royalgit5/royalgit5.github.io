// mewolf.in/delete-account: log in, then ask for the deletion. The login is kept only in this open page.
(function () {
  var API = 'https://ipqiipadmmnlzkljuqno.supabase.co', KEY = 'sb_publishable_SDJAiBZy94KfHeJKQ-UjWw_y7AeEpxq', token = '', number = ''
  var $ = function (i) { return document.getElementById(i) }, say = function (t) { $('say').textContent = t || '' }
  var OTP = {
    sent: 'The OTP is on its way.', too_soon: 'Please wait one minute, then ask again.', phone_limit: 'Too many OTPs for this number. Try again in 1 hour.', ip_limit: 'Too many tries. Please try again later.',
    invalid_number: 'Please enter a correct 10-digit mobile number.', send_failed: 'The SMS could not be sent. Please try again later.', invalid: 'This OTP is not correct.', expired: 'This OTP is too old. Ask for a new one.',
    missing: 'This OTP is too old. Ask for a new one.', locked: 'Too many wrong tries. Ask for a new OTP.', banned: 'This account is banned. Write to us in the app under Report & Tickets.'
  }
  function post(url, body, auth) {
    var h = { 'content-type': 'application/json', apikey: KEY }
    if (auth) h.authorization = 'Bearer ' + auth
    return fetch(API + url, { method: 'POST', headers: h, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json() })
  }
  function work(button, what) {
    button.disabled = true; say('One moment…')
    return what().catch(function () { say('Something went wrong. Please try again.') }).then(function () { button.disabled = false })
  }
  function ask() {
    $('box').innerHTML = '<p>You are logged in. Your account will be deleted after 7 days.</p><button id="yes" class="red">Delete my account</button>'
    say('')
    $('yes').onclick = function () {
      work($('yes'), function () {
        return post('/rest/v1/rpc/delete_my_account', {}, token).then(function (r) {
          if (r.status !== 'ok') { say(r.status === 'owner' ? 'This account cannot be deleted here.' : 'Please open this page again and log in.'); return }
          token = ''; say('')
          $('box').innerHTML = '<p><b>Your account will be deleted.</b> Everything is removed after 7 days. Log in to the app before then if you change your mind.</p>'
        })
      })
    }
  }
  $('google').onclick = function () { location.href = API + '/auth/v1/authorize?provider=google&prompt=select_account&redirect_to=' + encodeURIComponent('https://mewolf.in/delete-account') }
  $('phone').onsubmit = function (e) {
    e.preventDefault()
    var d = $('num').value.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '')
    if (!/^[6-9]\d{9}$/.test(d)) { say(OTP.invalid_number); return }
    work(e.target.querySelector('button'), function () {
      return post('/functions/v1/account', { step: 'send', mobile: d }).then(function (r) { say(OTP[r.status] || OTP.send_failed); if (r.status === 'sent') { number = d; $('code').hidden = false; $('otp').focus() } })
    })
  }
  $('code').onsubmit = function (e) {
    e.preventDefault()
    work(e.target.querySelector('button'), function () {
      return post('/functions/v1/account', { step: 'verify', mobile: number, otp: $('otp').value.trim() }).then(function (r) { if (r.status === 'ok') { token = r.accessToken; ask() } else say(OTP[r.status] || 'Login did not work. Please try again.') })
    })
  }
  // Back from Google: the login stands behind the #, which is taken out of the address at once.
  var back = new URLSearchParams(location.hash.slice(1))
  if (location.hash) history.replaceState(null, '', location.pathname)
  if (back.get('access_token')) { token = back.get('access_token'); ask() } else if (back.get('error')) say('Google login did not work. Please try again.')
})()
