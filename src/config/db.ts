import { DatabaseSync, type StatementSync } from "node:sqlite";

type Link = {
    code: string;
    url: string;
    createdAt: string;
}

export class LinkStore {
    private readonly db: DatabaseSync;
    private readonly insertStmt: StatementSync;
    private readonly listStmt: StatementSync;
    private readonly getStmt: StatementSync;
    private readonly updateStmt: StatementSync;
    private readonly deleteStmt: StatementSync;

    constructor(path = "data.db") {
        this.db = new DatabaseSync(path);
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS links (
                code TEXT PRIMARY KEY NOT NULL,
                url TEXT NOT NULL,
                createdAt TEXT DEFAULT CURRENT_TIMESTAMP
            )
        `);

        this.insertStmt = this.db.prepare('INSERT INTO links (code, url) VALUES (?, ?)')
        this.listStmt = this.db.prepare('SELECT * FROM links ORDER BY createdAt DESC')
        this.getStmt = this.db.prepare('SELECT * FROM links WHERE code = ?')
        this.updateStmt = this.db.prepare('UPDATE links SET url = ? WHERE code = ?')
        this.deleteStmt = this.db.prepare('DELETE FROM links WHERE code = ?')
    }
    insert(code: string, url: string) {
        const result = this.insertStmt.run(code, url)
        return result.lastInsertRowid
    }

    getAll(): Link[] {
        return this.listStmt.all() as Link[];
    }

    get(code: string): Link | undefined {
        return this.getStmt.get(code) as Link | undefined;
    }

    update(code: string, url: string): boolean {
        return this.updateStmt.run(url, code).changes > 0;
    }

    delete(code: string) {
        return this.deleteStmt.run(code)
    }
}

export const links = new LinkStore()