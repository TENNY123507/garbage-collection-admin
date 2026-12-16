import crypto from "crypto";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  const company = await prisma.company.upsert({
    where: { id: "11111111-1111-1111-1111-111111111111" },
    update: {},
    create: {
      id: "11111111-1111-1111-1111-111111111111",
      name: "EcoCollect Lusaka Waste Services",
    },
  });

  const defaultPasswordHash = hashPassword("EcoCollect2026!");

  const staffUsers = [
    { name: "Chanda Mwale", email: "admin@ecocollect.co.zm", role: "ADMIN" },
    { name: "Mutale Banda", email: "finance@ecocollect.co.zm", role: "FINANCE" },
    { name: "Bwalya Phiri", email: "ops@ecocollect.co.zm", role: "OPERATIONS" },
  ];

  for (const staff of staffUsers) {
    await prisma.user.upsert({
      where: { email: staff.email },
      update: {},
      create: {
        companyId: company.id,
        name: staff.name,
        email: staff.email,
        passwordHash: defaultPasswordHash,
        role: staff.role,
      },
    });
  }

  await prisma.planRate.upsert({
    where: { companyId_planType: { companyId: company.id, planType: "HOUSEHOLD" } },
    update: { monthlyRate: 150.0 },
    create: { companyId: company.id, planType: "HOUSEHOLD", monthlyRate: 150.0 },
  });

  await prisma.planRate.upsert({
    where: { companyId_planType: { companyId: company.id, planType: "BUSINESS" } },
    update: { monthlyRate: 450.0 },
    create: { companyId: company.id, planType: "BUSINESS", monthlyRate: 450.0 },
  });

  const areaDefinitions = [
    { name: "Munali", collectionDay: "Monday" },
    { name: "Kabulonga", collectionDay: "Wednesday" },
    { name: "Woodlands", collectionDay: "Friday" },
  ];

  const areas = [];
  for (const areaDef of areaDefinitions) {
    const area = await prisma.area.upsert({
      where: { companyId_name: { companyId: company.id, name: areaDef.name } },
      update: { collectionDay: areaDef.collectionDay },
      create: {
        companyId: company.id,
        name: areaDef.name,
        collectionDay: areaDef.collectionDay,
      },
    });
    areas.push(area);
  }

  const firstNames = [
    "Thabo", "Natasha", "Kelvin", "Mwila", "Chilufya",
    "Lombe", "Tapiwa", "Mercy", "Patrick", "Zoe",
  ];
  const lastNames = [
    "Tembo", "Zimba", "Mwanza", "Sakala", "Lungu",
    "Mulenga", "Kabwe", "Chisanga", "Mbewe", "Sichone",
  ];

  const existingCount = await prisma.customer.count({ where: { companyId: company.id } });
  if (existingCount === 0) {
    const customersData = Array.from({ length: 50 }, (_, index) => {
      const area = areas[index % areas.length];
      const isBusiness = index % 5 === 0;
      const first = firstNames[index % firstNames.length];
      const last = lastNames[Math.floor(index / 5) % lastNames.length];
      const suffix = String(index + 1).padStart(2, "0");

      return {
        companyId: company.id,
        areaId: area.id,
        name: isBusiness ? `${last} Enterprises ${suffix}` : `${first} ${last}`,
        whatsappNumber: `+2609700010${suffix}`,
        address: `Plot ${100 + index}, ${area.name} Road, Lusaka`,
        planType: isBusiness ? "BUSINESS" : "HOUSEHOLD",
        isActive: index < 47,
        optedOut: index === 48,
      };
    });

    await prisma.customer.createMany({ data: customersData });
  }

  console.log("Seed complete: 1 company, 3 staff roles, 2 plan rates, 3 areas, and 50 customers.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
