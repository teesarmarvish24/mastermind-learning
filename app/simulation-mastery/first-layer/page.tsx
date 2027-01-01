import type { Metadata } from "next";
import LayerTool from "@/components/tools/LayerTool";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "First mesh layer calculator", description: "First layer height for a target y+, Reynolds number, boundary layer thickness and number of layers for CFD meshes.", alternates: { canonical: "/simulation-mastery/first-layer" } };

export default function Page() {
  return (
    <ToolPage back={["/simulation-mastery","Simulation Mastery"]} title="First mesh layer calculator" text="The height to give the first mesh layer at a wall, so your turbulence model gets the y+ it needs." how={[
      "Friction at the wall is estimated from turbulent flow over a flat plate, Cf = 0.026 ÷ Re^(1/7). That gives the friction speed, and from it the wall distance for your y+. Boundary layer thickness is 0.38 L ÷ Re^(1/5).",
      "Your part is not a flat plate, so this is a starting point. Run the simulation, look at the real y+ on the wall, and adjust the mesh.",
    ]}>
      <LayerTool />
    </ToolPage>
  );
}
