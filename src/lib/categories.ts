export type Category = {
  id: string;
  label: string;
  isSaas: boolean;
};

// Products can be "anything from anywhere", so this list mixes general
// goods/services categories with a dedicated set of SaaS/software
// categories. The `isSaas` flag is what powers the SaaS demand insights
// dashboard — any listing or need tagged with one of these is counted there.
export const CATEGORIES: Category[] = [
  // General products & services
  { id: "electronics", label: "Electronics & Gadgets", isSaas: false },
  { id: "fashion", label: "Fashion & Apparel", isSaas: false },
  { id: "home", label: "Home & Furniture", isSaas: false },
  { id: "food", label: "Food & Beverage", isSaas: false },
  { id: "health", label: "Health & Wellness", isSaas: false },
  { id: "industrial", label: "Industrial & B2B Supplies", isSaas: false },
  { id: "professional-services", label: "Professional Services", isSaas: false },
  { id: "education", label: "Education & Training", isSaas: false },
  { id: "real-estate", label: "Real Estate", isSaas: false },
  { id: "other-product", label: "Other Product / Service", isSaas: false },

  // SaaS / software categories
  { id: "saas-crm", label: "CRM Software", isSaas: true },
  { id: "saas-marketing", label: "Marketing & Advertising Software", isSaas: true },
  { id: "saas-accounting", label: "Accounting & Finance Software", isSaas: true },
  { id: "saas-hr", label: "HR & Recruiting Software", isSaas: true },
  { id: "saas-project-management", label: "Project Management Software", isSaas: true },
  { id: "saas-analytics", label: "Analytics & BI Software", isSaas: true },
  { id: "saas-communication", label: "Communication & Collaboration Software", isSaas: true },
  { id: "saas-support", label: "Customer Support Software", isSaas: true },
  { id: "saas-ecommerce", label: "E-commerce Software", isSaas: true },
  { id: "saas-security", label: "Cybersecurity Software", isSaas: true },
  { id: "saas-devtools", label: "Developer Tools", isSaas: true },
  { id: "saas-ai", label: "AI Tools", isSaas: true },
  { id: "saas-other", label: "Other SaaS / Software", isSaas: true },
];

export const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));

export function categoryLabel(id: string): string {
  return CATEGORY_MAP.get(id)?.label ?? id;
}

export function isSaasCategory(id: string): boolean {
  return CATEGORY_MAP.get(id)?.isSaas ?? false;
}
