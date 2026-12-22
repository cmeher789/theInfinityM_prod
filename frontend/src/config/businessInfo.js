// Single source of truth for the business details shown on the policy, contact and
// pricing pages and in the footer. Payment gateways compare these against your KYC
// documents, so they must match your registration exactly.
//
// Values wrapped in [square brackets] are placeholders: replace every one before
// submitting the site for payment-gateway review. Placeholders are highlighted in
// amber on the pages so they are easy to spot.

export const BUSINESS = {
  brandName: 'The Infinity M',
  legalName: 'The Infinity M Pvt. Ltd.',
  entityType: 'Private Limited',
  gstin: '[GSTIN, if registered]',
  cin: '[CIN / registration number]',

  addressLines: [
    '#116A, 7th Cross, Munnekolala Main Road, Munnekollal, Whitefield',
    'Marathalli, Banglore – 560066',
    'Karnataka, India',
  ],
  phone: '+91 7894082038',
  supportEmail: 'support@theinfinitym.com',
  // grievanceOfficer: {
  //   name: '[Grievance officer name]',
  //   email: '[grievance@yourdomain.com]',
  // },
  supportHours: 'Monday to Friday, 10:00 AM – 6:00 PM IST',
  jurisdictionCity: '[City]',
  website: 'https://www.theinfinitym.in',

  // Refund / delivery timelines used across the policies.
  refundProcessingDays: 7,
  refundRequestWindowDays: 7,
  serviceActivationHours: 24,

  lastUpdated: '22 December 2026',
};

// True when the value still contains a [placeholder] anywhere in it.
export const isPlaceholder = (value) => typeof value === 'string' && /\[[^\]]+\]/.test(value);
