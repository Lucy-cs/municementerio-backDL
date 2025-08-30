import sql from 'mssql';
import dotenv from 'dotenv';
dotenv.config();

// Allow both MSSQL_* and DB_* env names
const get = (a, b) => process.env[a] ?? process.env[b];

const config = {
  server: get('MSSQL_SERVER', 'DB_SERVER'),
  database: get('MSSQL_DATABASE', 'DB_DATABASE'),
  user: get('MSSQL_USER', 'DB_USER'),
  password: get('MSSQL_PASSWORD', 'DB_PASSWORD'),
  options: {
    encrypt: (get('MSSQL_ENCRYPT', 'DB_ENCRYPT') || 'false') === 'true',
    trustServerCertificate: (process.env.MSSQL_TRUST_SERVER_CERT || 'true') === 'true'
  },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }
};

export const sqlLib = sql;
export const pool = new sql.ConnectionPool(config);
export const poolConnect = pool.connect();

export async function query(text, inputs = []) {
  await poolConnect;
  const req = pool.request();
  for (const { name, type, value } of inputs) req.input(name, type, value);
  return req.query(text);
}

// Ensure minimum schema (refresh_tokens) exists
export async function ensureSchema() {
  await poolConnect;
  const req = pool.request();
  await req.batch(`
IF OBJECT_ID('dbo.refresh_tokens','U') IS NULL
BEGIN
  CREATE TABLE dbo.refresh_tokens (
    token_id   INT IDENTITY(1,1) PRIMARY KEY,
    user_id    INT NOT NULL,
    token      NVARCHAR(500) NOT NULL UNIQUE,
    revoked    BIT NOT NULL DEFAULT 0,
    expires_at DATETIME2 NOT NULL,
    created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
  );
  CREATE INDEX IX_refresh_tokens_token ON dbo.refresh_tokens(token);
  CREATE INDEX IX_refresh_tokens_user  ON dbo.refresh_tokens(user_id);
  CREATE INDEX IX_refresh_tokens_exp   ON dbo.refresh_tokens(expires_at);
END
`);
}
