import { cookies } from "next/headers";
import { InviteAcceptClient } from "@/features/groups/components/invite-accept-client";
import { fetchInvitationPreviewServer } from "@/services/shared-groups";

export default async function InvitePage({
    params,
}: {
    params: Promise<{ token: string }>;
}) {
    const { token } = await params;
    const cookieStore = await cookies();
    const cookieName = process.env.JWT_COOKIE_NAME ?? "bf_token";
    const isAuthenticated = Boolean(cookieStore.get(cookieName)?.value);

    const preview = await fetchInvitationPreviewServer(token);

    return (
        <InviteAcceptClient
            token={token}
            preview={preview}
            isAuthenticated={isAuthenticated}
        />
    );
}
