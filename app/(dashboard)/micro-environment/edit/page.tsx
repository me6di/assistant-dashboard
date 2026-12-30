import { redirect } from "next/navigation";

export default function EditMicroEnvironmentPage() {
  redirect("/micro-environment?mode=edit");
}
