"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Component that safely uses useSearchParams to avoid suspense boundary issues
const SearchParamsProvider = ({ children }: { children: (searchParams: URLSearchParams) => React.ReactNode }) => {
  const searchParams = useSearchParams();
  return <>{children(searchParams)}</>;
};

// Replacement for React Router's useLocation
export function useAppLocation() {
  const pathname = usePathname();
  
  // We'll return a function that gets the search string when called
  // This avoids direct use of useSearchParams at the hook level
  const getSearch = () => {
    // We return a default empty string if not in client component
    if (typeof window === "undefined") return "";
    
    // Use URL to parse the search params from the window object
    const url = new URL(window.location.href);
    return url.search;
  };
  
  return {
    pathname,
    search: getSearch(),
    hash: typeof window !== "undefined" ? window.location.hash : "",
    state: {}, // We don't have location state in Next.js, empty object for compatibility
  };
}

// Replacement for React Router's useNavigate
export function useAppNavigate() {
  const router = useRouter();
  
  return (path: string, options?: { replace?: boolean }) => {
    // Type assertion to handle Next.js router typing
    const routePath = path as any;
    
    if (options?.replace) {
      router.replace(routePath);
    } else {
      router.push(routePath);
    }
  };
}

// Export the SearchParamsProvider for direct use
export { SearchParamsProvider }; 