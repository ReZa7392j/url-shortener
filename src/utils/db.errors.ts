export function isDuplicateError(e: unknown): boolean {
    return e instanceof Error && "errorCode" in e && e.errorCode === 1555;
}