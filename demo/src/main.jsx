import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../../src/styles.css'
import '../demo.css'
import { CookieConsent, useAttribution, useConsent } from '../../src/react.js'
import { options } from '../options.js'

function Status() {
  const consent = useConsent()
  const rows = [
    ['Marketing consent', consent.marketing],
    ['Google tag loaded', consent.googleLoaded],
  ]
  return (
    <section>
      <h2>Live status</h2>
      <ul>
        {rows.map(([label, on]) => (
          <li key={label}>
            {label}: <strong>{on ? 'yes' : 'no'}</strong>
          </li>
        ))}
      </ul>
      <button type="button" onClick={consent.openSettings}>Cookie settings</button>
    </section>
  )
}

function ContactForm() {
  // The values arrive as React state and can be sent with the form.
  const { gclid = '', campaignid = '' } = useAttribution()
  return (
    <section>
      <h2>Enquiry form</h2>
      <label>
        Message <input name="message" placeholder="Hello" />
      </label>
      <input type="hidden" name="gclid" value={gclid} readOnly />
      <input type="hidden" name="campaignid" value={campaignid} readOnly />
      <p>
        Campaign values in React: <code data-testid="react-state">{gclid || '-'} / {campaignid || '-'}</code>
      </p>
    </section>
  )
}

function App() {
  // The form is mounted later, as in a single-page app.
  const [showForm, setShowForm] = useState(false)
  return (
    <main>
      <h1>Fernlight Consent: React demo</h1>
      <p>Add <code>?gclid=TEST123&amp;campaignid=42</code> to the address, then accept.</p>
      <Status />
      <button
        type="button"
        onClick={() => {
          history.pushState({}, '', location.pathname)
          setShowForm(true)
        }}
      >
        Go to the enquiry form
      </button>
      {showForm && <ContactForm />}
      <CookieConsent options={options} />
    </main>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
