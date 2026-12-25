import React from 'react';
import { Hero } from './Hero';
import { ServicesCatalog } from './ServicesCatalog';
import { DentistDirectory } from './DentistDirectory';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { TestimonialsSlider } from './TestimonialsSlider';
import { ClinicInfoSection } from './ClinicInfoSection';
import { FAQSection } from './FAQSection';

export const LandingPage: React.FC = () => {
  return (
    <main>
      <Hero />
      <ServicesCatalog />
      <DentistDirectory />
      <BeforeAfterSlider />
      <TestimonialsSlider />
      <ClinicInfoSection />
      <FAQSection />
    </main>
  );
};
