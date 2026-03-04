import {
    ArrowLeftRight,
    TrendingDown,
    TrendingUp,
    Wallet,
} from "lucide-react";
import PageHeader from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { OverviewChart } from "@/components/overview-chart";
import { RecentTransactions } from "@/components/recent-transactions";
import { formatCurrency } from "@/lib/utils";
import { GetReports } from "@/app/api/reports/route";

type ReportsResponse = {
    period: {
        month: number;
        year: number;
    }
    transactionsCount: number;
    monthlyIncome: number;
    monthlyExpense: number;
    monthlyBalance: number;
    totalNetWorth: number;        
}

export default async function DashboardPage() {

    const report: ReportsResponse = await GetReports();

    const totalIncome = report.monthlyIncome;
       
    const totalExpenses = report.monthlyExpense;
        
    const balance = report.monthlyBalance;

    return (
        <div className="flex flex-col gap-8 p-4 md:p-6">
            <PageHeader title="Dashboard" />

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
                    value={report.transactionsCount.toString()}
                    icon={ArrowLeftRight}
                    description="Número total de transações este mês"
                />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                <div className="lg:col-span-3">
                    <OverviewChart />
                </div>
                <div className="lg:col-span-2">
                    <RecentTransactions />
                </div>
            </div>
        </div>
    );
}
