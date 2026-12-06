import type { Metadata } from "next";
import World from "./World";

export const metadata: Metadata = {
  title: "Ali Hassan — a walk through my work",
  description: "An interactive 3D walk through Ali Hassan's skills and the kinds of AI and web systems he builds.",
};

export default function Page() {
  return <World />;
}
