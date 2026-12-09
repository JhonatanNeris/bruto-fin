import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
    return (
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-4 md:p-6 lg:gap-7">
            {/* Header editorial + controles */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-3.5 w-36" />
                    <Skeleton className="h-8 w-56" />
                    <Skeleton className="h-4 w-80 max-w-full" />
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-48 rounded-lg" />
                    <Skeleton className="h-9 w-32 rounded-lg" />
                </div>
            </div>

            {/* Camada 1: Hero Bento (7 + 5) */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="flex flex-col justify-between gap-5 rounded-2xl border bg-card p-5 sm:p-6 lg:col-span-7">
                    <div className="flex items-center justify-between gap-3">
                        <div className="space-y-2">
                            <div className="flex gap-2">
                                <Skeleton className="h-5 w-24 rounded-full" />
                                <Skeleton className="h-5 w-32" />
                            </div>
                            <Skeleton className="h-4 w-56" />
                        </div>
                        <Skeleton className="h-8 w-32 rounded-lg" />
                    </div>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="space-y-2">
                            <Skeleton className="h-11 w-48" />
                            <Skeleton className="h-3.5 w-72 max-w-full" />
                        </div>
                        <div className="flex gap-5">
                            <div className="space-y-1.5">
                                <Skeleton className="h-3 w-20" />
                                <Skeleton className="h-5 w-24" />
                            </div>
                            <div className="space-y-1.5">
                                <Skeleton className="h-3 w-24" />
                                <Skeleton className="h-5 w-24" />
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <Skeleton className="h-3 w-24" />
                            <Skeleton className="h-3 w-44" />
                        </div>
                        <Skeleton className="h-2.5 w-full rounded-full" />
                    </div>
                </div>

                <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-5 sm:p-6 lg:col-span-5">
                    <div className="flex items-start justify-between">
                        <div className="space-y-2">
                            <Skeleton className="h-3.5 w-32" />
                            <Skeleton className="h-9 w-44" />
                            <Skeleton className="h-3.5 w-48" />
                        </div>
                        <Skeleton className="h-7 w-20 rounded-lg" />
                    </div>
                    <div className="space-y-2.5 border-y py-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="flex justify-between">
                                <Skeleton className="h-3.5 w-36" />
                                <Skeleton className="h-3.5 w-20" />
                            </div>
                        ))}
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="space-y-1.5">
                            <Skeleton className="h-3.5 w-36" />
                            <Skeleton className="h-3 w-28" />
                        </div>
                        <Skeleton className="h-7 w-28 rounded-full" />
                    </div>
                </div>
            </div>

            {/* Camada 2: 4 KPIs */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div
                        key={i}
                        className="space-y-3 rounded-xl border bg-card p-4"
                    >
                        <div className="flex items-center justify-between">
                            <Skeleton className="h-4 w-28" />
                            <Skeleton className="h-5 w-14 rounded-full" />
                        </div>
                        <Skeleton className="h-8 w-36" />
                        <Skeleton className="h-3.5 w-44" />
                    </div>
                ))}
            </div>

            {/* Camada 3: Gráfico + Categorias */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6 lg:col-span-7">
                    <div className="flex justify-between">
                        <div className="space-y-1.5">
                            <Skeleton className="h-5 w-44" />
                            <Skeleton className="h-3.5 w-64" />
                        </div>
                        <Skeleton className="h-8 w-24 rounded-lg" />
                    </div>
                    <Skeleton className="h-10 w-full rounded-xl" />
                    <Skeleton className="h-[260px] w-full rounded-xl" />
                </div>

                <div className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6 lg:col-span-5">
                    <div className="flex justify-between">
                        <div className="space-y-1.5">
                            <Skeleton className="h-5 w-44" />
                            <Skeleton className="h-3.5 w-52" />
                        </div>
                        <Skeleton className="h-8 w-24 rounded-lg" />
                    </div>
                    <div className="space-y-4">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className="space-y-2">
                                <div className="flex justify-between">
                                    <Skeleton className="h-3.5 w-28" />
                                    <Skeleton className="h-3.5 w-24" />
                                </div>
                                <Skeleton className="h-2 w-full rounded-full" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Camada 4: Radar Acionável (3 cols) */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div
                        key={i}
                        className="space-y-3.5 rounded-2xl border bg-card p-5"
                    >
                        <div className="flex justify-between">
                            <div className="space-y-1.5">
                                <Skeleton className="h-4 w-36" />
                                <Skeleton className="h-3 w-44" />
                            </div>
                            <Skeleton className="h-7 w-20" />
                        </div>
                        <div className="space-y-2.5">
                            {Array.from({ length: 4 }).map((__, j) => (
                                <Skeleton
                                    key={j}
                                    className="h-12 w-full rounded-xl"
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
