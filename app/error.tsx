"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap py-20 lg:py-32">
      <h1 className="title-page">This page did not load</h1>
      <p className="text-lg mt-4 max-w-[34rem]">Something went wrong on our side or with the connection. Nothing you saved has been lost.</p>
      <button type="button" onClick={reset} className="btn btn-navy focus-ring mt-8">Try again</button>
    </div>
  );
}
