"use client";

import React from 'react';
import AppLink from './AppLink';
import { Linkedin, Youtube } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#1A1669] text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo and Copyright */}
          <div className="space-y-4">
            <AppLink to="/" className="inline-block">
              <img 
                src="/uploads/ce33e9c7-116f-48ca-b1c9-b1e9a9d37f70.png" 
                alt="Valize Advisory Logo" 
                className="h-12"
              />
            </AppLink>
            <p className="text-sm">© Valize {currentYear}.</p>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><AppLink to="/about" className="hover:text-[#FDC73C] transition-colors">About Us</AppLink></li>
              <li><AppLink to="/contact" className="hover:text-[#FDC73C] transition-colors">Contact</AppLink></li>
              <li><AppLink to="/privacy" className="hover:text-[#FDC73C] transition-colors">Privacy Policy</AppLink></li>
            </ul>
          </div>
          
          {/* Social Links */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Follow Us</h3>
            <div className="flex space-x-4">
              <a href="https://www.linkedin.com/company/valize-llc" 
                 target="_blank" 
                 rel="noopener noreferrer" 
                 className="hover:text-[#FDC73C] transition-colors" 
                 aria-label="LinkedIn">
                <Linkedin />
              </a>
              <a href="https://www.youtube.com/user/rgmcgrath" 
                 target="_blank" 
                 rel="noopener noreferrer" 
                 className="hover:text-[#FDC73C] transition-colors" 
                 aria-label="YouTube">
                <Youtube />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
