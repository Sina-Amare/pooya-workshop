import { redirect } from "next/navigation";

/* The works list is the admin's front page: it is what is used most. */
export default function AdminHome() {
  redirect("/admin/projects");
}
