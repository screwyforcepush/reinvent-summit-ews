
import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SEOHelmet from '@/components/SEOHelmet';

const Privacy = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <SEOHelmet 
        title="Privacy Policy | Valize"
        description="Privacy Policy for Valize LLC - Learn how we collect and use your information"
        path="/privacy"
      />
      <Header />
      
      <main className="flex-grow container mx-auto px-4 pt-28 pb-12">
        <div className="max-w-3xl mx-auto prose prose-headings:text-gray-900 prose-p:text-gray-600">
          <h1 className="text-3xl font-bold mb-8">Privacy Policy</h1>
          
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Data We Collect</h2>
            <p>
              Valize LLC collects personal information that you voluntarily provide to us when you use our website, 
              express an interest in obtaining information about us or our products and services, or when you interact with us.
            </p>
            <p>
              The personal information we collect may include names, email addresses, phone numbers, and other 
              information you choose to provide through our contact forms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">How We Use Your Information</h2>
            <p>We use the information we collect in various ways, including to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Provide, operate, and maintain our website</li>
              <li>Improve, personalize, and expand our website</li>
              <li>Understand and analyze how you use our website</li>
              <li>Communicate with you, including responding to your inquiries</li>
              <li>Develop new products, services, features, and functionality</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Information Sharing</h2>
            <p>
              We do not sell, rent, or share your personal information with third parties without your consent, 
              except as described in this Privacy Policy.
            </p>
            <p>
              We may share your personal information with third-party service providers who perform services on our behalf, 
              such as website hosting, data analysis, payment processing, and customer service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Cookies and Tracking Technologies</h2>
            <p>
              We may use cookies and similar tracking technologies to track activity on our website and hold certain information. 
              You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us at{' '}
              <a href="mailto:info@valize.com" className="text-[#009490] hover:text-[#FDC73C]">
                info@valize.com
              </a>
            </p>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Privacy;
