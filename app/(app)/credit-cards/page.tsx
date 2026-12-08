import { CreditCardsClient } from "@/features/credit-cards/components/credit-cards-client";
import { getCategories, getCreditCards } from "@/services/finance";
import {
    fetchAccountsServer,
    fetchGroupsServer,
} from "@/services/shared-groups";

export default async function CreditCardsPage() {
    const [cards, accounts, categories, groups] = await Promise.all([
        getCreditCards(false),
        fetchAccountsServer(),
        getCategories(false),
        fetchGroupsServer(false),
    ]);

    return (
        <CreditCardsClient
            initialCards={cards}
            accounts={accounts}
            categories={categories}
            groups={groups}
        />
    );
}
