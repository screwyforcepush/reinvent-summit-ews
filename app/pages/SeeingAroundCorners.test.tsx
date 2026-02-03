// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    // Add other router methods if used by the component
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
import { render } from '@testing-library/react';
import SeeingAroundCorners from './SeeingAroundCorners';
import { useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';

// Mock the useEffect hook to track its calls
const useEffectSpy = jest.spyOn(require('react'), 'useEffect');

describe('SeeingAroundCorners', () => {
  beforeEach(() => {
    // Clear mock calls before each test
    useEffectSpy.mockClear();
  });

  test('should run the useEffect hook only once on mount', () => {
    render(
      <HelmetProvider>
        <SeeingAroundCorners />
      </HelmetProvider>,
      { strictMode: false }
    );

    // Assert that useEffect was called exactly once
    expect(useEffectSpy).toHaveBeenCalledTimes(1);
  });

  // Add more tests here to cover potential side effects or stale closures if necessary
});