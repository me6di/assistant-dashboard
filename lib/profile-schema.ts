import { z } from "zod";

const nameText = (required: string, tooLong: string) =>
  z.string().trim().min(1, required).max(160, tooLong);

const noteText = z
  .string()
  .trim()
  .max(2000, "این متن نباید بیشتر از ۲۰۰۰ نویسه باشد.");

const score = z
  .number()
  .int("امتیاز باید عدد صحیح باشد.")
  .min(1, "حداقل امتیاز ۱ است.")
  .max(5, "حداکثر امتیاز ۵ است.");

export const companyProfileSchema = z.object({
  name: nameText(
    "نام کسب‌وکار را وارد کنید.",
    "نام کسب‌وکار نباید بیشتر از ۱۶۰ نویسه باشد.",
  ),
  industry: nameText("صنعت را وارد کنید.", "صنعت نباید بیشتر از ۱۶۰ نویسه باشد."),
  political: noteText,
  economic: noteText,
  social: noteText,
  technological: noteText,
  environmental: noteText,
  legal: noteText,
  rivalry: score,
  newEntrantsThreat: score,
  substitutesThreat: score,
  buyerPower: score,
  supplierPower: score,
  product: noteText,
  price: noteText,
  place: noteText,
  promotion: noteText,
  people: noteText,
  process: noteText,
  physicalEvidence: noteText,
});

export type CompanyProfileInput = z.infer<typeof companyProfileSchema>;

export type PestelInput = {
  political: string;
  economic: string;
  social: string;
  technological: string;
  environmental: string;
  legal: string;
};

export type PorterInput = {
  rivalry: number;
  newEntrantsThreat: number;
  substitutesThreat: number;
  buyerPower: number;
  supplierPower: number;
};

export type MarketingMixInput = {
  product: string;
  price: string;
  place: string;
  promotion: string;
  people: string;
  process: string;
  physicalEvidence: string;
};

export type BusinessProfile = {
  name: string;
  industry: string;
  pestel: PestelInput | null;
  porter: PorterInput | null;
  mix: MarketingMixInput | null;
  createdAt: string | null;
};

export const emptyProfileForm = (): CompanyProfileInput => ({
  name: "",
  industry: "",
  political: "",
  economic: "",
  social: "",
  technological: "",
  environmental: "",
  legal: "",
  rivalry: 3,
  newEntrantsThreat: 3,
  substitutesThreat: 3,
  buyerPower: 3,
  supplierPower: 3,
  product: "",
  price: "",
  place: "",
  promotion: "",
  people: "",
  process: "",
  physicalEvidence: "",
});

export function profileToForm(profile: BusinessProfile | null): CompanyProfileInput {
  const empty = emptyProfileForm();
  if (!profile) return empty;
  return {
    ...empty,
    name: profile.name,
    industry: profile.industry,
    political: profile.pestel?.political ?? "",
    economic: profile.pestel?.economic ?? "",
    social: profile.pestel?.social ?? "",
    technological: profile.pestel?.technological ?? "",
    environmental: profile.pestel?.environmental ?? "",
    legal: profile.pestel?.legal ?? "",
    rivalry: profile.porter?.rivalry ?? 3,
    newEntrantsThreat: profile.porter?.newEntrantsThreat ?? 3,
    substitutesThreat: profile.porter?.substitutesThreat ?? 3,
    buyerPower: profile.porter?.buyerPower ?? 3,
    supplierPower: profile.porter?.supplierPower ?? 3,
    product: profile.mix?.product ?? "",
    price: profile.mix?.price ?? "",
    place: profile.mix?.place ?? "",
    promotion: profile.mix?.promotion ?? "",
    people: profile.mix?.people ?? "",
    process: profile.mix?.process ?? "",
    physicalEvidence: profile.mix?.physicalEvidence ?? "",
  };
}
