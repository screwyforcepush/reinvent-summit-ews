import React from 'react';
import SEOHelmet from '@/components/SEOHelmet';
import { Button } from "@/components/ui/button";
import AppLink from '@/components/AppLink';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <SEOHelmet 
        title="Reinvent Your Approach to Strategy"
        description="Content for the 2025 Reinvention Summit in Dublin, Ireland."
        path="/"
        imageUrl="/uploads/dd8edadc-2403-4cab-9f3c-0832aabd279a.png"
      />
      
      <Header />
      
      {/* Hero Section */}
      <section className="relative w-full bg-gradient-to-r from-gray-900 to-gray-800 text-white">
        <div className="container mx-auto px-4 py-24 md:py-36">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="max-w-3xl">
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                Reinvent Your Approach to Strategy
              </h1>
              <p className="text-xl md:text-2xl mb-8">
                We help you turn the chaos of change into your opportunity.
              </p>
              <AppLink 
                to="/contact"
                asButton={true}
                className="bg-[#009490] hover:bg-[#009490]/90 text-white px-8 py-6 text-lg"
              >
                Let's Talk
              </AppLink>
            </div>
            <div className="hidden md:block">
              <img 
                src="/uploads/5e701c03-ca86-4a5f-9ab0-2e2473e17f2d.png"
                alt="New York City skyline"
                className="rounded-lg w-full max-h-[600px] object-cover"
              />
            </div>
          </div>
        </div>
        <div className="absolute inset-0 z-[-1] opacity-30 bg-cover bg-center" 
             style={{backgroundImage: "url('/uploads/dd8edadc-2403-4cab-9f3c-0832aabd279a.png')"}}></div>
      </section>
      
      {/* Value Proposition Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Build Capabilities with Valize</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center">
              <div className="bg-[#009490] text-white rounded-full w-20 h-20 flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3">Early Warning System</h3>
              <p className="text-gray-600">
                Most teams don't lack data; they lack confidence in what to do with it. We assess your market intelligence systems to expose blind spots, set clear decision rules, and train your people to detect early signals—enabling your leaders to take action on emerging trends ahead of the competition.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="bg-[#1A1669] text-white rounded-full w-20 h-20 flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3">Anticipatory Reinvention</h3>
              <p className="text-gray-600">
                A slow "yes" is just another way of saying "no" to opportunity. We overhaul your planning and budgeting systems so insights don't get trapped in endless reviews. By embedding rapid pivoting and controlled experimentation, your teams move from analysis paralysis to rapid execution—without increasing risk.
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="bg-[#921E3F] text-white rounded-full w-20 h-20 flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold mb-3">Strategic Portfolio Alignment</h3>
              <p className="text-gray-600">
                Growth stalls when big bets get stuck at the top and bottom-up efforts don't scale. We define the incentives and governance systems that create an adaptive, balanced portfolio—connecting strategy, budgets, resources, and people so momentum never slows.
              </p>
            </div>
          </div>
          
          <div className="text-center mt-16">
            <AppLink 
              to="/about"
              asButton={true}
              className="bg-[#009490] hover:bg-[#009490]/90 text-white"
            >
              Explore Our Approach
            </AppLink>
          </div>
        </div>
      </section>
      
      {/* Why Valize Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="w-full md:w-1/2 order-2 md:order-1">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">The End of Competitive Advantage Isn't the End of Strategy.</h2>
              <p className="text-gray-600 mb-4">For decades, strategy assumed stability. That world is gone.</p>
              <p className="text-gray-600 mb-4">Valize was founded to help leadership teams build durable capabilities to meet the demands of constant change—without relying endlessly on outside consultants.</p>
              <p className="text-gray-600">We don't give you answers. We give you frameworks to generate your own.</p>
            </div>
            <div className="w-full md:w-1/2 order-1 md:order-2">
              <img 
                src="/uploads/344ef677-e068-4bc8-99d6-d4e9866b24a0.png" 
                alt="Strategy workshop in progress" 
                className="w-full rounded-lg"
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* Client Types Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold text-center mb-8">Our Perspective on Markets</h2>
          <p className="text-lg text-gray-600 text-center max-w-3xl mx-auto mb-12">
            We work across all industries because we believe the future isn't about traditional sector boundaries—it's about arenas where opportunity emerges as markets collide and transform.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-100 p-8 rounded-lg flex flex-col items-center justify-center text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-[#6D6E6E] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <h3 className="text-lg font-bold">Emerging Arenas</h3>
            </div>
            <div className="bg-gray-100 p-8 rounded-lg flex flex-col items-center justify-center text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-[#6D6E6E] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-bold">Financial Services</h3>
            </div>
            <div className="bg-gray-100 p-8 rounded-lg flex flex-col items-center justify-center text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-[#6D6E6E] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6h2m14 0h2v-6a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="text-lg font-bold">Cross-Industry Innovation</h3>
            </div>
          </div>
        </div>
      </section>
      
      {/* Contact Preview Section */}
      <section id="contact" className="py-16 px-4 bg-[#1077A1] text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Reinvent?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">Reach out to explore how we can work together.</p>
          <AppLink 
            to="/contact"
            asButton={true}
            className="bg-white hover:bg-gray-100 text-[#1077A1]"
          >
            Contact Us
          </AppLink>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default Index;
