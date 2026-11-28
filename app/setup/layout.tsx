import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Audio setup — Mozart Teacher",
  description:
    "Check that the app can hear your piano through the microphone, see live pitch detection, and troubleshoot quiet or misread notes.",
};

export default function SetupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
