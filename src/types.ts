export type Admin = { id: string; email: string; name: string };

export type RequestStatus = "new" | "contacted" | "closed";

export type ConsultationRequest = {
  id: string;
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  message: string;
  status: RequestStatus;
  source: string;
  createdAt: string;
};

export type Stats = {
  requests: number;
  newRequests: number;
  posts: number;
  doctors: number;
  reviews: number;
  faqs: number;
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  image: string;
  author: string;
  readTime: string;
  published: boolean;
  publishedAt: string;
};

export type Experience = { years: string; title: string; org: string; details?: string };

export type Doctor = {
  id: string;
  slug: string;
  name: string;
  role: string;
  image: string;
  bio: string;
  languages: string[];
  education: string[];
  certifications: string[];
  experience: Experience[];
  expertise: string[];
  interests: string[];
  memberships: string[];
  sortOrder: number;
  published: boolean;
};

export type Faq = {
  id: string;
  category: "general" | "pre-operation" | "post-operation" | "home";
  question: string;
  answer: string;
  sortOrder: number;
  published: boolean;
};

export type Review = {
  id: string;
  name: string;
  source: string;
  text: string;
  rating: number;
  published: boolean;
};

export type Result = {
  id: string;
  image: string;
  grafts: string;
  operationType: string;
  published: boolean;
  sortOrder: number;
};

export type CaseStudy = {
  id: string;
  slug: string;
  name: string;
  image: string;
  grafts: string;
  date: string;
  body: string;
  published: boolean;
};

export type Package = {
  id: string;
  slug: string;
  name: string;
  price: string;
  accent: string;
  features: string[];
  sortOrder: number;
  published: boolean;
};

export type Settings = {
  id: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  location: string;
  mapsUrl: string;
  facebook: string;
  twitter: string;
  instagram: string;
  youtube: string;
  linkedin: string;
  tiktok: string;
};
