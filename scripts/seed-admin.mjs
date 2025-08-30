import 'dotenv/config';
import sql from 'mssql';
import bcrypt from 'bcrypt';

const get = (a, b) => process.env[a] ?? process.env[b];
const cfg = {
  server: get('MSSQL_SERVER', 'DB_SERVER'),
  database: get('MSSQL_DATABASE', 'DB_DATABASE'),
  user: get('MSSQL_USER', 'DB_USER'),
  password: get('MSSQL_PASSWORD', 'DB_PASSWORD'),
  options: {
    encrypt: (get('MSSQL_ENCRYPT', 'DB_ENCRYPT') || 'false') === 'true',
    trustServerCertificate: (process.env.MSSQL_TRUST_SERVER_CERT || 'true') === 'true'
  }
};

const email = 'admin@demo.com';
const plain = 'Admin123*';
const hash  = await bcrypt.hash(plain, 12);

const pool = await sql.connect(cfg);
await pool.request()
  .input('correo', sql.NVarChar(100), email)
  .input('hash',   sql.NVarChar(255), hash)
  .query(`
    IF EXISTS (SELECT 1 FROM dbo.usuarios WHERE correo=@correo)
      UPDATE dbo.usuarios SET password=@hash WHERE correo=@correo;
    ELSE
      INSERT INTO dbo.usuarios (nombre_completo, correo, password, rol_id)
      VALUES (N'Admin', @correo, @hash, 4);
  `);

console.log('✔ Admin listo:', email, '(pass:', plain, ')');
process.exit(0);
