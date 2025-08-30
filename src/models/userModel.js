import { query, sqlLib } from '../config/db.js';

/* Busca por correo y devuelve { id, rol_id, password_hash } */
export async function findByCorreo(correo) {
  const { recordset } = await query(
    `SELECT id, rol_id, password AS password_hash
       FROM dbo.usuarios
      WHERE correo = @correo`,
    [{ name: 'correo', type: sqlLib.NVarChar(100), value: correo }]
  );
  return recordset[0];
}

/* Perfil para /auth/me */
export async function getUserById(id) {
  const { recordset } = await query(
    `SELECT u.id AS user_id, u.nombre_completo AS nombre, u.correo AS email, 
            r.nombre AS rol, 1 AS activo, SYSUTCDATETIME() AS creado_en
       FROM dbo.usuarios u
       LEFT JOIN dbo.roles r ON r.id = u.rol_id
      WHERE u.id = @id`,
    [{ name: 'id', type: sqlLib.Int, value: id }]
  );
  return recordset[0];
}
