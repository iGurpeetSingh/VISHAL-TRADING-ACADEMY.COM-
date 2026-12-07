import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Registration.css';

const API_URL = 'https://crypto-trading-alpha.vercel.app/api/academy/registrations';
const COURSE = '35 Days Trading Course – Basic to Advanced';
const MODULES = [
  'Trading Basic Concepts', 'Chart Reading & Analysis', 'SMC & Price Action',
  'Risk Management', 'Crypto Trading Basics', 'Forex Trading Guide',
  'Trading Strategies', 'Practice & Doubt Support',
];

function Field({ label, required = true, children }) {
  return <label className="vta-r-field"><span>{label}{required && <em> *</em>}</span>{children}</label>;
}

function YesNo({ name, label }) {
  return (
    <fieldset className="vta-r-options">
      <legend>{label} <em>*</em></legend>
      <label><input type="radio" name={name} value="Yes" required /> Yes</label>
      <label><input type="radio" name={name} value="No" required /> No</label>
    </fieldset>
  );
}

function ThankYou() {
  return (
    <main className="vta-r-shell">
      <section className="vta-r-success">
        <span className="vta-r-check-icon" aria-hidden="true">✓</span>
        <p className="vta-r-kicker">VISHAL TRADING ACADEMY</p>
        <h1>Thank You for Your Registration!</h1>
        <p>Your registration has been submitted successfully. Our team will contact you after registration.</p>
        <strong>Classes will start shortly.</strong>
        <a href="https://wa.me/919828259167" target="_blank" rel="noreferrer">WhatsApp Support: 9828259167</a>
        <small>Learn • Trade • Grow</small>
      </section>
    </main>
  );
}

function createRequestId() {
  let id = sessionStorage.getItem('vta_registration_request_id');
  if (!id) {
    id = window.crypto?.randomUUID?.() || ('vta-' + Date.now() + '-' + Math.random().toString(36).slice(2));
    sessionStorage.setItem('vta_registration_request_id', id);
  }
  return id;
}

