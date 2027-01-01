import { expect, it } from "vitest";
import { verticalForPath } from "@/lib/verticals";

it.each([
  ["/", undefined], ["/about", undefined], ["/learning-other", undefined],
  ["/learning", "Learning"], ["/dashboard", "Learning"], ["/modules/encoding", "Learning"],
  ["/scaleup", "ScaleUp"], ["/simulation-mastery", "Simulation Mastery"],
])("%s belongs to %s", (path, label) => expect(verticalForPath(path)?.label).toBe(label));
