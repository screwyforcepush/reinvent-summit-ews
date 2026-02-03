"use client";

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import ValizeLogo from './ValizeLogo';
import AppLink from './AppLink';

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const isActive = (path: string) => {
    return pathname === path;
  };
  
  const isIndexPage = pathname === '/';
  const isAboutOrContact = pathname === '/about' || pathname === '/contact';
  const isKeynoteRelatedPage = pathname === '/keynote' || 
                              pathname === '/seeingaroundcorners' || 
                              pathname === '/thank-you';
  
  const navLinks = [
    { 
      label: 'About', 
      path: '/about', 
      specialColorOnHomepage: true 
    },
    { label: 'Contact', path: '/contact', isButton: true }
  ];
  
  return (
    <header className={`w-full z-50 transition-all duration-300 ${
      isScrolled 
        ? 'bg-white shadow' 
        : pathname === '/'
          ? 'bg-transparent'
          : 'bg-white'
    }`}>
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <ValizeLogo specialLogo={pathname === '/keynote' || 
                                     pathname === '/seeingaroundcorners' || 
                                     pathname === '/thank-you'} />
          </div>
          
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <AppLink
                key={link.path}
                to={link.path}
                className={`font-medium transition-colors ${
                  link.isButton 
                    ? `px-4 py-2 rounded ${
                        isActive(link.path)
                          ? 'bg-[#FDC73C] text-white'
                          : 'bg-[#009490] text-white hover:bg-[#FDC73C]'
                      }`
                    : `${
                        link.specialColorOnHomepage && pathname === '/'
                          ? 'text-gray-500 hover:text-[#FDC73C]'
                          : isActive(link.path)
                            ? 'text-[#009490]'
                            : pathname === '/'
                              ? 'text-[#009490] hover:text-[#FDC73C]'
                              : 'text-gray-800 hover:text-[#009490]'
                      }`
                }`}
              >
                {link.label}
              </AppLink>
            ))}
          </nav>
          
          <button 
            className="md:hidden text-gray-800"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className={`h-6 w-6 ${
                pathname === '/' && !isScrolled 
                  ? 'text-gray-500' 
                  : 'text-gray-800'
              }`} />
            ) : (
              <Menu className={`h-6 w-6 ${
                pathname === '/' && !isScrolled 
                  ? 'text-gray-500' 
                  : 'text-gray-800'
              }`} />
            )}
          </button>
        </div>
        
        {isMobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-gray-200 bg-white">
            <div className="flex flex-col space-y-4">
              {navLinks.map((link) => (
                <AppLink
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 font-medium ${
                    link.isButton
                      ? `${isActive(link.path)
                          ? 'bg-[#FDC73C] text-white'
                          : 'bg-[#009490] text-white hover:bg-[#FDC73C]'
                        }`
                      : `${
                          link.specialColorOnHomepage && pathname === '/'
                            ? 'text-gray-500 hover:text-[#FDC73C]'
                            : isActive(link.path)
                              ? 'text-[#009490]'
                              : 'text-gray-800 hover:text-[#009490]'
                        }`
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </AppLink>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
