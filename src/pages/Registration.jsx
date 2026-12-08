import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './Registration.css';
import { INDIA_DISTRICTS, INDIAN_STATES } from '../data/indiaLocations.js';

const API_URL = '/api/academy/registrations';
const STATUS_API_URL = API_URL;
const COURSE = '35 Days Trading Course – Basic to Advanced';
const COURSE_FEE = 6499;
const MINIMUM_PAYMENT = 1000;
const DETAILS_ONLY_TEST_MODE = import.meta.env.VITE_ACADEMY_DETAILS_ONLY_TEST_MODE === 'true';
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

async function compressProfilePhoto(file) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!file || !allowedTypes.includes(file.type)) throw new Error('Please upload a JPG, PNG or WEBP profile photo.');
  if (file.size > 12 * 1024 * 1024) throw new Error('Profile photo must be smaller than 12 MB.');
  const imageUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = imageUrl;
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('The selected profile photo could not be opened.'));
    });
    const scale = Math.min(1, 900 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Profile photo could not be processed in this browser.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.78));
    if (!blob || blob.size > 300 * 1024) throw new Error('Profile photo is too large. Please choose a smaller image.');
    return readAsDataUrl(blob);
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function ThankYou({ detailsOnlyTest }) {
  return (
    <main className="vta-r-shell">
      <section className="vta-r-success">
        <span className="vta-r-check-icon" aria-hidden="true">✓</span>
        <p className="vta-r-kicker">VISHAL TRADING ACADEMY</p>
        <h1>Thank You for Your Registration!</h1>
        <p>{detailsOnlyTest ? 'Your registration has been accepted by the Academy Owner. Your account is now verified. Thank you!' : 'Your payment has been verified by the Academy Owner. Your registration is confirmed.'}</p>
        <a href="https://wa.me/919828259167" target="_blank" rel="noreferrer">WhatsApp Support: 9828259167</a>
        <small>Learn • Trade • Grow</small>
      </section>
    </main>
  );
}

function PendingPayment({ remainingSeconds, detailsOnlyTest }) {
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const seconds = String(remainingSeconds % 60).padStart(2, '0');
  return (
    <main className="vta-r-shell">
      <section className="vta-r-success vta-r-pending">
        <span className="vta-r-pending-icon" aria-hidden="true">…</span>
        <p className="vta-r-kicker">VISHAL TRADING ACADEMY</p>
        <h1>{detailsOnlyTest ? 'Registration Under Review' : 'Payment Under Review'}</h1>
        <p>{detailsOnlyTest ? 'Your registration details have been sent to the Academy Owner for review. You will see the decision here.' : 'Your registration and payment proof have been sent to the Owner for manual verification.'}</p>
        <div className="vta-r-review-status">
          <strong>{detailsOnlyTest ? 'Waiting for Owner decision' : remainingSeconds > 0 ? '15-minute review window' : 'Owner review is still pending'}</strong>
          <span>{detailsOnlyTest ? 'The Owner can accept or reject this registration from the Owner dashboard.' : remainingSeconds > 0 ? 'Please keep this page open. The Owner will verify the payment against the bank / UPI account.' : 'The 15-minute window has ended. This does not confirm payment; please wait for the Owner decision.'}</span>
          {!detailsOnlyTest && remainingSeconds > 0 && <b className="vta-r-countdown">{minutes}:{seconds}</b>}
        </div>
        <p className="vta-r-pending-note">{detailsOnlyTest ? 'Your submitted information is saved. Please wait for the review result.' : 'Do not submit another payment unless the Owner rejects this request.'}</p>
        <a href="https://wa.me/919828259167" target="_blank" rel="noreferrer">WhatsApp Support: 9828259167</a>
        <small>Learn • Trade • Grow</small>
      </section>
    </main>
  );
}

