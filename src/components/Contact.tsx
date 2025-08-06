import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, User } from 'lucide-react';
import { customerService } from '../lib/supabase';

const Contact = () => {
  // Replace state with refs for form data
  const formDataRef = React.useRef({
    name: '',
    phone: '',
    email: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [phoneError, setPhoneError] = useState('');

  // Input refs for direct DOM access
  const nameInputRef = React.useRef(null);
  const phoneInputRef = React.useRef(null);
  const emailInputRef = React.useRef(null);

  const validatePhoneNumber = (phone) => {
    // Remove any non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (cleanPhone.length === 0) return '';
    
    const firstDigit = cleanPhone.charAt(0);
    if (['0', '1', '2', '3', '4', '5'].includes(firstDigit)) {
      return 'Phone number cannot start with 0, 1, 2, 3, 4, or 5';
    }
    
    return '';
  };

  const validatePhoneOnSubmit = (phone) => {
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (cleanPhone.length === 0) return 'Phone number is required';
    
    const firstDigit = cleanPhone.charAt(0);
    if (['0', '1', '2', '3', '4', '5'].includes(firstDigit)) {
      return 'Phone number cannot start with 0, 1, 2, 3, 4, or 5';
    }
    
    if (cleanPhone.length < 10) {
      return 'Please enter complete 10-digit phone number';
    }
    
    return '';
  };

  const handleSubmit = React.useCallback(async (e) => {
    e.preventDefault();
    
    // Get current values from refs
    const currentName = formDataRef.current.name;
    const currentPhone = formDataRef.current.phone;
    
    if (!currentName.trim() || !currentPhone.trim()) {
      setSubmitMessage('Please fill in all required fields.');
      return;
    }

    const phoneValidationError = validatePhoneOnSubmit(currentPhone);
    if (phoneValidationError) {
      setPhoneError(phoneValidationError);
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage('');
    setPhoneError('');

    try {
      // Check if customer already exists
      const existingCustomer = await customerService.getCustomerByPhone(currentPhone);
      
      if (existingCustomer) {
        // Update existing customer
        await customerService.updateCustomer(existingCustomer.id, {
          name: currentName,
          source: 'contact_form',
          interest_type: 'site_visit',
          notes: 'Requested site visit from contact form'
        });
        setSubmitMessage('Thank you! We have updated your information and will contact you soon.');
      } else {
        // Create new customer
        await customerService.createCustomer({
          name: currentName,
          phone: currentPhone,
          source: 'contact_form',
          interest_type: 'site_visit',
          notes: 'Requested site visit from contact form'
        });
        setSubmitMessage('Thank you for your request! Redirecting...');
      }

      // Reset form refs
      formDataRef.current = { name: '', phone: '', email: '' };
      if (nameInputRef.current) nameInputRef.current.value = '';
      if (phoneInputRef.current) phoneInputRef.current.value = '';
      if (emailInputRef.current) emailInputRef.current.value = '';

      // Mark that a form has been submitted - prevents automated popups
      localStorage.setItem('hasSubmittedForm', 'true');

      // Redirect to thank you page after showing message
      // Instant redirect - no delay
      setTimeout(() => {
        window.location.href = '/thank-you';
      }, 10);
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitMessage('Sorry, there was an error submitting your request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const handleChange = React.useCallback((e) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      let cleanValue = value.replace(/\D/g, '');
      
      // Handle autofill with 11 digits starting with 0
      if (cleanValue.length === 11 && cleanValue.startsWith('0')) {
        cleanValue = cleanValue.substring(1);
      }
      
      // Limit to 10 digits
      cleanValue = cleanValue.slice(0, 10);
      
      // Show error when user tries to enter 11th digit
      if (value.replace(/\D/g, '').length > 10) {
        setPhoneError('Phone number must be exactly 10 digits');
      } else {
        // Clear error and validate for invalid starting digits only
        const error = validatePhoneNumber(cleanValue);
        setPhoneError(error);
      }
      
      // Update ref instead of state
      formDataRef.current = {
        ...formDataRef.current,
        [name]: cleanValue
      };
      
      // Update input value directly
      e.target.value = cleanValue;
    } else {
      // Update ref instead of state
      formDataRef.current = {
        ...formDataRef.current,
        [name]: value
      };
    }
  }, []);

  return (
    <section id="contact" className="py-12 lg:py-20 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 pb-20">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl lg:max-w-6xl mx-auto">
          {/* Single Card Layout */}
          <div className="max-w-2xl lg:max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              {/* Project Image at Top */}
              <div className="relative">
                <img
                  src="/img/1.jpg"
                  alt="L&T West Square Project View"
                  className="w-full h-48 md:h-64 lg:h-80 object-cover"
                />
              </div>
              
              {/* Form Content */}
              <div className="p-4 md:p-6 lg:p-10">
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mb-6 md:mb-8 lg:mb-10">Schedule a Site Visit</h2>
              
                <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-6">
                  <div className="relative mobile-input-container">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                      <User className="w-5 h-5 lg:w-6 lg:h-6 text-blue-600" />
                    </div>
                    <input
                      ref={nameInputRef}
                      type="text"
                      name="name"
                      onChange={handleChange}
                      required
                      autoComplete="name"
                      inputMode="text"
                      autoCapitalize="words"
                      autoCorrect="off"
                      spellCheck="false"
                      key="contact-name"
                      placeholder="Enter Your Name here..."
                      className="w-full pl-12 lg:pl-14 pr-4 py-3 lg:py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base lg:text-lg"
                      style={{ fontSize: '16px', WebkitAppearance: 'none', WebkitTapHighlightColor: 'transparent' }}
                    />
                  </div>

                  <div className="relative mobile-input-container">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                      <Phone className="w-5 h-5 lg:w-6 lg:h-6 text-blue-600" />
                    </div>
                    <input
                      ref={phoneInputRef}
                      type="tel"
                      name="phone"
                      onChange={handleChange}
                      required
                      autoComplete="tel"
                      inputMode="tel"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck="false"
                      key="contact-phone"
                      placeholder="Enter Your Phone Number here..."
                      className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent text-base ${
                        phoneError 
                          ? 'border-red-300 focus:ring-red-500' 
                          : 'border-gray-300 focus:ring-blue-500'
                      } lg:pl-14 lg:py-4 lg:text-lg`}
                      style={{ fontSize: '16px', WebkitAppearance: 'none', WebkitTapHighlightColor: 'transparent' }}
                    />
                  </div>

                  {phoneError && (
                    <div className="text-red-600 text-sm mt-1 bg-red-50 px-3 py-2 rounded border border-red-200">
                      {phoneError}
                    </div>
                  )}

                  {/* Consent Checkbox */}
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="consent"
                      required
                      checked={true}
                      readOnly
                      className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="consent" className="text-xs md:text-sm text-gray-600 leading-relaxed">
                      I authorize company representatives to Call, SMS, Email or WhatsApp me about its products and offers. This consent overrides any registration for DNC/NDNC.
                    </label>
                  </div>

                  {submitMessage && (
                    <div className={`text-sm p-3 rounded-lg ${
                      submitMessage.includes('error') || submitMessage.includes('Sorry') 
                        ? 'bg-red-50 text-red-700 border border-red-200' 
                        : 'bg-green-50 text-green-700 border border-green-200'
                    }`}>
                      {submitMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-bold py-3 px-6 lg:py-4 lg:px-8 rounded-lg transition-colors text-base lg:text-lg"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit'}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Developer Branding Section */}
          <div className="mt-8 lg:mt-12 text-center">
            <div className="bg-white rounded-2xl p-6 lg:p-10 shadow-lg">
              <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-8 mb-4">
                <img src="/img/comman/logo.svg" alt="L&T Realty Logo" className="h-12 lg:h-16 w-auto" />
              </div>

              <p className="text-gray-600 lg:text-lg mb-4 lg:mb-6">This project is RERA registered.</p>

              {/* Project RERA Details - Removed Agent RERA Number */}
              <div className="text-sm lg:text-base text-gray-600 mb-6 lg:mb-8 leading-relaxed lg:leading-loose">
                <p>
                  Project MAHARERA : PHASE 1 - P51700020275 | JASPER AT WEST SQUARE - P51700045793 | OPAL AT L&T WEST SQUARE SEAWOODS - P51700045794 | AMBER AT L&T WEST SQUARE - P51700045795 | NORTH TOWERS - P51700026653 West Square - P51700056254
                </p>
              </div>

              {/* QR Codes */}
              <div className="grid grid-cols-3 md:grid-cols-5 gap-4 lg:gap-6 mb-6 lg:mb-8">
                {[1, 2, 3, 4, 5].map((index) => (
                  <div key={index} className="bg-gray-200 w-20 h-20 lg:w-24 lg:h-24 mx-auto rounded-lg flex items-center justify-center">
                    <img src="/img/qr.webp" alt={`QR Code ${index}`} className="w-16 h-16 lg:w-20 lg:h-20" />
                  </div>
                ))}
              </div>

              {/* Disclaimer */}
              <div className="text-xs lg:text-sm text-gray-500 leading-relaxed lg:leading-loose mb-4 lg:mb-6">
                <p>
                  The content presented on this website is solely for informational purposes and does not constitute a service offer. Prices mentioned here are subject to change without prior notification, and the availability of the listed properties is not assured. Images showcased are illustrative and may not precisely represent the actual properties. Kindly be advised that this website operates as an authorized marketing partner (Homeka Club Pvt Ltd). For necessary processing, we may share data with Real Estate Regulatory Authority (RERA) registered brokers/companies. Additionally, updates and information may be sent to the registered mobile number or email ID. All rights reserved. This website's content, design, and data are protected by copyright and other intellectual property rights. Unauthorized use or reproduction of the content may be subject to legal repercussions. For precise and current information on services, pricing, availability, or any other details, we recommend you contact us directly via the provided contact information on this website. We appreciate your visit.
                </p>
              </div>

              {/* Privacy Links */}
              <div className="text-center">
                <a href="/privacy-policy" className="text-blue-600 hover:text-blue-700 underline text-sm lg:text-base mr-4">
                  Privacy Policy
                </a>
                <span className="text-gray-400">|</span>
                <a href="/terms-conditions" className="text-blue-600 hover:text-blue-700 underline text-sm lg:text-base ml-4">
                  Terms & Conditions
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;