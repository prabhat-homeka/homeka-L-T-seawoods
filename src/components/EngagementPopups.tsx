import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Phone, Mail, Clock, Gift, Download, MapPin, Home } from 'lucide-react';
import { customerService } from '../lib/supabase';

const EngagementPopups = ({ onClose }) => {
  const [showSevenSecondPopup, setShowSevenSecondPopup] = useState(false);
  const [showThirtySecondPopup, setShowThirtySecondPopup] = useState(false);
  const [showActionPopup, setShowActionPopup] = useState(false);
  const [popupType, setPopupType] = useState('general');
  
  // Only these states should trigger re-renders
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  
  const ctaClickedRef = useRef(false);
  const scrollPositionRef = useRef(0);
  const sevenSecondTimerRef = useRef(null);
  const thirtySecondTimerRef = useRef(null);

  useEffect(() => {
    const hasSubmittedAnyForm = localStorage.getItem('hasSubmittedForm') === 'true';
    
    const closeMobileMenus = () => {
      window.dispatchEvent(new CustomEvent('closeMobileMenu'));
    };

    const handleCTAClick = () => {
      ctaClickedRef.current = true;
      if (sevenSecondTimerRef.current) {
        clearTimeout(sevenSecondTimerRef.current);
        sevenSecondTimerRef.current = null;
      }
    };

    const handleClick = (e) => {
      const target = e.target;
      if (
        target.tagName === 'BUTTON' ||
        target.closest('button') ||
        target.classList.contains('cta-button') ||
        target.closest('.cta-button') ||
        target.getAttribute('data-cta') ||
        target.closest('[data-cta]')
      ) {
        handleCTAClick();
      }
    };

    document.addEventListener('click', handleClick);

    sevenSecondTimerRef.current = setTimeout(() => {
      if (!ctaClickedRef.current) {
        closeMobileMenus();
        setShowSevenSecondPopup(true);
      }
    }, 7000);

    thirtySecondTimerRef.current = setTimeout(() => {
      if (!hasSubmittedAnyForm && !window.location.pathname.includes('/thank-you')) {
        closeMobileMenus();
        setShowThirtySecondPopup(true);
      }
    }, 30000);

    return () => {
      document.removeEventListener('click', handleClick);
      if (sevenSecondTimerRef.current) {
        clearTimeout(sevenSecondTimerRef.current);
      }
      if (thirtySecondTimerRef.current) {
        clearTimeout(thirtySecondTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleActionPopup = (event) => {
      scrollPositionRef.current = window.pageYOffset || document.documentElement.scrollTop;
      setPopupType(event.detail.type || 'general');
      setShowActionPopup(true);
      ctaClickedRef.current = true;
      if (sevenSecondTimerRef.current) {
        clearTimeout(sevenSecondTimerRef.current);
        sevenSecondTimerRef.current = null;
      }
    };

    window.addEventListener('showEngagementPopup', handleActionPopup);
    return () => {
      window.removeEventListener('showEngagementPopup', handleActionPopup);
    };
  }, []);

  const handleClose = (popupSource = '') => {
    if (popupSource === 'seven_second') {
      setShowSevenSecondPopup(false);
    } else if (popupSource === 'thirty_second') {
      setShowThirtySecondPopup(false);
    } else {
      setShowActionPopup(false);
    }
    
    setSubmitMessage('');
    setIsSubmitting(false);
    onClose?.();
  };

  const getPopupContent = (type) => {
    switch (type) {
      case 'costing':
        return {
          title: 'Get Complete Costing Details',
          subtitle: 'Detailed pricing, payment plans & exclusive offers',
          icon: <Gift className="w-8 h-8 text-yellow-500" />,
          benefits: ['Detailed Unit Pricing', 'Payment Schedule', 'Special Offers', 'Hidden Costs Breakdown']
        };
      case 'brochure':
        return {
          title: 'Download Project Brochure',
          subtitle: 'Complete project information & floor plans',
          icon: <Download className="w-8 h-8 text-blue-500" />,
          benefits: ['High-Quality Images', 'Floor Plans', 'Amenities Details', 'Location Map']
        };
      case 'master_plan':
        return {
          title: 'Get Master Plan Layout',
          subtitle: 'Complete master plan with detailed layout',
          icon: <MapPin className="w-8 h-8 text-green-500" />,
          benefits: ['Detailed Master Plan', 'Layout Information', 'Project Overview', 'Site Map']
        };
      case 'unit_layout':
        return {
          title: 'Get Unit Layout Plans',
          subtitle: 'Detailed unit plans for all configurations',
          icon: <Home className="w-8 h-8 text-purple-500" />,
          benefits: ['2 BHK Floor Plans', '3 BHK Floor Plans', 'Unit Specifications', 'Area Details']
        };
      case 'amenities':
        return {
          title: 'Complete Amenities List',
          subtitle: 'All luxury amenities and facilities',
          icon: <Gift className="w-8 h-8 text-orange-500" />,
          benefits: ['Clubhouse Details', 'Recreation Facilities', 'Sports Amenities', 'Lifestyle Features']
        };
      case 'gallery':
        return {
          title: 'Complete Project Gallery',
          subtitle: 'High-resolution images and virtual tour',
          icon: <Download className="w-8 h-8 text-indigo-500" />,
          benefits: ['HD Project Images', 'Interior Views', 'Amenity Photos', 'Virtual Tour Access']
        };
      case 'site_visit':
        return {
          title: 'Schedule Site Visit',
          subtitle: 'Experience the project firsthand',
          icon: <Clock className="w-8 h-8 text-green-500" />,
          benefits: ['Free Site Visit', 'Expert Guidance', 'Live Project Tour', 'On-Spot Booking Benefits']
        };
      default:
        return {
          title: 'Have Any Questions?',
          subtitle: 'Our experts are here to help you',
          icon: <Phone className="w-8 h-8 text-blue-500" />,
          benefits: ['Instant Call Back', 'Expert Consultation', 'Best Price Guarantee', 'Exclusive Deals']
        };
    }
  };

  // Separate component for the form to isolate re-renders
  const PopupForm = React.memo(({ content, source, onClose: closeHandler }) => {
    // Local refs for this form instance
    const localNameRef = useRef(null);
    const localPhoneRef = useRef(null);
    const phoneErrorRef = useRef('');
    const [localPhoneError, setLocalPhoneError] = useState('');
    
    const validatePhoneNumber = (phone) => {
      const cleanPhone = phone.replace(/\D/g, '');
      if (cleanPhone.length === 0) return '';
      
      const firstDigit = cleanPhone.charAt(0);
      if (['0', '1', '2', '3', '4', '5'].includes(firstDigit)) {
        return 'Phone number cannot start with 0, 1, 2, 3, 4, or 5';
      }
      
      if (cleanPhone.length > 10) {
        return 'Phone number must be exactly 10 digits';
      }
      
      if (cleanPhone.length < 10 && cleanPhone.length > 0) {
        return 'Please enter complete 10-digit phone number';
      }
      
      return '';
    };

    const handlePhoneInput = (e) => {
      const value = e.target.value;
      let cleanValue = value.replace(/\D/g, '');
      
      if (cleanValue.length === 11 && cleanValue.startsWith('0')) {
        cleanValue = cleanValue.substring(1);
      }
      
      cleanValue = cleanValue.slice(0, 10);
      
      // Don't update the input value here, let React handle it naturally
      if (localPhoneRef.current) {
        localPhoneRef.current.value = cleanValue;
      }
      
      // Store error in ref first, then update state only if different
      const error = validatePhoneNumber(cleanValue);
      if (phoneErrorRef.current !== error) {
        phoneErrorRef.current = error;
        setLocalPhoneError(error);
      }
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      const currentName = localNameRef.current?.value || '';
      const currentPhone = localPhoneRef.current?.value || '';
      
      if (!currentName.trim() || !currentPhone.trim()) {
        setSubmitMessage('Please fill in all required fields.');
        return;
      }

      const phoneValidationError = validatePhoneNumber(currentPhone);
      if (phoneValidationError) {
        setLocalPhoneError(phoneValidationError);
        return;
      }

      setIsSubmitting(true);
      setSubmitMessage('');
      setLocalPhoneError('');

      try {
        const existingCustomer = await customerService.getCustomerByPhone(currentPhone);
        const customerData = {
          name: currentName,
          phone: currentPhone,
          source: source,
          interest_type: popupType,
          notes: `Interested in ${popupType.replace('_', ' ')} - from ${source} popup`
        };

        if (existingCustomer) {
          await customerService.updateCustomer(existingCustomer.id, customerData);
        } else {
          await customerService.createCustomer(customerData);
        }

        setSubmitMessage('Thank you! Redirecting...');
        localStorage.setItem('hasSubmittedForm', 'true');
        
        setTimeout(() => {
          window.location.href = '/thank-you';
        }, 50);
      } catch (error) {
        console.error('Error submitting form:', error);
        setSubmitMessage('Sorry, there was an error. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    };
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-[10010] flex items-center justify-center p-4 overflow-y-auto" onClick={closeHandler}>
        <div className="bg-white rounded-xl shadow-2xl relative w-full max-w-sm md:max-w-lg mx-auto max-h-[90vh] md:max-h-[75vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={closeHandler}
            className="absolute -top-4 -right-4 text-white hover:text-gray-200 z-[10011] bg-gray-800 hover:bg-gray-700 rounded-full w-10 h-10 flex items-center justify-center shadow-lg hover:shadow-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-4 md:p-5 flex-1 overflow-y-auto">
            <div className="text-center mb-3 md:mb-4">
              <div className="flex justify-center mb-2">{content.icon}</div>
              <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-1">{content.title}</h3>
              <p className="text-sm text-gray-600">{content.subtitle}</p>
            </div>

            <div className="bg-blue-50 rounded-lg p-3 mb-4">
              <h4 className="font-semibold text-gray-800 mb-2 text-sm">What you'll get:</h4>
              <div className="space-y-1">
                {content.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <span className="text-xs text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <input
                  ref={localNameRef}
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  defaultValue=""
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  style={{ fontSize: '16px' }}
                  placeholder="Enter Your Name here..."
                />
              </div>
              <div>
                <input
                  ref={localPhoneRef}
                  type="tel"
                  name="phone"
                  required
                  onInput={handlePhoneInput}
                  autoComplete="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  defaultValue=""
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:border-transparent text-sm ${
                    localPhoneError ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  style={{ fontSize: '16px' }}
                  placeholder="Phone Number (10 digits)"
                />
              </div>

              {localPhoneError && (
                <div className="text-red-600 text-xs bg-red-50 px-2 py-1 rounded border border-red-200">
                  {localPhoneError}
                </div>
              )}

              {submitMessage && (
                <div
                  className={`text-xs p-2 rounded-lg ${
                    submitMessage.includes('error') || submitMessage.includes('Sorry')
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-green-50 text-green-700 border border-green-200'
                  }`}
                >
                  {submitMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-400 disabled:cursor-not-allowed text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200 text-sm"
              >
                {isSubmitting
                  ? 'Processing...'
                  : `Get ${popupType === 'costing' ? 'Pricing' : popupType === 'brochure' ? 'Brochure' : popupType === 'site_visit' ? 'Site Visit' : popupType.replace('_', ' ')}`}
              </button>
            </form>

            <div className="text-xs text-gray-500 mt-2">
              <input
                type="checkbox"
                id={`${source}-consent`}
                defaultChecked={true}
                readOnly
                className="mr-1 w-3 h-3 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              I authorize company representatives to Call, SMS, Email or WhatsApp me about its products and offers. This consent overrides any registration for DNC/NDNC.
            </div>
          </div>
        </div>
      </div>
    );
  });

  return (
    <>
      {showSevenSecondPopup && (
        <PopupForm content={getPopupContent('general')} source="seven_second_popup" onClose={() => handleClose('seven_second')} />
      )}
      {showThirtySecondPopup && (
        <PopupForm content={getPopupContent('general')} source="thirty_second_popup" onClose={() => handleClose('thirty_second')} />
      )}
      {showActionPopup && (
        <PopupForm content={getPopupContent(popupType)} source="action_popup" onClose={() => handleClose('action')} />
      )}
    </>
  );
};

export default EngagementPopups;