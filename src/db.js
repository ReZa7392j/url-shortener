import { DatabaseSync } from "node:sqlite";

export class LinkStore {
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
    insert(code, url) {
        const result = this.insertStmt.run(code, url)
        return result.lastInsertRowid
    }

    getAll() {
        return this.listStmt.all()
    }

    get(code) {
        return this.getStmt.get(code)
    }

    update(code, url) {
        return this.updateStmt.run(url, code)
    }

    delete(code) {
        return this.deleteStmt.run(code)
    }
}