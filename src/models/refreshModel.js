import { query, sqlLib } from '../config/db.js';

export async function saveRefresh(userId, token) {
  await query(
    `INSERT INTO dbo.refresh_tokens (user_id, token, expires_at)
     VALUES (@user_id, @token, DATEADD(DAY, 7, SYSUTCDATETIME()))`,
    [
      { name: 'user_id', type: sqlLib.Int, value: userId },
      { name: 'token',   type: sqlLib.NVarChar(500), value: token }
    ]
  );
}

export async function getRefresh(token) {
  const { recordset } = await query(
    `SELECT token_id, user_id, revoked, expires_at
       FROM dbo.refresh_tokens
      WHERE token = @token`,
    [{ name: 'token', type: sqlLib.NVarChar(500), value: token }]
  );
  return recordset[0];
}

export async function revokeRefresh(token) {
  await query(
    `UPDATE dbo.refresh_tokens SET revoked = 1 WHERE token = @token`,
    [{ name: 'token', type: sqlLib.NVarChar(500), value: token }]
  );
}
