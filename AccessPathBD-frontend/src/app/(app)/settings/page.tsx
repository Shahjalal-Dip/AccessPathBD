import type { Metadata } from "next";
import { ChangePasswordForm, SettingsForm } from "@/components/AccountForms";
import { Card, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/server/api";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage() {
  const user = await requireUser(undefined, "/settings");
  return (
    <>
      <PageHeader title="Account Settings" subtitle="Manage your profile, preferences and account security." />
      <SettingsForm key={user.id + user.textSize + user.preferredLanguage} user={user} />
      <h2 className="mb-3 mt-8 text-lg font-bold">Security</h2>
      <Card className="space-y-5 p-5">
        <div><p className="text-sm font-semibold">Password</p><p className="mb-3 text-xs text-muted">Use a password you do not use anywhere else.</p><ChangePasswordForm /></div>
        <div className="border-t border-line pt-4 text-sm"><p className="font-semibold">Current session</p><p className="text-xs text-muted">You are signed in on this device. Use Logout in the menu to end the session.</p></div>
      </Card>
    </>
  );
}
