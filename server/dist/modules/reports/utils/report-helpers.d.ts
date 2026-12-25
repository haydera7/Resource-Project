export declare const ADDIS_TIMEZONE = "Africa/Addis_Ababa";
export interface AddisDateBounds {
    fromDateKey: string;
    toDateKey: string;
    fromUtc: Date;
    toUtc: Date;
}
export interface TimeseriesDayRow {
    date: string;
    submissions: number;
    approved: number;
    rejected: number;
    approvedAmount: string;
}
export declare function formatDateKeyInAddis(date: Date): string;
export declare function parseAddisDayStart(dateKey: string): Date;
export declare function parseAddisDayEnd(dateKey: string): Date;
export declare function resolveOptionalAddisRange(from?: string, to?: string): {
    fromUtc?: Date;
    toUtc?: Date;
};
export declare function resolveBoundedTimeseriesRange(from?: string, to?: string, maxDays?: number): AddisDateBounds;
export declare function sumDecimalStrings(values: readonly string[]): string;
export declare function fillTimeseriesDays(fromDateKey: string, toDateKey: string, rows: readonly TimeseriesDayRow[]): TimeseriesDayRow[];
