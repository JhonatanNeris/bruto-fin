import Link from "next/link";
import {
    ArrowLeftRight,
    ArrowRight,
    Scale,
    TrendingDown,
    TrendingUp,
    Users,
    Wallet,
} from "lucide-react";
import PageHeader from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { OverviewChart } from "@/components/overview-chart";
import { RecentTransactions } from "@/components/recent-transactions";
import { SafeToSpendCard } from "@/components/safe-to-spend-card";
import { OnboardingWizard } from "@/features/onboarding/components/onboarding-wizard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import {
    GetReports,
    getCurrentUserProfile,
    getMonthlyEvolution,
    getOnboardingStatus,
    getSafeToSpend,
} from "@/services/finance";
import {
    fetchRealCostReportServer,
    fetchSharedOverviewServer,
} from "@/services/shared-groups";

export default async function DashboardPage() {
    const [
        report,
        evolution,
        sharedOverview,
        realCost,
        safeToSpend,
        onboardingStatus,
        userProfile,
    ] = await Promise.all([
        GetReports(),
        getMonthlyEvolution(6),
        fetchSharedOverviewServer(),
        fetchRealCostReportServer(),
        getSafeToSpend(),
        getOnboardingStatus(),
        getCurrentUserProfile(),
    ]);

    const totalIncome = report?.monthlyIncome ?? 0;
    const totalExpenses = report?.monthlyExpense ?? 0;
    const balance = report?.monthlyBalance ?? 0;
    const transactionsCount = report?.transactionsCount ?? 0;

    return (
        <div className="flex flex-col gap-8 p-4 md:p-6">
            <PageHeader title="Dashboard" />

            <OnboardingWizard
                status={onboardingStatus}
                userId={userProfile?.id}
                userName={userProfile?.name}
            />

            {!onboardingStatus.needsOnboarding && (
                <SafeToSpendCard data={safeToSpend} />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Saldo"
                    value={formatCurrency(balance)}
                    icon={Wallet}
                    description="Saldo total de receitas e despesas"
                />
                <StatCard
                    title="Receitas"
                    value={formatCurrency(totalIncome)}
                    icon={TrendingUp}
                    description="Receitas totais registradas"
                />
                <StatCard
                    title="Despesas"
                    value={formatCurrency(totalExpenses)}
                    icon={TrendingDown}
                    description="Despesas totais registradas"
                />
                <StatCard
                    title="Transações"
                    value={transactionsCount.toString()}
                    icon={ArrowLeftRight}
                    description="Número total de transações este mês"
                />
            </div>

            {(sharedOverview || realCost) && (
                <Card>
                    <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Users className="h-4 w-4" />
                                Contas Compartilhadas &amp; Custo Real
                                {sharedOverview &&
                                    sharedOverview.pendingActionsCount > 0 && (
                                        <Badge variant="destructive">
                                            {sharedOverview.pendingActionsCount}{" "}
                                            pendência(s)
                                        </Badge>
                                    )}
                            </CardTitle>
                            <CardDescription>
                                Visão consolidada dos seus grupos de casal/família e sua parcela real nos gastos do mês.
                            </CardDescription>
                        </div>
                        <Button asChild size="sm" variant="outline">
                            <Link href="/groups">
                                Abrir Grupos
                                <ArrowRight className="ml-1.5 h-4 w-4" />
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="space-y-1 rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    A receber em grupos
                                </p>
                                <p className="text-lg font-bold text-emerald-600 tabular-nums">
                                    {formatCurrency(
                                        sharedOverview?.totalReceivableDueCents ?? 0
                                    )}
                                </p>
                            </div>
                            <div className="space-y-1 rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    A pagar em grupos
                                </p>
                                <p className="text-lg font-bold text-rose-600 tabular-nums">
                                    {formatCurrency(
                                        sharedOverview?.totalPayableDueCents ?? 0
                                    )}
                                </p>
                            </div>
                            <div className="space-y-1 rounded-lg border p-3">
                                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <Scale className="h-3.5 w-3.5" />
                                    Sua cota em compartilhadas (mês)
                                </p>
                                <p className="text-lg font-bold tabular-nums">
                                    {formatCurrency(
                                        realCost?.myShareOfSharedExpensesCents ?? 0
                                    )}
                                </p>
                            </div>
                            <div className="space-y-1 rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    Custo real total (mês)
                                </p>
                                <p className="text-lg font-bold tabular-nums">
                                    {formatCurrency(
                                        realCost?.realTotalCostCents ?? totalExpenses
                                    )}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                <div className="lg:col-span-3">
                    <OverviewChart data={evolution.items} />
                </div>
                <div className="lg:col-span-2">
                    <RecentTransactions />
                </div>
            </div>
        </div>
    );
}
