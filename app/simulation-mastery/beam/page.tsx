import type { Metadata } from "next";
import BeamTool from "@/components/tools/BeamTool";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "Beam calculator", description: "Deflection, bending moment, stress and safety factor for simply supported, cantilever and fixed beams.", alternates: { canonical: "/simulation-mastery/beam" } };

export default function Page() {
  return (
    <ToolPage back={["/simulation-mastery","Simulation Mastery"]} title="Beam calculator" text="Deflection, bending moment, stress and safety factor. Use it to check a simulation before you trust it." how={[
      "These are the Euler-Bernoulli beam formulas: a straight beam, the same section all along, small deflections, and a material that springs back. One load sits at the middle, or at the free end of a cantilever.",
      "The beam’s own weight, shear, buckling and stress around holes are left out. Material values are typical ones. For study only: have a qualified engineer check anything that will be built.",
    ]}>
      <BeamTool />
    </ToolPage>
  );
}
