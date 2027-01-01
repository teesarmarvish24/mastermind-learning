import type { Metadata } from "next";
import MeshTool from "@/components/tools/MeshTool";
import ToolPage from "@/components/tools/ToolPage";

export const metadata: Metadata = { title: "Mesh check", description: "Run the same model on three meshes and see how far the finest result may be from the true one.", alternates: { canonical: "/simulation-mastery/mesh-check" } };

export default function Page() {
  return (
    <ToolPage back={["/simulation-mastery", "Simulation Mastery"]} title="Mesh check" text="Run the same model on three meshes and see how far the finest result may be from the true one." how={[
      "This is the grid convergence index, from the procedure by Celik and others in the Journal of Fluids Engineering (2008). The numbers shown first are the worked example in that paper.",
      "It measures error from the mesh only. Wrong loads, materials or boundary conditions can give a well converged wrong answer.",
    ]}>
      <MeshTool />
    </ToolPage>
  );
}
