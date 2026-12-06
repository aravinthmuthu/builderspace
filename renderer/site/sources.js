// Data source registry: every outside database the framework draws on, for any product.
// kind: what it answers · access: how a program can reach it today · status: wired | manual | planned
export const sources = [
  { id: 'nptel', name: 'NPTEL', kind: 'learning', gives: 'Courses with IDs, syllabus and lecture lists', access: 'Public course pages', status: 'manual', url: 'https://nptel.ac.in' },
  { id: 'udyam-open', name: 'Udyam registered units (data.gov.in)', kind: 'businesses', gives: 'District-wise list of registered MSMEs', access: 'Open data API', status: 'planned', url: 'https://data.gov.in/resource/list-msme-registered-units-under-udyam' },
  { id: 'udyam-search', name: 'Udyam product and activity search', kind: 'businesses', gives: 'MSME units by state and product', access: 'Web form', status: 'planned', url: 'https://udyamregistration.gov.in/SearchRegistration.aspx' },
  { id: 'gem', name: 'Government e-Marketplace (GeM)', kind: 'sellers', gives: 'Sellers onboarded for public procurement', access: 'To be confirmed', status: 'planned' },
  { id: 'trade-connect', name: 'DGFT Trade Connect, Source from India', kind: 'exporters', gives: 'Verified Indian exporters by product', access: 'Web portal', status: 'planned' },
  { id: 'dgcis', name: 'DGCIS directories', kind: 'exporters', gives: 'Directories of Indian exporters and importers', access: 'To be confirmed', status: 'planned' },
  { id: 'marketplaces', name: 'IndiaMART, TradeIndia, Industrybuying', kind: 'part listings', gives: 'Specific products, indicative prices, seller contact', access: 'Web search; terms of use apply', status: 'manual' },
];
