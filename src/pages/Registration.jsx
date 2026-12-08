import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Registration.css';

const API_URL = 'https://crypto-trading-alpha.vercel.app/api/academy/registrations';
const COURSE = '35 Days Trading Course – Basic to Advanced';
const COURSE_FEE = 6499;
const MINIMUM_PAYMENT = 1000;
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

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Screenshot could not be processed. Please choose another image.'));
    reader.readAsDataURL(blob);
  });
}

async function compressPaymentScreenshot(file) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!file || !allowedTypes.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG or WEBP payment screenshot.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Screenshot must be smaller than 12 MB.');
  }

  const imageUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = imageUrl;
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('The selected image could not be opened.'));
    });

    let scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
    let quality = 0.84;

    for (let attempt = 0; attempt < 4; attempt += 1) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Screenshot could not be processed in this browser.');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (!blob) throw new Error('Screenshot could not be compressed. Please try another image.');
      if (blob.size <= 480 * 1024) {
        const dataUrl = await readAsDataUrl(blob);
        if (dataUrl.length <= 700000) return dataUrl;
      }

      scale *= 0.88;
      quality = Math.max(0.62, quality - 0.06);
    }

    throw new Error('Screenshot is still too large. Please upload a clearer, smaller screenshot.');
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function ThankYou() {
  return (
    <main className="vta-r-shell">
      <section className="vta-r-success">
        <span className="vta-r-check-icon" aria-hidden="true">✓</span>
        <p className="vta-r-kicker">VISHAL TRADING ACADEMY</p>
        <h1>Thank You for Your Registration!</h1>
        <p>Your registration and payment screenshot have been received successfully.</p>
        <div className="vta-r-review-status">
          <strong>Payment verification is pending</strong>
          <span>Our team will check the payment in the UPI / bank account and contact you after review.</span>
        </div>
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
  const [proofProcessing, setProofProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentProof, setPaymentProof] = useState('');
  const [proofFileName, setProofFileName] = useState('');

  const remainingBalance = Math.max(0, COURSE_FEE - (Number(paymentAmount) || 0));

  const handleProofChange = async (event) => {
    const file = event.target.files?.[0];
    setPaymentProof('');
    setProofFileName('');
    setError('');
    if (!file) return;

    setProofProcessing(true);
    try {
      const compressed = await compressPaymentScreenshot(file);
      setPaymentProof(compressed);
      setProofFileName(file.name);
    } catch (err) {
      setError(err.message || 'Unable to process the screenshot.');
      event.target.value = '';
    } finally {
      setProofProcessing(false);
    }
  };

  const removeProof = () => {
    setPaymentProof('');
    setProofFileName('');
    const input = document.getElementById('vta-payment-proof');
    if (input) input.value = '';
  };

  const submit = async (event) => {
    event.preventDefault();
    if (sessionStorage.getItem('vta_registration_complete') === 'true') {
      setSubmitted(true);
      return;
    }

    const form = new FormData(event.currentTarget);
    const amount = Number(form.get('paymentAmount'));
    if (!Number.isSafeInteger(amount) || amount < MINIMUM_PAYMENT) {
      setError('Minimum payment is ₹1,000. Please enter ₹1,000 or more.');
      return;
    }
    if (!paymentProof) {
      setError('Please upload your payment screenshot before submitting.');
      return;
    }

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
      paymentAmount: amount,
      paymentProof,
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
          <div className="vta-r-section-heading"><span>05</span><div><h2>Payment Details</h2><p>Pay ₹1,000 or more. You can pay the remaining course fee later.</p></div></div>
          <div className="vta-r-fee-summary">
            <div><span>Total course fee</span><strong>₹6,499</strong></div>
            <div><span>Minimum payment</span><strong>₹1,000</strong></div>
            <div className="vta-r-balance"><span>Remaining balance</span><strong>{paymentAmount ? '₹' + remainingBalance.toLocaleString('en-IN') : 'Enter payment amount'}</strong></div>
          </div>
          <Field label="Payment Amount (₹)">
            <input
              name="paymentAmount"
              type="number"
              inputMode="numeric"
              min={MINIMUM_PAYMENT}
              step="1"
              value={paymentAmount}
              onChange={(event) => setPaymentAmount(event.target.value)}
              required
              placeholder="Minimum ₹1,000"
            />
          </Field>
          {paymentAmount && Number(paymentAmount) < MINIMUM_PAYMENT && (
            <p className="vta-r-inline-error">Minimum payment is ₹1,000. Amount below ₹1,000 is not accepted.</p>
          )}
          {paymentAmount && Number(paymentAmount) > COURSE_FEE && (
            <p className="vta-r-payment-note">The entered amount is above the course fee. Please confirm the amount before paying.</p>
          )}

          <fieldset className="vta-r-options vta-r-payment-method">
            <legend>Payment Method <em>*</em></legend>
            <label><input type="radio" name="paymentMethod" value="UPI Payment" required /> UPI Payment</label>
            <label><input type="radio" name="paymentMethod" value="QR Code Payment" required /> QR Code Payment</label>
          </fieldset>
          <div className="vta-r-qr">
            <strong>Scan to Pay</strong>
            <img className="vta-r-qr-image" src="/academy-payment-qr.png" alt="Vishal Trading Academy UPI payment QR code" />
            <p>Scan this QR code using any UPI app to make your payment.</p>
          </div>

          <div className="vta-r-upload">
            <div><strong>Upload Payment Screenshot</strong><p>After paying, upload the UPI / bank payment receipt. JPG, PNG or WEBP only.</p></div>
            <label className="vta-r-upload-button" htmlFor="vta-payment-proof">
              {proofProcessing ? 'Processing screenshot…' : paymentProof ? 'Replace screenshot' : 'Choose screenshot'}
            </label>
            <input id="vta-payment-proof" type="file" accept="image/jpeg,image/png,image/webp" required onChange={handleProofChange} />
            {paymentProof && (
              <div className="vta-r-proof-preview">
                <img src={paymentProof} alt="Payment screenshot preview" />
                <div><strong>{proofFileName}</strong><span>Screenshot ready to submit</span><button type="button" onClick={removeProof}>Remove screenshot</button></div>
              </div>
            )}
          </div>
          <p className="vta-r-payment-note">Uploading a screenshot does not automatically confirm payment. The Academy team will verify the payment separately before marking it as paid.</p>
        </section>

        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>06</span><div><h2>Final Submission</h2><p>Please check all information before submitting your registration.</p></div></div>
          <label className="vta-r-check"><input type="checkbox" name="privacyConsent" required /><span>I agree that Vishal Trading Academy may use the information provided above to process this registration and contact me about this course. <em>*</em></span></label>
          {error && <p className="vta-r-error" role="alert">{error}</p>}
          <button className="vta-r-submit" type="submit" disabled={busy || proofProcessing || (paymentAmount !== '' && Number(paymentAmount) < MINIMUM_PAYMENT) || !paymentProof}>
            {busy ? 'Submitting Registration…' : proofProcessing ? 'Processing Screenshot…' : 'Submit Registration'} <span>→</span>
          </button>
          <footer className="vta-r-footer"><strong>VISHAL TRADING ACADEMY</strong><b>Learn • Trade • Grow</b><a href="https://wa.me/919828259167" target="_blank" rel="noreferrer">WhatsApp Support: 9828259167</a><small>Thank you for choosing Vishal Trading Academy! Our team will contact you after checking your registration and payment.</small></footer>
        </section>
      </form>
    </main>
  );
}
