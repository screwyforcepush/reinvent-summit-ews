"use client";

import React, { Suspense } from 'react';
import Survey from '../pages/Survey';

// Loading fallback component
const Loading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-pulse text-xl">Loading...</div>
  </div>
);

export default function KeynotePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Survey />
    </Suspense>
  );
} 