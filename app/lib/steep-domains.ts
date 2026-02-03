// src/lib/steep-domains.ts
import { STEEP_DOMAIN_FILTERS } from '../domainFilters'; // Using relative path to TS file

export function getDomainWhitelist(domain: keyof typeof STEEP_DOMAIN_FILTERS): string[] {
  return STEEP_DOMAIN_FILTERS[domain];
}