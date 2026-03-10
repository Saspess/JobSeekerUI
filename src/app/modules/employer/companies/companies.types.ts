export interface Company {
    id: number;
    name: string;
    description?: string | null;
    website?: string | null;
}

export interface CreateCompanyRequest {
    name: string;
    description?: string | null;
    website?: string | null;
}

