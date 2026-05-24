export type MoneyData = {
    id: number;
    type: number; // 1 = income, 0 = expense
    amount: number;
    date_time: string;
    spent_on: string;
    descriptions: string;
    username_id: number | null;
};

export type MoneyUser = {
    id: number;
    username: string | null;
    password: string | null;
    email: string | null;
    created_at: string | null;
    updated_at: string | null;
    fname: string | null;
    lname: string | null;
};