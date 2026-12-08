import { CategoriesTagsClient } from "@/features/categories/components/categories-tags-client";
import { getCategories, getTags } from "@/services/finance";

export default async function CategoriesPage() {
    const [categories, tags] = await Promise.all([
        getCategories(false),
        getTags(),
    ]);

    return (
        <CategoriesTagsClient
            initialCategories={categories}
            initialTags={tags}
        />
    );
}
