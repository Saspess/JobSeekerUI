export interface AdminSqlExecuteRequest {
    sql: string;
}

export interface AdminSqlGridResult {
    kind: 'grid';
    columns: string[];
    rows: unknown[][];
}

export interface AdminSqlMessageResult {
    kind: 'message';
    rowsAffected: number;
}

export type AdminSqlResult = AdminSqlGridResult | AdminSqlMessageResult;
