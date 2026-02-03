"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import ValizeLogo from '@/components/ValizeLogo';
import { useAppNavigate } from '../hooks/useAppRouter';

const Home = () => {
  const navigate = useAppNavigate();

  return (
    <div className="min-h-screen bg-white">
      <header className="flex justify-between items-center p-4 bg-white shadow-sm">
        <ValizeLogo />
      </header>
      <main className="container mx-auto px-4 py-16 max-w-2xl">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-bold text-gray-900">
            Welcome to Valize
          </h1>
          <p className="text-xl text-gray-600">
            Explore our Reinvention Summit survey and help us understand how we can better serve our community.
          </p>
          <Button 
            onClick={() => navigate('/keynote')}
            className="mt-8"
          >
            Take Survey
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Home;
