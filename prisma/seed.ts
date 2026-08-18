import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "password123";

async function upsertUser(data: {
  email: string;
  name: string;
  industry?: string;
}) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  return prisma.user.upsert({
    where: { email: data.email },
    update: {},
    create: { ...data, passwordHash },
  });
}

async function main() {
  const alice = await upsertUser({
    email: "alice@demo.matchly.app",
    name: "Alice (Retailer)",
    industry: "Retail",
  });
  const bob = await upsertUser({
    email: "bob@demo.matchly.app",
    name: "Bob (Agency Owner)",
    industry: "Marketing",
  });
  const carla = await upsertUser({
    email: "carla@demo.matchly.app",
    name: "Carla (Clinic Manager)",
    industry: "Healthcare",
  });
  const dan = await upsertUser({
    email: "dan@demo.matchly.app",
    name: "Dan (Startup Founder)",
    industry: "SaaS",
  });

  // Products/services — deliberately spans very different categories, since
  // the platform is meant to handle "anything from anywhere".
  await prisma.product.createMany({
    data: [
      {
        sellerId: alice.id,
        title: "Bulk wireless earbuds, wholesale pricing",
        description: "Bluetooth earbuds sourced direct from manufacturer, MOQ 100 units.",
        category: "electronics",
        tags: "wireless,bluetooth,earbuds,wholesale",
        price: 12.5,
        location: "Shenzhen",
      },
      {
        sellerId: bob.id,
        title: "Social media ad management",
        description: "Full-funnel paid social campaigns for small businesses.",
        category: "professional-services",
        tags: "ads,social-media,marketing",
        price: 800,
        location: "Remote",
      },
      {
        sellerId: bob.id,
        title: "Custom CRM implementation & onboarding",
        description: "We set up and customize CRM software for growing sales teams.",
        category: "saas-crm",
        tags: "crm,sales,onboarding,automation",
        price: 1500,
        location: "Remote",
      },
      {
        sellerId: dan.id,
        title: "AI-powered customer support chatbot",
        description: "Drop-in chatbot that resolves support tickets automatically.",
        category: "saas-support",
        tags: "support,chatbot,ai,automation",
        price: 199,
        location: "Remote",
      },
    ],
  });

  // Client needs — mix of general product needs and SaaS needs, tagged with
  // industry so the insights dashboard has something to aggregate.
  await prisma.need.createMany({
    data: [
      {
        buyerId: carla.id,
        title: "Need patient scheduling software",
        description: "Looking for software to manage appointment scheduling and reminders.",
        category: "saas-project-management",
        tags: "scheduling,appointments,healthcare",
        budget: 300,
        industry: "Healthcare",
      },
      {
        buyerId: carla.id,
        title: "Need a CRM for patient follow-ups",
        description: "Want a CRM to track patient follow-ups and communication history.",
        category: "saas-crm",
        tags: "crm,patients,follow-up",
        budget: 250,
        industry: "Healthcare",
      },
      {
        buyerId: dan.id,
        title: "Need accounting software for a small SaaS startup",
        description: "Simple invoicing and bookkeeping software for a 5-person startup.",
        category: "saas-accounting",
        tags: "invoicing,bookkeeping,startup",
        budget: 100,
        industry: "SaaS",
      },
      {
        buyerId: dan.id,
        title: "Need customer support automation",
        description: "Want to automate first-response customer support with AI.",
        category: "saas-support",
        tags: "support,chatbot,ai",
        budget: 200,
        industry: "SaaS",
      },
      {
        buyerId: alice.id,
        title: "Need marketing automation for online store",
        description: "Looking for email/SMS marketing automation software for an e-commerce store.",
        category: "saas-marketing",
        tags: "email,sms,ecommerce,automation",
        budget: 150,
        industry: "Retail",
      },
      {
        buyerId: alice.id,
        title: "Looking for a bulk supplier of phone cases",
        description: "Need a wholesale supplier for phone cases, various models.",
        category: "electronics",
        tags: "phone-cases,wholesale,accessories",
        budget: 5000,
        industry: "Retail",
      },
      {
        buyerId: bob.id,
        title: "Need project management software for client work",
        description: "Want to track deliverables and timelines across multiple client accounts.",
        category: "saas-project-management",
        tags: "clients,timelines,agency",
        budget: 120,
        industry: "Marketing",
      },
    ],
  });

  console.log("Seed complete. Demo login password for all demo users:", DEMO_PASSWORD);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
