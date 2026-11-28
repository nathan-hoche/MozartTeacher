import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Read notes — Mozart Teacher",
  description:
    "A sight-reading drill that listens to your piano: notes appear on the staff, you play them, and the app tracks accuracy and reaction time per note.",
};

export default function ReadingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
