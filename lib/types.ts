export type Transaction = {
    id: number;
    description: string;
    accountId: number;
    type: TransactionType;
    category: Category | null;
    amountCents: number;
    date: Date;
    transferGroupId: string | null;
};

export type Category = {
    id: string;
    name: string;
    type: CategoryType;
    color: string;
};

export enum TransactionType {
    Expense = 0,    // Saída / Gasto
    Income = 1,     // Entrada / Receita
    TransferOut = 2,// Saída de transferência
    TransferIn = 3  // Entrada de transferência
}

export enum CategoryType {
    Expense = 0,    // Saída / Gasto
    Income = 1,     // Entrada / Receita    
}


