/* Demo values only. AW-000000000 is not a real account. */
export const options = {
  language: new URLSearchParams(location.search).get('lang') || 'en',
  googleAds: { id: 'AW-000000000', phoneLabel: 'demoLabel123', phoneNumber: '+1 555 0100' },
  attribution: {
    // Used by the plain page. The React page reads the values with useAttribution().
    fields: {
      gclid: '[data-campaign="gclid"]',
      campaignid: '[data-campaign="campaignid"]',
    },
  },
  links: { privacy: 'https://example.com/privacy' },
}