function RejectedPayment({ rejectedCount, retryLockedSeconds, onRetry, detailsOnlyTest }) {
  const hours = String(Math.floor(retryLockedSeconds / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((retryLockedSeconds % 3600) / 60)).padStart(2, '0');
  const seconds = String(retryLockedSeconds % 60).padStart(2, '0');
  return (
    <main className="vta-r-shell">
      <section className="vta-r-success vta-r-rejected">
        <span className="vta-r-reject-icon" aria-hidden="true">×</span>
        <p className="vta-r-kicker">VISHAL TRADING ACADEMY</p>
        <h1>{detailsOnlyTest ? 'Registration Not Accepted' : 'Payment Not Verified'}</h1>
        <p>{detailsOnlyTest ? 'The Academy Owner reviewed your details and did not accept this registration.' : 'The Owner could not confirm this payment. Your registration is not approved.'}</p>
        <div className="vta-r-review-status vta-r-rejected-status">
          <strong>{detailsOnlyTest ? 'Registration request rejected' : 'Payment proof rejected'}</strong>
          <span>{detailsOnlyTest ? 'Please check the information you submitted or contact Academy support for clarification.' : 'Check your UPI / bank transaction and upload a correct payment receipt before trying again.'}</span>
          {!detailsOnlyTest && <span>Rejected submissions: {rejectedCount} / 10</span>}
          {!detailsOnlyTest && retryLockedSeconds > 0 && <b className="vta-r-lock-countdown">Try again in {hours}:{minutes}:{seconds}</b>}
        </div>
        {detailsOnlyTest
          ? <button className="vta-r-submit" type="button" onClick={onRetry}>Edit Registration and Try Again <span>→</span></button>
          : retryLockedSeconds > 0
            ? <p className="vta-r-pending-note">10 rejected payment proofs have been recorded. Please try again after the 24-hour security lock expires.</p>
            : <button className="vta-r-submit" type="button" onClick={onRetry}>Cancel and Try Payment Again <span>→</span></button>}
        <a href="https://wa.me/919828259167" target="_blank" rel="noreferrer">WhatsApp Support: 9828259167</a>
        <small>Learn • Trade • Grow</small>
      </section>
    </main>
  );
}

function createStatusToken() {
  let token = sessionStorage.getItem('vta_registration_status_token');
  if (!token) {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    token = Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem('vta_registration_status_token', token);
  }
  return token;
}

function readSavedSubmission() {
  const registrationId = sessionStorage.getItem('vta_registration_id');
  const statusToken = sessionStorage.getItem('vta_registration_status_token');
  const submittedAt = Number(sessionStorage.getItem('vta_registration_submitted_at') || 0);
  return registrationId && statusToken ? { registrationId, statusToken, submittedAt } : null;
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
  const [submission, setSubmission] = useState(readSavedSubmission);
  const [reviewStatus, setReviewStatus] = useState(() => sessionStorage.getItem('vta_registration_status') || 'pending_review');
  const [retryLockedSeconds, setRetryLockedSeconds] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [clock, setClock] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [proofProcessing, setProofProcessing] = useState(false);
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentProof, setPaymentProof] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [registrationMode, setRegistrationMode] = useState(() => sessionStorage.getItem('vta_registration_mode') || 'payment');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [profilePhotoName, setProfilePhotoName] = useState('');
  const formRef = useRef(null);

  const remainingBalance = Math.max(0, COURSE_FEE - (Number(paymentAmount) || 0));
  const reviewDeadline = submission?.submittedAt ? submission.submittedAt + 15 * 60 * 1000 : 0;
  const reviewSeconds = Math.max(0, Math.ceil((reviewDeadline - clock) / 1000));

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!submission) return undefined;
    let active = true;
    const checkStatus = async () => {
      try {
        const url = STATUS_API_URL + '?id=' + encodeURIComponent(submission.registrationId) + '&token=' + encodeURIComponent(submission.statusToken);
        const response = await fetch(url, { method: 'GET', credentials: 'omit', cache: 'no-store' });
        const result = await response.json().catch(() => ({}));
        if (!active || !response.ok || !result.success) return;
        const status = result.paymentVerification || 'pending_review';
        const mode = result.registrationMode || registrationMode;
        setReviewStatus(status);
        setRegistrationMode(mode);
        sessionStorage.setItem('vta_registration_status', status);
        sessionStorage.setItem('vta_registration_mode', mode);
        setRetryLockedSeconds(Number(result.retryLockedSeconds || 0));
        setRejectedCount(Number(result.paymentRejectedCount || 0));
      } catch {
        // Keep showing the last known status when the network is temporarily unavailable.
      }
    };
    checkStatus();
    const poll = window.setInterval(checkStatus, 5000);
    return () => { active = false; window.clearInterval(poll); };
  }, [submission, registrationMode]);

  useEffect(() => {
    if (submission || !formRef.current) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem('vta_registration_form_draft') || '{}');
      const savedState = Object.prototype.hasOwnProperty.call(INDIA_DISTRICTS, saved.state) ? saved.state : '';
      const savedDistrict = savedState && INDIA_DISTRICTS[savedState].includes(saved.district) ? saved.district : '';
      setSelectedState(savedState);
      setSelectedDistrict(savedDistrict);
      for (const [name, value] of Object.entries(saved)) {
        if (name === 'state' || name === 'district') continue;
        const controls = Array.from(formRef.current.elements).filter((element) => element.name === name);
        if (!controls.length) continue;
        if (controls[0].type === 'radio') controls.forEach((element) => { element.checked = element.value === value; });
        else if (controls[0].type === 'checkbox') controls[0].checked = value === 'on';
        else controls[0].value = value;
      }
      setPaymentAmount(saved.paymentAmount || '');
      setPaymentMethod('');
    } catch {
      sessionStorage.removeItem('vta_registration_form_draft');
    }
  }, [submission]);

  const saveDraft = () => {
    if (!formRef.current) return;
    const formData = new FormData(formRef.current);
    const draft = {};
    formData.forEach((value, key) => {
      if (typeof value === 'string' && key !== 'paymentMethod') draft[key] = value;
    });
    sessionStorage.setItem('vta_registration_form_draft', JSON.stringify(draft));
  };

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

  const handleProfilePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    setProfilePhoto('');
    setProfilePhotoName('');
    setError('');
    if (!file) return;
    setPhotoProcessing(true);
    try {
      const compressed = await compressProfilePhoto(file);
      setProfilePhoto(compressed);
      setProfilePhotoName(file.name);
    } catch (err) {
      setError(err.message || 'Unable to process the profile photo.');
      event.target.value = '';
    } finally {
      setPhotoProcessing(false);
    }
  };

  const removeProof = () => {
    setPaymentProof('');
    setProofFileName('');
    const input = document.getElementById('vta-payment-proof');
    if (input) input.value = '';
  };

  const retryRegistration = () => {
    sessionStorage.removeItem('vta_registration_id');
    sessionStorage.removeItem('vta_registration_status_token');
    sessionStorage.removeItem('vta_registration_submitted_at');
    sessionStorage.removeItem('vta_registration_status');
    sessionStorage.removeItem('vta_registration_mode');
    sessionStorage.removeItem('vta_registration_request_id');
    try {
      const draft = JSON.parse(sessionStorage.getItem('vta_registration_form_draft') || '{}');
      delete draft.paymentMethod;
      sessionStorage.setItem('vta_registration_form_draft', JSON.stringify(draft));
    } catch { sessionStorage.removeItem('vta_registration_form_draft'); }
    setPaymentMethod('');
    setSubmission(null);
    setReviewStatus('pending_review');
    setRetryLockedSeconds(0);
    setRejectedCount(0);
    setPaymentProof('');
    setProofFileName('');
    setProfilePhoto('');
    setProfilePhotoName('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get('paymentAmount'));
    if (!DETAILS_ONLY_TEST_MODE) {
      if (!Number.isSafeInteger(amount) || amount < MINIMUM_PAYMENT) {
        setError('Minimum payment is ₹1,000. Please enter ₹1,000 or more.');
        return;
      }
      if (paymentMethod !== 'QR Code Payment') {
        setError('Please select QR Code Payment.');
        return;
      }
      if (!paymentProof) {
        setError('Please upload your payment screenshot before submitting.');
        return;
      }
    }
    if (!profilePhoto) {
      setError('Please upload your clear face / half-portrait profile photo.');
      return;
    }

    const payload = {
      requestId: createRequestId(),
      statusToken: createStatusToken(),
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
      ...(DETAILS_ONLY_TEST_MODE
        ? { registrationMode: 'details_only_test', paymentMethod: '', paymentAmount: 0, paymentProof: '' }
        : { paymentMethod, paymentAmount: amount, paymentProof }),
      profilePhoto,
      privacyConsent: form.get('privacyConsent') === 'on',
    };

    saveDraft();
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
      if (!response.ok || !result.success) {
        if (response.status === 423 && result.retryAfterSeconds) {
          const retry = Number(result.retryAfterSeconds);
          const hours = String(Math.floor(retry / 3600)).padStart(2, '0');
          const minutes = String(Math.floor((retry % 3600) / 60)).padStart(2, '0');
          throw new Error('Too many rejected payment proofs. Please try again in ' + hours + ':' + minutes + ' hours.');
        }
        throw new Error(result.error || 'Registration could not be submitted. Please try again.');
      }
      const submittedAt = result.createdAt ? new Date(result.createdAt).getTime() : Date.now();
      const nextSubmission = {
        registrationId: result.registrationId,
        statusToken: payload.statusToken,
        submittedAt,
      };
      sessionStorage.setItem('vta_registration_id', result.registrationId);
      sessionStorage.setItem('vta_registration_submitted_at', String(submittedAt));
      sessionStorage.setItem('vta_registration_status', result.paymentVerification || 'pending_review');
      sessionStorage.setItem('vta_registration_status_token', payload.statusToken);
      sessionStorage.removeItem('vta_registration_request_id');
      setSubmission(nextSubmission);
      setReviewStatus(result.paymentVerification || 'pending_review');
      const mode = result.registrationMode || (DETAILS_ONLY_TEST_MODE ? 'details_only_test' : 'payment');
      setRegistrationMode(mode);
      sessionStorage.setItem('vta_registration_mode', mode);
      setClock(Date.now());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Unable to submit your registration. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (submission && reviewStatus === 'verified') return <ThankYou detailsOnlyTest={registrationMode === 'details_only_test'} />;
  if (submission && reviewStatus === 'rejected') {
    return <RejectedPayment rejectedCount={rejectedCount} retryLockedSeconds={retryLockedSeconds} onRetry={retryRegistration} detailsOnlyTest={registrationMode === 'details_only_test'} />;
  }
  if (submission) return <PendingPayment remainingSeconds={reviewSeconds} detailsOnlyTest={registrationMode === 'details_only_test'} />;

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

      <form ref={formRef} className="vta-r-form" onSubmit={submit} onChange={saveDraft}>
        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>01</span><div><h2>Personal Details</h2><p>Enter your contact and personal information.</p></div></div>
          <div className="vta-r-grid">
            <Field label="Full Name"><input name="fullName" autoComplete="name" maxLength="100" required placeholder="Enter your full name" /></Field>
            <div className="vta-r-profile-upload">
              <div><strong>Profile Photo <em>*</em></strong><p>Select a clear face photo or half-portrait so the Owner can identify your registration.</p></div>
              <label className="vta-r-upload-button" htmlFor="vta-profile-photo">{photoProcessing ? 'Processing photo…' : profilePhoto ? 'Change profile photo' : 'Select profile photo'}</label>
              <input id="vta-profile-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleProfilePhotoChange} />
              {profilePhoto && <div className="vta-r-profile-preview"><img src={profilePhoto} alt="Profile photo preview" /><span>{profilePhotoName}</span></div>}
            </div>
            <Field label="Father’s Name"><input name="fatherName" maxLength="100" required placeholder="Enter father’s name" /></Field>
            <Field label="Mobile / WhatsApp Number"><input name="mobile" type="tel" inputMode="tel" autoComplete="tel" maxLength="18" pattern="[+0-9() -]{10,18}" required placeholder="Enter mobile / WhatsApp number" /></Field>
            <Field label="Email Address"><input name="email" type="email" autoComplete="email" maxLength="160" required placeholder="Enter email address" /></Field>
            <Field label="Gender"><select name="gender" defaultValue="" required><option value="" disabled>Select gender</option><option>Male</option><option>Female</option><option>Other</option></select></Field>
            <Field label="State">
              <select
                name="state"
                value={selectedState}
                onChange={(event) => {
                  setSelectedState(event.target.value);
                  setSelectedDistrict('');
                }}
                required
              >
                <option value="">Select your state</option>
                {INDIAN_STATES.map((state) => <option key={state} value={state}>{state}</option>)}
              </select>
            </Field>
            <Field label="District">
              <select
                name="district"
                value={selectedDistrict}
                onChange={(event) => setSelectedDistrict(event.target.value)}
                disabled={!selectedState}
                required
              >
                <option value="">{selectedState ? 'Select your district' : 'First select your state'}</option>
                {(INDIA_DISTRICTS[selectedState] || []).map((district) => <option key={district} value={district}>{district}</option>)}
              </select>
            </Field>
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

        {!DETAILS_ONLY_TEST_MODE && (
        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>05</span><div><h2>Payment Details</h2><p>Pay ₹1,000 or more. You can pay the remaining course fee later.</p></div></div>
          <div className="vta-r-fee-summary">
            <div><span>Total course fee</span><strong>₹6,499</strong></div>
            <div><span>Minimum payment</span><strong>₹1,000</strong></div>
            <div className="vta-r-balance"><span>Remaining balance</span><strong>{paymentAmount ? '₹' + remainingBalance.toLocaleString('en-IN') : 'Enter payment amount'}</strong></div>
          </div>
          <Field label="Payment Amount (₹)">
            <input name="paymentAmount" type="number" inputMode="numeric" min={MINIMUM_PAYMENT} step="1" value={paymentAmount} onChange={(event) => setPaymentAmount(event.target.value)} required placeholder="Minimum ₹1,000" />
          </Field>
          {paymentAmount && Number(paymentAmount) < MINIMUM_PAYMENT && <p className="vta-r-inline-error">Minimum payment is ₹1,000. Amount below ₹1,000 is not accepted.</p>}
          {paymentAmount && Number(paymentAmount) > COURSE_FEE && <p className="vta-r-payment-note">The entered amount is above the course fee. Please confirm the amount before paying.</p>}

          <fieldset className="vta-r-options vta-r-payment-method">
            <legend>Payment Method <em>*</em></legend>
            <label><input type="radio" name="paymentMethod" value="QR Code Payment" checked={paymentMethod === 'QR Code Payment'} onChange={(event) => setPaymentMethod(event.target.value)} required /> QR Code Payment</label>
          </fieldset>
          {paymentMethod === 'QR Code Payment' && <div className="vta-r-qr">
            <strong>Scan to Pay</strong>
            <div className="vta-r-qr-image-frame">
              <img className="vta-r-qr-image" src="/academy-payment-qr.png" alt="Vishal Trading Academy UPI payment QR code" />
            </div>
            <p>Scan this QR code using any UPI app to make your payment.</p>
          </div>}

          <div className="vta-r-upload">
            <div><strong>Upload Payment Screenshot</strong><p>After paying, upload the UPI / bank payment receipt. JPG, PNG or WEBP only.</p></div>
            <label className="vta-r-upload-button" htmlFor="vta-payment-proof">{proofProcessing ? 'Processing screenshot…' : paymentProof ? 'Replace screenshot' : 'Choose screenshot'}</label>
            <input id="vta-payment-proof" type="file" accept="image/jpeg,image/png,image/webp" required onChange={handleProofChange} />
            {paymentProof && <div className="vta-r-proof-preview"><img src={paymentProof} alt="Payment screenshot preview" /><div><strong>{proofFileName}</strong><span>Screenshot ready to submit</span><button type="button" onClick={removeProof}>Remove screenshot</button></div></div>}
          </div>
          <p className="vta-r-payment-note">Your screenshot will be sent to the Owner for manual verification. Payment is not confirmed until the Owner approves it.</p>
        </section>
        )}

        <section className="vta-r-section">
          <div className="vta-r-section-heading"><span>{DETAILS_ONLY_TEST_MODE ? '05' : '06'}</span><div><h2>Final Submission</h2><p>Please check all information before submitting your registration.</p></div></div>
          <label className="vta-r-check"><input type="checkbox" name="privacyConsent" required /><span>I agree that Vishal Trading Academy may use the information provided above to process this registration and contact me about this course. <em>*</em></span></label>
          {error && <p className="vta-r-error" role="alert">{error}</p>}
          <button className="vta-r-submit" type="submit" disabled={busy || photoProcessing || !profilePhoto || (!DETAILS_ONLY_TEST_MODE && (proofProcessing || (paymentAmount !== '' && Number(paymentAmount) < MINIMUM_PAYMENT) || !paymentProof))}>
            {busy ? 'Submitting Registration…' : (!DETAILS_ONLY_TEST_MODE && proofProcessing) || photoProcessing ? 'Processing Image…' : 'Submit Registration'} <span>→</span>
          </button>
          <footer className="vta-r-footer"><strong>VISHAL TRADING ACADEMY</strong><b>Learn • Trade • Grow</b><a href="https://wa.me/919828259167" target="_blank" rel="noreferrer">WhatsApp Support: 9828259167</a><small>{DETAILS_ONLY_TEST_MODE ? 'During this temporary test, payment is not collected. The Owner will review your registration details.' : 'After submission, payment will remain pending until the Owner verifies the bank / UPI transaction.'}</small></footer>
        </section>
      </form>
    </main>
  );
}
