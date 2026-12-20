import type { Metadata } from "next";
import World from "./World";

export const metadata: Metadata = {
  alternates: {canonical:"/world"},
  title: "Ali Hassan — a 3D walk through his work",
  description:
    "Explore Ali Hassan’s interactive digital studio: AI agents, workflows, mobile apps, e-commerce services, app publishing, experience and shipped products.",
};

export default function Page() {
  return <World />;
}
