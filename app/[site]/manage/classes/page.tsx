import type { Metadata } from "next";
import Link from "next/link";
import ActionForm from "@/components/ActionForm";
import AdminNav from "@/components/AdminNav";
import PlanSelect from "@/components/PlanSelect";
import { showTime } from "@/lib/days";
import { loadClasses, loadCourses, teacher } from "@/lib/learning";
import { addAnnouncement, addClass, cancelClass, removeAnnouncement } from "../actions";

export const metadata: Metadata = { title: "Classes and news", robots: { index: false } };

export default async function ClassesPage({ params }: { params: Promise<{ site: string }> }) {
  const { site } = await params, { supabase, subject, home } = await teacher(site, "/classes");
  const courses = await loadCourses(supabase, subject);
  const [classes, news] = await Promise.all([loadClasses(supabase, courses.map((c) => c.id)), supabase.from("announcements").select("id, title, created_at").eq("programme", subject).order("created_at", { ascending: false }).limit(20)]);
  if (news.error) throw new Error("Could not load the announcements", { cause: news.error });
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
      <AdminNav site={site} here="classes" />
      <h1 className="title-big mb-8">Classes and news</h1>
      <div className="space-y-8">
        <section className="panel">
          <h2 className="title-mid mb-3">Live classes</h2>
          <ul className="divide-y divide-navy-200 mb-8">
            {classes.map((c) => <li key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-x-4"><span className="min-w-0 break-words"><span className="font-semibold">{showTime(c.starts_at)}</span> {c.title} <span className="text-navy-700">({courses.find((x) => x.id === c.course_id)?.title}, {c.minutes} minutes)</span></span>{c.cancelled ? <span className="text-navy-700 py-2">Cancelled</span> : <ActionForm action={cancelClass} label="Cancel class" quiet><input type="hidden" name="id" value={c.id} /></ActionForm>}</li>)}
            {!classes.length && <li className="py-3">No classes are planned.</li>}
          </ul>
          {courses.length ? (
            <ActionForm action={addClass} label="Add class" clear className="grid sm:grid-cols-2 gap-5 [&>button]:justify-self-start">
              <label className="label">Course<select name="course_id" required className="field">{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label>
              <label className="label">Class title<input name="title" required maxLength={160} className="field" /></label>
              <label className="label">Starts (Lagos time)<input name="starts_at" type="datetime-local" required className="field" /></label>
              <label className="label">Minutes<input name="minutes" type="number" min={10} max={480} defaultValue={60} required className="field" /></label>
              <label className="label">Meeting link (Zoom, Google Meet or Teams)<input name="join_url" type="url" required maxLength={500} placeholder="https://" className="field" /></label>
              <PlanSelect name="plan" label="Who can join" value="basic" />
            </ActionForm>
          ) : <p><Link href={`${home}/courses`} className="focus-ring plain-link">Create a course first</Link>, then you can plan its classes.</p>}
        </section>
        <section className="panel">
          <h2 className="title-mid mb-3">Announcements</h2>
          <ul className="divide-y divide-navy-200 mb-8">
            {news.data.map((n) => <li key={n.id} className="py-2 flex flex-wrap items-center justify-between gap-x-4"><span className="min-w-0 break-words">{n.title} <span className="text-navy-700">{showTime(n.created_at)}</span></span><ActionForm action={removeAnnouncement} label="Remove" quiet><input type="hidden" name="id" value={n.id} /></ActionForm></li>)}
            {!news.data.length && <li className="py-3">Nothing posted yet.</li>}
          </ul>
          <ActionForm action={addAnnouncement} label="Post to all students" clear className="space-y-5"><input type="hidden" name="programme" value={subject} /><label className="label">Title<input name="title" required maxLength={160} className="field" /></label><label className="label">Message (optional)<textarea name="body" rows={3} maxLength={2000} className="field" /></label></ActionForm>
        </section>
      </div>
    </div>
  );
}
