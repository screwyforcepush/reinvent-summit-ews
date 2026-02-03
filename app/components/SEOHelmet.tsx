
import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOHelmetProps {
  title: string;
  description: string;
  path: string;
  imageUrl?: string;
}

const SEOHelmet = ({ title, description, path, imageUrl }: SEOHelmetProps) => {
  const baseUrl = 'https://reinvention-summit.valize.com';
  const fullUrl = `${baseUrl}${path}`;
  // Use the provided image URL or fall back to a default
  const socialImageUrl = imageUrl || `${baseUrl}/uploads/147591a6-dca3-4e28-a96a-8c9ec10f21ee.png`;
  
  // Apply absolute URL if imageUrl is relative
  const absoluteImageUrl = socialImageUrl.startsWith('http') 
    ? socialImageUrl 
    : `${baseUrl}${socialImageUrl}`;
  
  
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={absoluteImageUrl} />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={fullUrl} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={absoluteImageUrl} />
    </Helmet>
  );
};

export default SEOHelmet;
