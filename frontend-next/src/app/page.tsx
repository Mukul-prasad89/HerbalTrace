import { redirect } from "next/navigation";

export default function HomeRedirect() {
  // Always show the auth screen first
  redirect("/login");
}
