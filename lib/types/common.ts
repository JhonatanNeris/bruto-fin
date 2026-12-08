export type UserProfile = {
    id: string;
    name: string;
    email: string;
};

export enum RecurrenceFrequency {
    Weekly = 0,
    Monthly = 1,
    Yearly = 2,
}

export enum GoalStatus {
    InProgress = 0,
    Completed = 1,
    Cancelled = 2,
}
