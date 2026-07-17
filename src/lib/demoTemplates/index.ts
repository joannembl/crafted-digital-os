// Demo template system — categorizes prospects and routes to the right template
import type { TemplateInput } from "./restaurantCafe";
import { generate as restaurantCafe } from "./restaurantCafe";
import { generate as salonBarber } from "./salonBarber";
import { generate as autoContractor } from "./autoContractor";
import { generate as defaultTemplate } from "./default";

export type { TemplateInput };

export interface DemoResult {
  html: string;
  css: string;
  summary: string;
}

export function categorizeBusiness(input: TemplateInput): "restaurantCafe" | "salonBarber" | "autoContractor" | "default" {
  const haystack = [
    input.category,
    input.business_name,
    input.business_context,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    /cafe|coffee|tea|bakery|restaurant|food|taco|pizza|bar\b|grill|kitchen|diner|bistro|boba/i.test(
      haystack
    )
  ) {
    return "restaurantCafe";
  }

  if (
    /salon|barber|beauty|lash|brow|spa|nail|hair|skin|stylist/i.test(haystack)
  ) {
    return "salonBarber";
  }

  if (
    /auto|car|garage|mechanic|repair|tire|motor|transmission|brake|tint|wrap|contractor|build|reno|landscap|lawn|garden|construction|roof|plumb|electric/i.test(
      haystack
    )
  ) {
    return "autoContractor";
  }

  return "default";
}

export function generateDemo(input: TemplateInput): DemoResult {
  const category = categorizeBusiness(input);

  switch (category) {
    case "restaurantCafe":
      return restaurantCafe(input);
    case "salonBarber":
      return salonBarber(input);
    case "autoContractor":
      return autoContractor(input);
    default:
      return defaultTemplate(input);
  }
}
