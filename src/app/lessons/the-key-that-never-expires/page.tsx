import type { Metadata } from "next";
import { Story } from "@/components/Story";

export const metadata: Metadata = {
  title: "The Key That Never Expires · Make Security Simple",
  description: "A visual lesson on long-lived vs short-lived cloud credentials.",
};

export default function Page() {
  return <Story />;
}
