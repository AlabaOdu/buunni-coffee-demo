"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { segmentLabel, type Segment } from "@/lib/data";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const segments = Object.keys(segmentLabel) as Segment[];

const field =
  "w-full rounded-lg border border-line-strong bg-cream px-3 py-2 text-espresso outline-none focus:border-amber";

export default function ApplyPage() {
  const { submitApplication } = useStore();
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({
    businessName: "",
    segment: "cafe" as Segment,
    city: "",
    contactName: "",
    email: "",
    phone: "",
    monthlyLbs: 40,
    message: "",
  });

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    submitApplication(form);
    setDone(true);
  }

  if (done) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-6 py-16">
        <Card className="rise p-8">
          <p className="eyebrow mb-2">Application received</p>
          <h1 className="font-display text-3xl text-espresso">
            Thanks, {form.contactName.split(" ")[0] || "we will be in touch"}.
          </h1>
          <p className="mt-3 text-bark">
            Your wholesale application for {form.businessName} is in front of the
            Buunni team. No more phone tag. You will hear back with pricing once
            it is approved.
          </p>
          <div className="mt-6 flex gap-2">
            <Link href="/">
              <Button variant="ghost">Back to sign in</Button>
            </Link>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-xl px-6 py-14">
      <Link href="/" className="text-sm text-amber-dark hover:underline">
        ← Sign in
      </Link>
      <div className="mt-4">
        <p className="eyebrow mb-2">Buunni Coffee · Wholesale</p>
        <h1 className="font-display text-3xl text-espresso md:text-4xl">
          Apply for a wholesale account
        </h1>
        <p className="mt-3 text-bark">
          Tell us about your business. This replaces the back-and-forth of the
          inquiry form, email, and phone calls. The Buunni team reviews it and
          sets your negotiated pricing.
        </p>
      </div>

      <Card as="form" onSubmit={submit} className="mt-8 space-y-5 p-6">
        <div>
          <label className="eyebrow mb-1 block">Business name</label>
          <input
            required
            className={field}
            value={form.businessName}
            onChange={(e) => set("businessName", e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="eyebrow mb-1 block">Type</label>
            <select
              className={field}
              value={form.segment}
              onChange={(e) => set("segment", e.target.value as Segment)}
            >
              {segments.map((s) => (
                <option key={s} value={s}>
                  {segmentLabel[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="eyebrow mb-1 block">City</label>
            <input
              required
              className={field}
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="eyebrow mb-1 block">Contact name</label>
            <input
              required
              className={field}
              value={form.contactName}
              onChange={(e) => set("contactName", e.target.value)}
            />
          </div>
          <div>
            <label className="eyebrow mb-1 block">Estimated lbs / month</label>
            <input
              type="number"
              min={1}
              className={field}
              value={form.monthlyLbs}
              onChange={(e) => set("monthlyLbs", Number(e.target.value))}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="eyebrow mb-1 block">Email</label>
            <input
              type="email"
              required
              className={field}
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </div>
          <div>
            <label className="eyebrow mb-1 block">Phone</label>
            <input
              className={field}
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="eyebrow mb-1 block">What are you looking for?</label>
          <textarea
            rows={3}
            className={field}
            value={form.message}
            onChange={(e) => set("message", e.target.value)}
          />
        </div>

        <Button type="submit" className="w-full" size="md">
          Submit application
        </Button>
      </Card>
    </main>
  );
}
