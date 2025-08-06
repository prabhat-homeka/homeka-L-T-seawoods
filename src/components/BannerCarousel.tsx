import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MapPin, Home, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { customerService } from '../lib/supabase';

const TextCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const messages = [
    "An investment with perfect blend of luxury, location, and long-term value in Seawoods",
    "A grand clubhouse (25,000 sqft) for social events and leisure activities", 
    "100 steps from Nexus Mall, Seawoods Station & Palm Beach Rd",
    "20 mins from upcoming Navi Mumbai International Airport"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % messages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="mb-6">
      <div className="text-center mb-4 min-h-[3rem] flex items-center justify-center">
        <p className="text-white text-sm md:text-base transition-opacity duration-500">
          {messages[currentSlide]}
        </p>
      </div>
      
      <div className="flex justify-center space-x-2">
        {messages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentSlide 
                ? 'bg-blue-400' 
                : 'bg-white bg-opacity-40 hover:bg-opacity-60'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

const BannerCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Replace state with refs for form data
  const formDataRef = useRef({
    name: '',
    phone: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [phoneError, setPhoneError] = useState('');
  
  // Refs to prevent unnecessary re-renders and track typing state
  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const isTypingRef = useRef(false);

  // Banner images
  const bannerImages = [
    {
      src: '/img/banner1_11zon.webp',
      alt: 'L&T West Square Seawoods - Luxury Residential Project'
    },
    {
      src: '/img/banner2_11zon.webp',
      alt: 'L&T West Square Seawoods - Premium Amenities'
    },
    {
      src: '/img/banner3_11zon.webp',
      alt: 'L&T West Square Seawoods - Modern Architecture'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [bannerImages.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + bannerImages.length) % bannerImages.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % bannerImages.length);
  };

  const validatePhoneNumber = (phone) => {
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

  const handleSubmit = useCallback(async (e) => {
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
      const existingCustomer = await customerService.getCustomerByPhone(currentPhone);
      
      if (existingCustomer) {
        await customerService.updateCustomer(existingCustomer.id, {
          name: currentName,
          source: 'banner_form',
          interest_type: 'pre_registration',
          notes: 'Pre-registered from banner overlay'
        });
        setSubmitMessage('Thank you! We have updated your pre-registration.');
        
        // Clear form after a delay to prevent keyboard issues
        // Instant redirect - no delay
        setTimeout(() => {
          window.location.href = '/thank-you';
        }, 10);
      } else {
        await customerService.createCustomer({
          name: currentName,
          phone: currentPhone,
          source: 'banner_form',
          interest_type: 'pre_registration',
          notes: 'Pre-registered from banner overlay'
        });
        setSubmitMessage('Thank you for your registration! Redirecting...');
        // Instant redirect - no delay
        setTimeout(() => {
          window.location.href = '/thank-you';
        }, 10);
      }

      // Reset form refs
      formDataRef.current = { name: '', phone: '' };
      if (nameInputRef.current) nameInputRef.current.value = '';
      if (phoneInputRef.current) phoneInputRef.current.value = '';
      
      // Mark that a form has been submitted - prevents automated popups
      localStorage.setItem('hasSubmittedForm', 'true');
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitMessage('Sorry, there was an error. Please try again.');
    } finally {
      setIsSubmitting(false);
      isTypingRef.current = false;
    }
  }, []);

  const handleChange = useCallback((e) => {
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

  const handlePhoneBlur = useCallback(() => {
    if (formDataRef.current.phone) {
      const error = validatePhoneNumber(formDataRef.current.phone);
      setPhoneError(error);
    }
    isTypingRef.current = false;
  }, []);

  const handleInputFocus = useCallback(() => {
    isTypingRef.current = true;
    // Clear any existing success messages that might cause re-renders
    if (submitMessage && !submitMessage.includes('error') && !submitMessage.includes('Sorry')) {
      setSubmitMessage('');
    }
  }, [submitMessage]);

  return (
    <div className="relative w-full h-64 md:h-80 lg:h-[500px] overflow-hidden bg-gray-200 z-30">
      {/* Banner Images */}
      <div className="relative w-full h-full">
        {bannerImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={image.src}
              alt={image.alt}
              className="w-full h-full object-cover"
              loading={index === 0 ? 'eager' : 'lazy'}
            />
          </div>
        ))}
      </div>

      {/* Desktop Overlays - Only visible on large screens */}
      <div className="hidden lg:block absolute inset-0 z-20">
        <div className="container mx-auto px-4 h-full flex items-center justify-between">
          {/* Left Content Card */}
          <div className="bg-white rounded-2xl p-6 shadow-2xl max-w-sm">
            <div className="text-center">
              <p className="text-blue-600 font-semibold text-sm mb-2">New Launch</p>
              <h1 className="text-2xl font-bold mb-2 text-gray-800">
                L&T WEST SQUARE<br />
                SEAWOODS
              </h1>
              <p className="text-gray-600 text-sm mb-1">At Sector 40, Seawoods, Navi Mumbai</p>
              <p className="text-gray-600 text-sm mb-4">By L&T Realty</p>
              
              {/* EOI Benefits Box */}
              <div className="bg-blue-600 text-white rounded-lg p-3 mb-4 border-2 border-dashed border-blue-300">
                <div className="space-y-1">
                  <div className="flex items-center justify-center">
                    <span className="font-semibold text-xs">♦ Avail the EOI benefits</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <span className="font-semibold text-xs">♦ EOI Amount -2 Lacs*</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <span className="font-semibold text-xs">♦ Final Opportunity to Book.</span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-700 text-sm mb-2">
                Luxurious 2 & 3 BHK Starting At
              </p>
              <div className="text-2xl font-bold mb-4 text-gray-800">
                <span className="text-blue-600">₹ 2.17 Cr*</span>
                <span className="text-lg ml-1">Onwards</span>
              </div>
              
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('showEngagementPopup', { detail: { type: 'costing' } }))}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-all duration-300 text-sm"
              >
                Enquire Now
              </button>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="bg-gray-900 bg-opacity-90 backdrop-blur-sm rounded-2xl p-5 shadow-2xl max-w-xs">
            <h3 className="text-lg font-bold text-white mb-3">Schedule Site Visit</h3>
            
            <p className="text-white text-sm mb-4">Pre-Register here for Best Offers</p>
            
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <input
                  ref={nameInputRef}
                  type="text"
                  name="name"
                  onChange={handleChange}
                  onFocus={handleInputFocus}
                  required
                  autoComplete="name"
                  key="banner-name"
                  placeholder="Enter Your Name here..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-gray-300 placeholder-gray-500 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  style={{ fontSize: '16px' }}
                />
              </div>
              <div>
                <input
                  ref={phoneInputRef}
                  type="tel"
                  name="phone"
                  onChange={handleChange}
                  onBlur={handlePhoneBlur}
                  onFocus={handleInputFocus}
                  required
                  autoComplete="tel"
                  inputMode="numeric"
                  key="banner-phone"
                  placeholder="Enter Your Phone Number here..."
                  className={`w-full px-3 py-2 rounded-lg bg-white border placeholder-gray-500 text-gray-800 focus:outline-none focus:ring-2 text-sm ${
                    phoneError 
                      ? 'border-red-400 focus:ring-red-500' 
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  style={{ fontSize: '16px' }}
                />
              </div>
              
              {phoneError && (
                <div className="text-red-300 text-xs mt-1 bg-red-500 bg-opacity-20 px-2 py-1 rounded">
                  {phoneError}
                </div>
              )}

              {submitMessage && (
                <div className={`text-xs p-2 rounded-lg ${
                  submitMessage.includes('error') || submitMessage.includes('Sorry') 
                    ? 'bg-red-500 bg-opacity-20 text-red-100 border border-red-400' 
                    : 'bg-green-500 bg-opacity-20 text-green-100 border border-green-400'
                }`}>
                  {submitMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-400 disabled:cursor-not-allowed text-black font-bold py-2 px-4 rounded-lg transition-colors text-sm"
              >
                {isSubmitting ? 'Submitting...' : 'Pre-Register Now'}
              </button>
            </form>
            
            <div className="text-xs text-blue-100 mt-2">
              <input
                type="checkbox"
                id="banner-consent"
                checked={true}
                readOnly
                className="mr-1 w-3 h-3 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              I authorize company representatives to Call, SMS, Email or WhatsApp me about its products and offers. This consent overrides any registration for DNC/NDNC.
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200 z-40"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      
      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200 z-40"
        aria-label="Next slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {bannerImages.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-200 ${
              index === currentSlide 
                ? 'bg-white' 
                : 'bg-white bg-opacity-50 hover:bg-opacity-75'
            } z-30 relative`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default BannerCarousel;