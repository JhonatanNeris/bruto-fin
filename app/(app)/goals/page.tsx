import { GoalsClient } from "@/features/goals/components/goals-client";
import { getGoals } from "@/services/finance";
import { fetchAccountsServer } from "@/services/shared-groups";

export default async function GoalsPage() {
    const [goals, accounts] = await Promise.all([
        getGoals(),
        fetchAccountsServer(),
    ]);

    return <GoalsClient initialGoals={goals} accounts={accounts} />;
}
