import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PERRIO } from "@/lib/site-config";
import { getModuleBySlug, modules } from "@/lib/modules-data";
import ModulePracticeForm from "./ModulePracticeForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ModuleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const mod = getModuleBySlug((await params).slug);
  if (!mod) notFound();

  if (!PERRIO.open) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/learning/login");
  }

  const { data: existing } = await supabase
    .from("user_progress")
    .select("*")
    .eq("user_id", user.id)
    .eq("module_slug", mod.slug)
    .maybeSingle();

  const prevModule = modules[mod.number - 1] ?? null;
  const nextModule = modules[mod.number + 1] ?? null;

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12">
      <Link
        href="/learning/modules"
        className="focus-ring link-fade text-sm text-navy-600 mb-6 inline-block"
      >
        &larr; All modules
      </Link>

      <p className="text-navy-600 font-semibold text-sm uppercase tracking-wide mb-2">
        Module {mod.number} &middot; {mod.stage}
      </p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mb-4">
        {mod.title}
      </h1>
      <p className="text-navy-600 leading-relaxed mb-10">{mod.intro}</p>

      <ModulePracticeForm
        moduleSlug={mod.slug}
        practiceTitle={mod.practiceTitle}
        practiceInstructions={mod.practiceInstructions}
        practicePlaceholder={mod.practicePlaceholder}
        concept={mod.concept}
        reflectionPrompt={mod.reflectionPrompt}
        initialPractice={existing?.practice_submission ?? ""}
        initialReflection={existing?.reflection_submission ?? ""}
        initialCompleted={existing?.completed ?? false}
      />

      <div className="mt-12 flex justify-between border-t border-navy-100 pt-6">
        {prevModule ? (
          <Link
            href={`/learning/modules/${prevModule.slug}`}
            className="focus-ring link-fade text-sm text-navy-600"
          >
            &larr; {prevModule.title}
          </Link>
        ) : (
          <span />
        )}
        {nextModule ? (
          <Link
            href={`/learning/modules/${nextModule.slug}`}
            className="focus-ring link-fade text-sm text-navy-600"
          >
            {nextModule.title} &rarr;
          </Link>
        ) : (
          <Link
            href="/learning/portal"
            className="focus-ring link-fade text-sm text-navy-600"
          >
            Back to dashboard &rarr;
          </Link>
        )}
      </div>
    </div>
  );
}
