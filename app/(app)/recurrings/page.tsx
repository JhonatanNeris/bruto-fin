import { RecurringsClient } from "@/features/recurrings/components/recurrings-client";
import { getCategories, getRecurrings } from "@/services/finance";
import { fetchAccountsServer } from "@/services/shared-groups";

export default async function RecurringsPage() {
    const [recurrings, accounts, categories] = await Promise.all([
        getRecurrings(false),
        fetchAccountsServer(),
        getCategories(false),
    ]);

    return (
        <RecurringsClient
            initialRecurrings={recurrings}
            accounts={accounts}
            categories={categories}
        />
    );
}
