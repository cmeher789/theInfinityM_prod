import React from 'react';
import { Link } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import LegalLayout, { Info, P, UL, H2, BusinessContactBlock } from './LegalLayout';
import { BUSINESS as B } from '../../config/businessInfo';

const Email = () => <Link href={`mailto:${B.supportEmail}`} sx={{ color: '#38bdf8' }}>{B.supportEmail}</Link>;
const Name = () => <>{B.brandName} (operated by <Info value={B.legalName} />)</>;

/* ───────────────────────── Terms & Conditions ───────────────────────── */
export function TermsAndConditions() {
  return (
    <LegalLayout title="Terms & Conditions" subtitle="Please read these terms carefully before using our website or purchasing any service.">
      <P>
        These Terms &amp; Conditions ("Terms") govern your use of the website <Info value={B.website} /> and the services offered by <Name />
        ("we", "us", "our"). By accessing the website, creating an account or making a payment, you agree to be bound by these Terms.
      </P>

      <H2>1. Services</H2>
      <P>We provide the following digital services:</P>
      <UL items={[
        'Online certification exams ("Test for Internship") with digitally issued certificates.',
        'Internship programmes with assigned tasks, submissions and reviewer feedback.',
        'A curated directory of third-party software products and tools.',
      ]} />
      <P>All services are delivered online. No physical goods are sold or shipped.</P>

      <H2>2. Eligibility and accounts</H2>
      <UL items={[
        'You must be at least 18 years old, or have the consent of a parent or guardian, to create an account or make a payment.',
        'You are responsible for keeping your login credentials confidential and for all activity under your account.',
        'You must provide accurate, current information and update it if it changes.',
      ]} />

      <H2>3. Fees and payments</H2>
      <UL items={[
        <>Prices for paid services are listed on our <Link component={RouterLink} to="/pricing" sx={{ color: '#38bdf8' }}>Pricing</Link> page in Indian Rupees (INR) and include applicable taxes unless stated otherwise.</>,
        'Payments are processed securely by our authorised third-party payment gateway. We do not store your card, UPI or net-banking credentials.',
        'A service is activated only after the payment is successfully confirmed by the payment gateway.',
        'We may revise prices at any time; revised prices do not affect orders already paid for.',
      ]} />

      <H2>4. Exams and certificates</H2>
      <UL items={[
        'Each exam has a fixed number of attempts, a time limit and a pass mark, shown before you start.',
        'Any attempt to cheat, impersonate another person, share questions or tamper with the exam may lead to disqualification and revocation of certificates without refund.',
        'Certificates can be verified publicly using the certificate number. We may revoke a certificate issued in error or obtained through misconduct.',
        'A certificate is evidence of passing our assessment. It is not a guarantee of employment or placement.',
      ]} />

      <H2>5. Internship programmes</H2>
      <P>
        Internship tasks, deadlines and evaluation criteria are communicated through your dashboard. Completion depends on submitting work
        that meets the stated requirements. Work you submit remains yours, but you grant us a licence to review it and use it for evaluation.
      </P>

      <H2>6. Third-party products</H2>
      <P>
        The product directory links to websites and products owned by third parties. We do not control and are not responsible for their content,
        pricing, availability or policies. Any purchase you make on a third-party website is solely between you and that third party.
      </P>

      <H2>7. Acceptable use</H2>
      <UL items={[
        'Do not use the website for any unlawful purpose or in breach of these Terms.',
        'Do not attempt to gain unauthorised access to any part of the website, other accounts or our systems.',
        'Do not upload malicious code, spam or content that is abusive, defamatory or infringes the rights of others.',
      ]} />

      <H2>8. Intellectual property</H2>
      <P>
        All content on the website, including the exam questions, course material, logos and design, belongs to us or our licensors and is protected
        by law. You may not copy, reproduce or distribute it without our written permission.
      </P>

      <H2>9. Refunds and cancellations</H2>
      <P>
        Refunds and cancellations are governed by our{' '}
        <Link component={RouterLink} to="/refund-policy" sx={{ color: '#38bdf8' }}>Refund &amp; Cancellation Policy</Link>.
      </P>

      <H2>10. Limitation of liability</H2>
      <P>
        The website and services are provided on an "as is" and "as available" basis. To the maximum extent permitted by law, we are not liable
        for any indirect, incidental or consequential loss. Our total liability for any claim relating to a paid service is limited to the amount
        you paid for that service.
      </P>

      <H2>11. Suspension and termination</H2>
      <P>We may suspend or terminate an account that breaches these Terms. You may close your account at any time by contacting us.</P>

      <H2>12. Governing law</H2>
      <P>
        These Terms are governed by the laws of India. Courts at <Info value={B.jurisdictionCity} />, India shall have exclusive jurisdiction over any dispute.
      </P>

      <H2>13. Changes to these Terms</H2>
      <P>We may update these Terms from time to time. The "Last updated" date above shows when they were last changed.</P>

      <H2>14. Contact</H2>
      <BusinessContactBlock />
    </LegalLayout>
  );
}

