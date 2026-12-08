import { GroupsHubClient } from "@/features/groups/components/groups-hub-client";
import {
    fetchAccountsServer,
    fetchGroupsServer,
    fetchPendingActionsServer,
} from "@/services/shared-groups";

export default async function GroupsPage() {
    const [groups, pending, accounts] = await Promise.all([
        fetchGroupsServer(false),
        fetchPendingActionsServer(),
        fetchAccountsServer(),
    ]);

    return (
        <GroupsHubClient
            initialGroups={groups}
            initialPending={pending}
            accounts={accounts}
        />
    );
}
