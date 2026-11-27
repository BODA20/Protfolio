export interface ProjectData {
  slug: string
  title: string
  role: string
  summary: string
  description: string
  features: string[]
  stack: string[]
  images: string[]
  demoUrl?: string
  githubUrl?: string
  architectureFlow?: string[]
  hasInteractiveCaseStudy?: boolean
}

/**
 * Single source of truth for all portfolio projects.
 * Screenshots are loaded from /public/projects/<slug>/ when present;
 * empty `images` arrays render a styled empty frame without invented visuals.
 */
export const PROJECTS: ProjectData[] = [
  {
    slug: 'hospital',
    title: 'Hospital Management System',
    role: 'Backend Engineer (PulseCare Frontend)',
    summary:
      'RESTful backend for hospital operations (patients, doctors, appointments, visits, billing) with a security-first design. Frontend called PulseCare.',
    description:
      'RESTful backend for hospital operations (patients, doctors, appointments, visits, billing) with a security-first design. Built to power the PulseCare frontend with strict role-based access control, JWT access/refresh rotation, Redis token blacklisting & TTL verification stores, Stripe payment intents, Nodemailer notifications, Knex.js PostgreSQL migrations, and health-check observability.',
    features: [
      'Role-based access control (admin, doctor, nurse, patient)',
      'JWT access (15m) + refresh (7d) tokens with rotation',
      'Redis token blacklisting & TTL reset/verification storage',
      'Stripe payment intents for billing workflows',
      'Email notifications via Nodemailer',
      'Knex.js PostgreSQL 16 migrations & health-check endpoint',
      'Automated Jest + Supertest suite & Docker multi-stage build (145+ commits)',
    ],
    stack: [
      'Node.js',
      'TypeScript',
      'Express v5',
      'PostgreSQL 16',
      'Knex.js',
      'Redis 7',
      'Zod',
      'bcrypt',
      'Nodemailer',
      'Stripe',
      'Jest',
      'Docker',
    ],
    // TODO: Add screenshot paths under /public/projects/hospital/ when available
    images: [],
    demoUrl: 'https://hospital-management-system-orpin-eight.vercel.app',
    githubUrl: 'https://github.com/BODA20/Hospital_management_system',
    hasInteractiveCaseStudy: true,
  },
  {
    slug: 'nova-tour',
    title: 'Nova Tour API',
    role: 'Backend Developer',
    summary:
      'Production-grade REST API for a tour booking platform handling multi-role users, complex filtering, and atomic booking.',
    description:
      'Designed and built a scalable RESTful API for a tour booking platform, handling users, tours, and bookings. Modeled NoSQL schemas and relationships with MongoDB and Mongoose, implemented advanced query features (filtering, sorting, and pagination via APIFeatures), JWT-based authentication and authorization, centralized error-handling middleware, and request validation.',
    features: [
      'Multi-role user authentication and authorization (JWT-based)',
      'Advanced query pipeline (filtering, sorting, pagination via APIFeatures)',
      'NoSQL schema modeling, relationships, and validation with Mongoose',
      'Atomic tour booking and optimized database operations',
      'Centralized error-handling middleware and request validation',
    ],
    stack: ['Node.js', 'Express', 'MongoDB', 'Mongoose', 'JWT'],
    // TODO: Add screenshot paths under /public/projects/nova-tour/ when available
    images: [],
    // TODO: Add Nova Tour API live demo URL if deployed
    demoUrl: undefined,
    // TODO: Add dedicated Nova Tour API GitHub repository URL (only profile URL https://github.com/BODA20 existed previously)
    githubUrl: undefined,
    architectureFlow: [
      'API Request',
      'Auth Middleware',
      'APIFeatures Class',
      'Mongoose Models',
      'MongoDB Cluster',
    ],
  },
]