/* ───────────────────────────── Privacy Policy ───────────────────────────── */
export function PrivacyPolicy() {
  return (
    <LegalLayout title="Privacy Policy" subtitle="How we collect, use and protect your personal information.">
      <P>
        This Privacy Policy explains how <Name /> collects, uses, shares and protects your personal data when you use our website and services.
        It is published in accordance with the Information Technology Act, 2000, the rules made under it, and the Digital Personal Data Protection Act, 2023.
      </P>

      <H2>1. Information we collect</H2>
      <UL items={[
        'Account information: name, email address, phone number, gender and date of birth that you provide.',
        'Exam and internship data: answers, scores, attempts, certificates, task submissions and feedback.',
        'Communications: messages you send through the contact form, feedback and support emails.',
        'Payment information: transaction ID, amount and status received from the payment gateway. We do not collect or store card numbers, CVV, UPI PIN or banking passwords.',
        'Technical data: IP address, browser type, device information and usage logs, used for security and to improve the service.',
      ]} />

      <H2>2. How we use your information</H2>
      <UL items={[
        'To create and manage your account and authenticate you.',
        'To deliver exams, issue and verify certificates, and run internship programmes.',
        'To process payments, issue invoices and handle refunds.',
        'To respond to queries and provide customer support.',
        'To prevent fraud, cheating and misuse, and to keep the platform secure.',
        'To comply with legal and regulatory obligations.',
      ]} />

      <H2>3. Sharing of information</H2>
      <P>We do not sell your personal data. We share it only with:</P>
      <UL items={[
        'Payment gateway and banking partners, to process your payments.',
        'Hosting, email and infrastructure providers who process data on our behalf under confidentiality obligations.',
        'Anyone who verifies a certificate: the public verification page shows the certificate holder\'s name, programme, score and issue date.',
        'Government or law-enforcement authorities when required by law.',
      ]} />

      <H2>4. Cookies and local storage</H2>
      <P>
        We use browser local storage to keep you signed in, and may use cookies for essential site functionality and analytics. You can clear them
        from your browser settings; some features may then stop working.
      </P>

      <H2>5. Data security</H2>
      <P>
        We use reasonable security practices, including encrypted connections (HTTPS), hashed passwords and access controls. No method of transmission
        or storage is completely secure, but we work to protect your data and will notify you as required by law in the event of a breach.
      </P>

      <H2>6. Data retention</H2>
      <P>
        We keep your data for as long as your account is active or as needed to provide the services, issue and verify certificates, and meet legal,
        tax and accounting obligations. After that, it is deleted or anonymised.
      </P>

      <H2>7. Your rights</H2>
      <UL items={[
        'Access the personal data we hold about you.',
        'Correct or update inaccurate data (you can edit your profile from the dashboard).',
        'Request deletion of your data, subject to legal retention requirements.',
        'Withdraw consent, which may limit the services we can provide.',
        'Raise a grievance with our Grievance Officer (details below).',
      ]} />

      <H2>8. Children</H2>
      <P>Users under 18 may use the services only with the consent and supervision of a parent or guardian.</P>

      <H2>9. Grievance Officer</H2>
      <P>
        {B.grievanceOfficer?.name ? (
          <>
            Name: <Info value={B.grievanceOfficer.name} /><br />
            Email: <Info value={B.grievanceOfficer.email || B.supportEmail} /><br />
          </>
        ) : (
          <>Email: <Email /><br /></>
        )}
        We will acknowledge grievances within 48 hours and aim to resolve them within 30 days.
      </P>

      <H2>10. Changes to this policy</H2>
      <P>We may update this policy from time to time. The "Last updated" date above shows when it was last changed.</P>

      <H2>11. Contact</H2>
      <BusinessContactBlock />
    </LegalLayout>
  );
}

