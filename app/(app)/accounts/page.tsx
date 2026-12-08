import { AccountsClient } from "@/features/accounts/components/accounts-client";
import { fetchAccountsServer } from "@/services/shared-groups";

export default async function AccountsPage() {
    const accounts = await fetchAccountsServer();

    return <AccountsClient initialAccounts={accounts} />;
}
