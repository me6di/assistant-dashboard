import { z } from "zod";

import {
  emptyPestelIndicatorsForm,
  emptyPorterIndicatorsForm,
  emptyPorterSummariesForm,
  pestelIndicatorsFormSchema,
  pestelIndicatorsToForm,
  porterIndicatorsFormSchema,
  porterIndicatorsToForm,
  porterSummariesFormSchema,
  porterSummariesToForm,
  type PestelIndicatorsForm,
  type PorterIndicatorsForm,
  type PorterSummariesForm,
  type StoredPestelIndicators,
  type StoredPorterIndicators,
} from "@/lib/strategy-frameworks";

const nameText = (required: string, tooLong: string) =>
  z.string().trim().min(1, required).max(160, tooLong);

const noteText = z
  .string()
  .trim()
  .max(2000, "این متن نباید بیشتر از ۲۰۰۰ نویسه باشد.");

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
  pestelIndicators: pestelIndicatorsFormSchema,
  porterIndicators: porterIndicatorsFormSchema,
  porterSummaries: porterSummariesFormSchema,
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
  indicators: StoredPestelIndicators | null;
};

export type PorterInput = {
  rivalry: number;
  newEntrantsThreat: number;
  substitutesThreat: number;
  buyerPower: number;
  supplierPower: number;
  indicators: StoredPorterIndicators | null;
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
  pestelIndicators: emptyPestelIndicatorsForm(),
  porterIndicators: emptyPorterIndicatorsForm(),
  porterSummaries: emptyPorterSummariesForm(),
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
    pestelIndicators: pestelIndicatorsToForm(profile.pestel?.indicators),
    porterIndicators: porterIndicatorsToForm(profile.porter?.indicators),
    porterSummaries: porterSummariesToForm(profile.porter?.indicators),
    product: profile.mix?.product ?? "",
    price: profile.mix?.price ?? "",
    place: profile.mix?.place ?? "",
    promotion: profile.mix?.promotion ?? "",
    people: profile.mix?.people ?? "",
    process: profile.mix?.process ?? "",
    physicalEvidence: profile.mix?.physicalEvidence ?? "",
  };
}

export type { PestelIndicatorsForm, PorterIndicatorsForm, PorterSummariesForm };