/* ───────────────────── Refund & Cancellation Policy ───────────────────── */
export function RefundPolicy() {
  return (
    <LegalLayout title="Refund & Cancellation Policy" subtitle="When you can cancel a purchase and how refunds are processed.">
      <P>This policy applies to all paid services purchased from <Name />.</P>

      <H2>1. Cancellation</H2>
      <UL items={[
        <>You can cancel a purchase within {B.refundRequestWindowDays} days of payment, provided you have not started the service (for example, you have not begun any exam attempt or submitted any internship task).</>,
        <>To cancel, email <Email /> with your registered email address, order or transaction ID and reason for cancellation.</>,
      ]} />

      <H2>2. Eligible refunds</H2>
      <UL items={[
        'Cancellation within the cancellation window, before the service is used: full refund.',
        'Duplicate payment for the same service: full refund of the duplicate amount.',
        'Payment deducted but service not activated because of a technical failure on our side: full refund, or activation of the service at your choice.',
        'Service not delivered as described and not fixed within a reasonable time after you inform us: full or partial refund.',
      ]} />

      <H2>3. Non-refundable cases</H2>
      <UL items={[
        'Exam fees after an exam attempt has been started, whatever the result.',
        'Internship programme fees after the first task has been submitted or the programme has run beyond the cancellation window.',
        'Disqualification or account suspension because of cheating, misconduct or breach of our Terms & Conditions.',
        'Purchases made on third-party websites listed in our product directory; please contact that seller directly.',
      ]} />

      <H2>4. Refund process and timeline</H2>
      <UL items={[
        'We review refund requests and confirm the decision by email within 2 working days.',
        <>Approved refunds are initiated within {B.refundProcessingDays} working days to the original payment method (card, UPI, net banking or wallet).</>,
        'The time for the money to reach your account after we initiate the refund depends on your bank or payment provider, typically 5–7 working days.',
        'We do not charge a fee for refunds. Any charges levied by your bank are outside our control.',
      ]} />

      <H2>5. Failed transactions</H2>
      <P>
        If money is debited but the payment shows as failed, it is usually reversed automatically by the bank or payment gateway within 5–7 working days.
        If it is not, contact us with the transaction details and we will help resolve it.
      </P>

      <H2>6. Contact for refunds</H2>
      <BusinessContactBlock />
    </LegalLayout>
  );
}

/* ───────────────────── Shipping & Delivery Policy ───────────────────── */
export function ShippingPolicy() {
  return (
    <LegalLayout title="Shipping & Delivery Policy" subtitle="How and when our digital services are delivered.">
      <H2>1. Digital delivery only</H2>
      <P>
        <Name /> sells digital services only. Nothing is physically shipped, so no shipping charges apply and there is no delivery address to provide.
      </P>

      <H2>2. Delivery method and timeline</H2>
      <UL items={[
        <>Paid services are activated in your account immediately after payment is confirmed, and in any case within {B.serviceActivationHours} hours.</>,
        'A confirmation is sent to your registered email address.',
        'Exams become available under Dashboard → Exam Portal; internship tasks under Dashboard → Internship Tasks.',
        'Certificates are issued digitally after you pass an exam. You can download the PDF from your dashboard, and anyone can verify it online with the certificate number.',
      ]} />

      <H2>3. Delays</H2>
      <P>
        If a service you paid for is not active in your account within {B.serviceActivationHours} hours, email <Email /> with your transaction ID.
        If we cannot deliver it, you are entitled to a full refund under our{' '}
        <Link component={RouterLink} to="/refund-policy" sx={{ color: '#38bdf8' }}>Refund &amp; Cancellation Policy</Link>.
      </P>

      <H2>4. Service area</H2>
      <P>Our services are available online to users in India. Access from other countries may be possible but is not guaranteed.</P>

      <H2>5. Contact</H2>
      <BusinessContactBlock />
    </LegalLayout>
  );
}
