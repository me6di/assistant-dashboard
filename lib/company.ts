import { db } from "@/lib/db";

type Database = typeof db;
type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
type CompanyStore = Database | Transaction;

export async function getCurrentCompany(store: CompanyStore = db) {
  return store.orm.public.Company.select("id")
    .orderBy((row) => row.createdAt.asc())
    .first();
}

export async function getCurrentCompanyWithProfiles() {
  return db.orm.public.Company.select("name", "industry", "createdAt")
    .include("macroProfile", (profile) =>
      profile.select(
        "political",
        "economic",
        "social",
        "technological",
        "environmental",
        "legal",
        "indicators",
      ),
    )
    .include("mesoProfile", (profile) =>
      profile.select(
        "rivalry",
        "newEntrantsThreat",
        "substitutesThreat",
        "buyerPower",
        "supplierPower",
        "indicators",
      ),
    )
    .include("microProfile", (profile) =>
      profile.select(
        "product",
        "price",
        "place",
        "promotion",
        "people",
        "process",
        "physicalEvidence",
        "structuredData",
      ),
    )
    .include("strategyProfile", (profile) => profile.select("structuredData", "updatedAt"))
    .orderBy((row) => row.createdAt.asc())
    .first();
}

export async function upsertCurrentCompany(
  store: CompanyStore,
  input: { name: string; industry: string },
) {
  // The singleton is a unique expression index, which the ORM cannot name in conflictOn.
  const plan = store.raw
    .sql`
      INSERT INTO "Company" ("id", "name", "industry")
      VALUES (${crypto.randomUUID()}, ${input.name}, ${input.industry})
      ON CONFLICT ((true)) DO UPDATE
      SET "name" = EXCLUDED."name",
          "industry" = EXCLUDED."industry"
      RETURNING "id"
    `
    .returnsRow({ id: "pg/text@1" })
    .build();

  const [company] = await store.query(plan);
  if (!company) {
    throw new Error("Company row was not saved.");
  }
  return company;
}
