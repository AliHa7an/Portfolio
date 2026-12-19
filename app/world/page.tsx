import type { Metadata } from "next";
import World from "./World";

export const metadata: Metadata = {
  title: "Ali Hassan — a 3D walk through his work",
  description:
    "Walk a torch-lit hall through Ali Hassan's skills, AI agents, workflows, services, experience and shipped products. His avatar talks you through it.",
};

export default function Page() {
  return <World />;
}
