import { redirect } from "next/navigation";

// Topics live inside the Final Year Projects page now.
export default function ProjectTopicsPage() {
  redirect("/final-year-projects#topics");
}