export default function Registration() {
  const [submitted, setSubmitted] = useState(() => sessionStorage.getItem('vta_registration_complete') === 'true');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    if (sessionStorage.getItem('vta_registration_complete') === 'true') {
      setSubmitted(true);
      return;
    }

    const form = new FormData(event.currentTarget);
    const payload = {
      requestId: createRequestId(),
      fullName: String(form.get('fullName') || '').trim(),
      fatherName: String(form.get('fatherName') || '').trim(),
      mobile: String(form.get('mobile') || '').trim(),
      email: String(form.get('email') || '').trim(),
      gender: String(form.get('gender') || ''),
      district: String(form.get('district') || '').trim(),
      state: String(form.get('state') || '').trim(),
      isFresher: String(form.get('isFresher') || ''),
      firstAcademy: String(form.get('firstAcademy') || ''),
      previousTradingExperience: String(form.get('previousTradingExperience') || ''),
      disclaimerAgreed: form.get('disclaimerAgreed') === 'on',
      course: COURSE,
      educationalPurposeAgreed: form.get('educationalPurposeAgreed') === 'on',
      paymentMethod: String(form.get('paymentMethod') || ''),
      paymentStatus: String(form.get('paymentStatus') || ''),
      privacyConsent: form.get('privacyConsent') === 'on',
    };

    setBusy(true);
    setError('');
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.error || 'Registration could not be submitted. Please try again.');
      sessionStorage.setItem('vta_registration_complete', 'true');
      sessionStorage.removeItem('vta_registration_request_id');
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Unable to submit your registration. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (submitted) return <ThankYou />;

  return (
    <main className="vta-r-shell">
      <header className="vta-r-heading">
        <Link to="/" className="vta-r-back">← Back to website</Link>
        <p className="vta-r-kicker">VISHAL TRADING ACADEMY</p>
        <h1>Online Registration Form</h1>
        <h2>35 Days Trading Course – Basic to Advanced</h2>
        <p className="vta-r-subtitle">Crypto + Forex Trading Education</p>
        <p className="vta-r-intro">Welcome to Vishal Trading Academy! Please fill in all the required details carefully to complete your registration.</p>
      </header>

      <form className="vta-r-form" onSubmit={submit}>
        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>01</span><div><h2>Personal Details</h2><p>Enter your contact and personal information.</p></div></div>
          <div className="vta-r-grid">
            <Field label="Full Name"><input name="fullName" autoComplete="name" maxLength="100" required placeholder="Enter your full name" /></Field>
            <Field label="Father’s Name"><input name="fatherName" maxLength="100" required placeholder="Enter father’s name" /></Field>
            <Field label="Mobile / WhatsApp Number"><input name="mobile" type="tel" inputMode="tel" autoComplete="tel" maxLength="18" pattern="[+0-9() -]{10,18}" required placeholder="Enter mobile / WhatsApp number" /></Field>
            <Field label="Email Address"><input name="email" type="email" autoComplete="email" maxLength="160" required placeholder="Enter email address" /></Field>
            <Field label="Gender"><select name="gender" defaultValue="" required><option value="" disabled>Select gender</option><option>Male</option><option>Female</option><option>Other</option></select></Field>
            <Field label="District"><input name="district" maxLength="100" required placeholder="Enter your district" /></Field>
            <Field label="State"><input name="state" maxLength="100" required placeholder="Enter your state" /></Field>
          </div>
        </section>

        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>02</span><div><h2>Trading Experience</h2><p>Let us know your previous experience.</p></div></div>
          <div className="vta-r-questions">
            <YesNo name="isFresher" label="Are you a Fresher?" />
            <YesNo name="firstAcademy" label="Is this your first time joining a Trading Academy?" />
            <YesNo name="previousTradingExperience" label="Do you have any previous trading experience?" />
          </div>
        </section>

        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>03</span><div><h2>Disclaimer & Consent</h2><p>Please read the important disclaimer.</p></div></div>
          <div className="vta-r-notice"><strong>Important Disclaimer</strong><p>Trading Education Only. This course is provided for educational purposes only and does not guarantee any profit or financial returns. Trading in financial markets involves risk, and both profit and loss are possible. Students are responsible for their own trading decisions.</p></div>
          <label className="vta-r-check"><input type="checkbox" name="disclaimerAgreed" required /><span>Yes, I Agree <em>*</em></span></label>
        </section>

        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>04</span><div><h2>Course Selection</h2><p>Selected course and its learning modules.</p></div></div>
          <div className="vta-r-course">
            <div className="vta-r-course-name">✓ {COURSE}</div>
            <p>Crypto + Forex Trading Education</p>
            <h3>Course Includes</h3>
            <ul>{MODULES.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div className="vta-r-notice vta-r-education"><strong>Educational Purpose Confirmation</strong><p>I understand that this course is designed for trading education and learning purposes only. No guaranteed profit or income is promised.</p></div>
          <label className="vta-r-check"><input type="checkbox" name="educationalPurposeAgreed" required /><span>Yes, I Agree <em>*</em></span></label>
        </section>

        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>05</span><div><h2>Payment Details</h2><p>Select your payment method and payment status.</p></div></div>
          <fieldset className="vta-r-options">
            <legend>Payment Method <em>*</em></legend>
            <label><input type="radio" name="paymentMethod" value="UPI Payment" required /> UPI Payment</label>
            <label><input type="radio" name="paymentMethod" value="QR Code Payment" required /> QR Code Payment</label>
          </fieldset>
          <div className="vta-r-qr"><span aria-hidden="true">▦</span><strong>Payment QR Code</strong><p>QR CODE WILL BE ADDED HERE</p></div>
          <fieldset className="vta-r-options">
            <legend>Payment Confirmation <em>*</em></legend>
            <label><input type="radio" name="paymentStatus" value="I have completed the payment." required /> I have completed the payment.</label>
            <label><input type="radio" name="paymentStatus" value="I will complete the payment shortly." required /> I will complete the payment shortly.</label>
          </fieldset>
          <p className="vta-r-payment-note">Payment status is recorded as declared by the student and is not automatic payment verification.</p>
        </section>

        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>06</span><div><h2>Final Submission</h2><p>Please check all information before submitting your registration.</p></div></div>
          <label className="vta-r-check"><input type="checkbox" name="privacyConsent" required /><span>I agree that Vishal Trading Academy may use the information provided above to process this registration and contact me about this course. <em>*</em></span></label>
          {error && <p className="vta-r-error" role="alert">{error}</p>}
          <button className="vta-r-submit" type="submit" disabled={busy}>{busy ? 'Submitting Registration…' : 'Submit Registration'} <span>→</span></button>
          <footer className="vta-r-footer"><strong>VISHAL TRADING ACADEMY</strong><b>Learn • Trade • Grow</b><a href="https://wa.me/919828259167" target="_blank" rel="noreferrer">WhatsApp Support: 9828259167</a><small>Thank you for choosing Vishal Trading Academy! Classes will start shortly. Our team will contact you after registration.</small></footer>
        </section>
      </form>
    </main>
  );
}
