<img src="logo.svg" alt="Fernlight Consent" width="260">

A cookie consent banner for any website or React app. Google Ads and campaign
tracking stay off until the visitor agrees.

Based on a tool I built, rewritten as a JavaScript package. The demo values are
made up.

## Screenshots

<img src="screenshots/banner.png" alt="Consent banner on desktop" width="560"> <img src="screenshots/mobile.png" alt="Consent banner on a phone" width="220">

## Features

- Accept all, reject all or choose, in English or German
- Google Consent Mode v2: the Google tag loads only after consent
- Saves campaign values such as `gclid` for your forms, only after consent
- Withdrawing consent clears them and reloads the page
- Works with plain JavaScript and React

## Run the demo

```bash
npm install
npm run dev
```

Open the address it prints and add `?gclid=TEST123&campaignid=42` to the end.
`/plain.html` shows the version without React.

## Use it

Plain JavaScript, with a bundler such as Vite:

```js
import { init } from 'fernlight-consent'
import 'fernlight-consent/styles.css'

init({
  language: 'en',
  googleAds: { id: 'AW-000000000' },
  attribution: { fields: { gclid: '#gclid' } },
  links: { privacy: '/privacy' },
})
```

React:

```jsx
import { CookieConsent, useAttribution, useConsent } from 'fernlight-consent/react'
import 'fernlight-consent/styles.css'

const options = { googleAds: { id: 'AW-000000000' }, attribution: {} }

function App() {
  const { openSettings } = useConsent()
  const { gclid = '' } = useAttribution()

  return (
    <>
      <CookieConsent options={options} />
      <input type="hidden" name="gclid" value={gclid} readOnly />
      <button onClick={openSettings}>Cookie settings</button>
    </>
  )
}
```

The package is not published on npm.

## Tests

```bash
npm test            # unit tests
npm run test:e2e    # browser tests (needs: npx playwright install chromium)
```

## Built with

JavaScript, React, Vite, Vitest, Playwright and
[CookieConsent](https://github.com/orestbida/cookieconsent) by Orest Bida, which
provides the banner itself.

## Note

This handles the technical side of consent. It does not by itself make a website
legally compliant.

Licence: GPL-2.0-or-later
