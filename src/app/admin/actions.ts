"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  endAdminSession,
  loginLocked,
  passwordMatches,
  recordFailedLogin,
  requireAdmin,
  startAdminSession,
} from "@/lib/admin-auth";
import { releasePack } from "@/lib/topics";
import {
  addEnquiryNote,
  deleteEnquiry,
  setEnquiryStatus,
} from "@/lib/enquiries";

export interface LoginState {
  error: string;
}

export async function login(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (loginLocked())
    return { error: "Too many attempts. Please wait ten minutes." };
  const password = formData.get("password");
  if (typeof password !== "string" || !passwordMatches(password)) {
    recordFailedLogin();
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { error: "That password isn’t right." };
  }
  await startAdminSession();
  redirect("/admin");
}

export async function logout() {
  await endAdminSession();
  redirect("/admin/login");
}

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

export async function updateStatus(formData: FormData) {
  await requireAdmin();
  const reference = text(formData, "reference");
  await setEnquiryStatus(reference, text(formData, "status"));
  revalidatePath(`/admin/${reference}`);
  revalidatePath("/admin");
}

export async function addNote(formData: FormData) {
  await requireAdmin();
  const reference = text(formData, "reference");
  await addEnquiryNote(reference, text(formData, "note"));
  revalidatePath(`/admin/${reference}`);
}

export async function removeEnquiry(formData: FormData) {
  await requireAdmin();
  await deleteEnquiry(text(formData, "reference"));
  revalidatePath("/admin");
  redirect("/admin");
}

export async function releaseTopicPack(formData: FormData) {
  await requireAdmin();
  const id = Number(text(formData, "id"));
  if (Number.isInteger(id)) await releasePack(id);
  revalidatePath("/admin/topics");
  revalidatePath("/final-year-projects");
}
