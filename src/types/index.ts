

export interface Product {
    id: string;
    name: string;
    bank: string;
    type: string;
    rate_apr: number | string;
    min_income: number;
    min_credit_score: number;
    tenure_min_months: number;
    tenure_max_months: number;
    processing_fee_pct: number | string;
    prepayment_allowed: boolean;
    disbursal_speed: string;
    docs_level: string;
    summary: string | null;
    faq?: Array<{ question: string; answer: string }> | null;
    terms?: Record<string, unknown> | null;
}

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface User {
    id: string;
    email: string;
    display_name: string | null;
    role: string;
}
