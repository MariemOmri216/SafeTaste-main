const STATUS_LABELS: Record<string, string> = {
  POTENTIAL_ALLERGEN_MATCH: "Potential match in estimates",
  NO_POTENTIAL_MATCH: "No match in estimates",
  NO_INGREDIENT_ESTIMATE: "No ingredient estimate",
  UNIDENTIFIED: "Not identified",
  SAFE: "No sample match",
  CAUTION: "Sample needs review",
  DANGER: "Sample match",
};

export function getScanStatusLabel(status: string | null | undefined): string {
  if (!status) return "Review";
  return STATUS_LABELS[status] ?? status;
}
