import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Play a piece — Mozart Teacher",
  description:
    "Play Ode to Joy and Hot Cross Buns on your own piano in wait mode: the music stops at each note until you find it.",
};

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return children;
}
