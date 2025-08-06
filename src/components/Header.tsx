import React, { useState, useEffect } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const handleCloseMobileMenu = () => {
      setIsMenuOpen(false);
      setIsDropdownOpen(false);
    };

    const handleScroll = () => {
      if (isDropdownOpen) {
        setIsDropdownOpen(false);
      }
      if (isMenuOpen) {
        setIsMenuOpen(false);
      }
    };

    const handlePopupOpen = () => {
      // Close mobile menu when popup opens
      if (isMenuOpen) {
        setIsMenuOpen(false);
      }
      if (isDropdownOpen) {
        setIsDropdownOpen(false);
      }
    };

    // Add scroll listener when dropdown or menu is open
    if (isDropdownOpen || isMenuOpen) {
      window.addEventListener('scroll', handleScroll);
    }

    // Listen for popup events
    window.addEventListener('showEngagementPopup', handlePopupOpen);
    window.addEventListener('closeMobileMenu', handleCloseMobileMenu);

    // Cleanup function
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('showEngagementPopup', handlePopupOpen);
      window.removeEventListener('closeMobileMenu', handleCloseMobileMenu);
    };
  }, [isDropdownOpen, isMenuOpen]);

  // Additional effect specifically for dropdown scroll handling
  useEffect(() => {
    const handleDropdownScroll = () => {
      if (isDropdownOpen) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      window.addEventListener('scroll', handleDropdownScroll, { passive: true });
    }

    return () => {
      window.removeEventListener('scroll', handleDropdownScroll);
    };
  }, [isDropdownOpen]);

  const smoothScrollTo = (elementId: string) => {
    if (elementId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const element = document.getElementById(elementId);
      if (element) {
        const headerHeight = 80; // Account for sticky header
        const elementPosition = element.offsetTop - headerHeight;
        window.scrollTo({ 
          top: elementPosition, 
          behavior: 'smooth' 
        });
      }
    }
    setIsMenuOpen(false);
    setIsDropdownOpen(false);
  };

  return (
    <header className="bg-white shadow-lg sticky top-0 z-[10001] h-20">
      <div className="container mx-auto px-3 py-3 max-w-6xl relative z-[10002] h-full">
        <div className="flex justify-between items-center">
          {/* Logo Section */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <img src="/img/comman/logo.svg" alt="L&T Realty Logo" className="h-12 w-auto" />
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <button onClick={() => smoothScrollTo('home')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Home</button>
            <button onClick={() => smoothScrollTo('overview')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Overview</button>
            <button onClick={() => smoothScrollTo('floor-plan')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Layout</button>
            <button onClick={() => smoothScrollTo('sc-price')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Pricing</button>
            <button onClick={() => smoothScrollTo('amenities')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Amenities</button>
            <button onClick={() => smoothScrollTo('gallery')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Gallery</button>
            <button onClick={() => smoothScrollTo('connectivity')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Location</button>
            <button onClick={() => smoothScrollTo('contact')} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Contact Us</button>

            {/* Dropdown Menu */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                <span>More</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-[10001]">
                  <a
                    href="/privacy-policy"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    Privacy Policy
                  </a>
                  <a
                    href="/terms-conditions"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    Terms & Conditions
                  </a>
                </div>
              )}
            </div>
          </nav>

          {/* Mobile menu button */}
          <button
            className="md:hidden relative z-[10002] p-3 -m-3 touch-manipulation"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            style={{ 
              minWidth: '44px', 
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 border-t pt-4 relative z-[10001] bg-white shadow-lg">
            <div className="flex flex-col space-y-2">
              <button onClick={() => smoothScrollTo('home')} className="text-gray-700 hover:text-blue-600 font-medium py-3 px-4 text-left hover:bg-gray-50 rounded-lg transition-colors">Home</button>
              <button onClick={() => smoothScrollTo('overview')} className="text-gray-700 hover:text-blue-600 font-medium py-3 px-4 text-left hover:bg-gray-50 rounded-lg transition-colors">Overview</button>
              <button onClick={() => smoothScrollTo('floor-plan')} className="text-gray-700 hover:text-blue-600 font-medium py-3 px-4 text-left hover:bg-gray-50 rounded-lg transition-colors">Layout</button>
              <button onClick={() => smoothScrollTo('sc-price')} className="text-gray-700 hover:text-blue-600 font-medium py-3 px-4 text-left hover:bg-gray-50 rounded-lg transition-colors">Pricing</button>
              <button onClick={() => smoothScrollTo('amenities')} className="text-gray-700 hover:text-blue-600 font-medium py-3 px-4 text-left hover:bg-gray-50 rounded-lg transition-colors">Amenities</button>
              <button onClick={() => smoothScrollTo('gallery')} className="text-gray-700 hover:text-blue-600 font-medium py-3 px-4 text-left hover:bg-gray-50 rounded-lg transition-colors">Gallery</button>
              <button onClick={() => smoothScrollTo('connectivity')} className="text-gray-700 hover:text-blue-600 font-medium py-3 px-4 text-left hover:bg-gray-50 rounded-lg transition-colors">Location</button>
              <button onClick={() => smoothScrollTo('contact')} className="text-gray-700 hover:text-blue-600 font-medium py-3 px-4 text-left hover:bg-gray-50 rounded-lg transition-colors">Contact Us</button>
            </div>
          </nav>
        )}
      </div>

      {/* Close dropdown when clicking outside */}
      {isDropdownOpen && (
        <div 
          className="fixed inset-0 z-[10000]"
          onClick={() => setIsDropdownOpen(false)}
        ></div>
      )}
    </header>
  );
};

export default Header;
