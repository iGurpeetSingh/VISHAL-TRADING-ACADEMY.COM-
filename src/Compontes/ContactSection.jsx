import React, { useState } from 'react';
import './ContactSection.css';
import emailjs from '@emailjs/browser';
import { serviceId, templateId, publicKey } from '../emailjs-config';

const ContactSection = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: ''
  });
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setStatus('error');
      return false;
    }
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      setStatus('error');
      return false;
    }
    if (!formData.phone.trim() || formData.phone.length < 10) {
      setStatus('error');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setStatus('error');
      return;
    }

    // Primary: Open WhatsApp with form data
    const message = `New Registration%0A%0AName: ${formData.fullName}%0AEmail: ${formData.email}%0APhone: ${formData.phone}%0ATime: ${new Date().toLocaleString()}`;
    window.open(`https://chat.whatsapp.com/IjX1UAs07DyJzKRc29A0Zq?s=cl&p=i&iam=2?text=${message}`, '_blank');
    
    setStatus('success');
    setFormData({ fullName: '', email: '', phone: '' });
  };

  return (
    <section className="vta-contact" id="contact">
      <div className="vta-container">
        <div className="vta-section-header">
          <h2 className="vta-section-title">Contact Us</h2>
          <p className="vta-section-subtitle">Start your trading journey today</p>
        </div>

        <div className="vta-contact-wrapper">
          <div className="vta-contact-info">
            <div className="vta-contact-item">
              <div className="vta-contact-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <div>
                <h4>Mobile Number</h4>
                <p>+91 9828259167</p>
              </div>
            </div>
            <div className="vta-contact-item">
              <div className="vta-contact-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
                </svg>
              </div>
              <div>
                <h4>WhatsApp</h4>
                <p>+91 9828259167</p>
              </div>
            </div>
            <div className="vta-contact-item">
              <div className="vta-contact-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div>
                <h4>Email</h4>
                <p>vishaltradingacademy@gmail.com</p>
              </div>
            </div>
          </div>

          <form className="vta-contact-form" onSubmit={handleSubmit}>
            <div className="vta-form-group">
              <input
                type="text"
                name="fullName"
                placeholder="Full Name *"
                value={formData.fullName}
                onChange={handleChange}
                required
                className="vta-form-input"
              />
            </div>

            <div className="vta-form-group">
              <input
                type="email"
                name="email"
                placeholder="Email Address *"
                value={formData.email}
                onChange={handleChange}
                required
                className="vta-form-input"
              />
            </div>

            <div className="vta-form-group">
              <input
                type="tel"
                name="phone"
                placeholder="Phone Number *"
                value={formData.phone}
                onChange={handleChange}
                required
                className="vta-form-input"
              />
            </div>

            {status === 'success' && (
              <div className="vta-message vta-message-success">
                Thank you! Your registration has been submitted successfully.
              </div>
            )}

            {status === 'error' && (
              <div className="vta-message vta-message-error">
                Something went wrong. Please try again.
              </div>
            )}

            <button type="submit" className="vta-btn-submit">
              Join Now
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
