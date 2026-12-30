export function isEditMode(mode: string | string[] | undefined): boolean {
  if (Array.isArray(mode)) return mode.includes("edit");
  return mode === "edit";
}
