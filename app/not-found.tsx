"use client";

import React, { Suspense } from 'react';
import NotFound from './pages/NotFound';

// Loading fallback component
const Loading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-pulse text-xl">Loading...</div>
  </div>
);

export default function NotFoundPage() {
  return (
    <Suspense fallback={<Loading />}>
      <NotFound />
    </Suspense>
  );
} 