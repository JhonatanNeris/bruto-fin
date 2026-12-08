import { SettingsClient } from "@/features/settings/components/settings-client";
import { getCurrentUserProfile } from "@/services/finance";

export default async function SettingsPage() {
    const profile = await getCurrentUserProfile();
    return <SettingsClient initialProfile={profile} />;
}
