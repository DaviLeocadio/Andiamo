import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

/* ======================================================
   MYSQL POOL
====================================================== */

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/* ======================================================
   TABELAS PERMITIDAS (ANTI SQL INJECTION)
====================================================== */

const allowedTables = [
  "usuarios",
  "empresas",
  "tokens",
];

/* ======================================================
   VALIDAÇÃO DE TABELA
====================================================== */

function validateTable(table) {
  if (!allowedTables.includes(table)) {
    throw new Error(`Tabela não permitida: ${table}`);
  }
}

/* ======================================================
   CONNECTION
====================================================== */

async function getConnection() {
  return pool.getConnection();
}

/* ======================================================
   TRANSACTIONS
====================================================== */

async function beginTransaction() {
  const connection = await getConnection();
  await connection.beginTransaction();
  return connection;
}

async function commitTransaction(connection) {
  try {
    await connection.commit();
  } finally {
    connection.release();
  }
}

async function rollbackTransaction(connection) {
  try {
    await connection.rollback();
  } finally {
    connection.release();
  }
}

/* ======================================================
   READ ALL
====================================================== */

async function readAll(
  table,
  where = "",
  params = [],
  orderBy = "",
  limit = null
) {
  validateTable(table);

  const connection = await getConnection();

  try {
    let sql = `SELECT * FROM ${table}`;

    if (where) {
      sql += ` WHERE ${where}`;
    }

    if (orderBy) {
      sql += ` ORDER BY ${orderBy}`;
    }

    if (limit) {
      sql += ` LIMIT ?`;
      params.push(limit);
    }

    const [rows] = await connection.execute(sql, params);

    return rows;
  } catch (err) {
    console.error("Erro ao ler registros:", err);
    throw err;
  } finally {
    connection.release();
  }
}

/* ======================================================
   READ ONE
====================================================== */

async function read(table, where = "", params = []) {
  validateTable(table);

  const connection = await getConnection();

  try {
    let sql = `SELECT * FROM ${table}`;

    if (where) {
      sql += ` WHERE ${where}`;
    }

    sql += ` LIMIT 1`;

    const [rows] = await connection.execute(sql, params);

    return rows[0] || null;
  } catch (err) {
    console.error("Erro ao ler registro:", err);
    throw err;
  } finally {
    connection.release();
  }
}

/* ======================================================
   CREATE
====================================================== */

async function create(table, data) {
  validateTable(table);

  const connection = await getConnection();

  try {
    const columns = Object.keys(data);

    const placeholders = columns
      .map(() => "?")
      .join(", ");

    const values = Object.values(data);

    const sql = `
      INSERT INTO ${table}
      (${columns.join(", ")})
      VALUES (${placeholders})
    `;

    const [result] = await connection.execute(sql, values);

    return result.insertId;
  } catch (err) {
    console.error("Erro ao inserir registro:", err);
    throw err;
  } finally {
    connection.release();
  }
}

/* ======================================================
   UPDATE
====================================================== */

async function update(
  table,
  data,
  where = "",
  whereParams = []
) {
  validateTable(table);

  const connection = await getConnection();

  try {
    const setClause = Object.keys(data)
      .map((column) => `${column} = ?`)
      .join(", ");

    const values = Object.values(data);

    let sql = `
      UPDATE ${table}
      SET ${setClause}
    `;

    if (where) {
      sql += ` WHERE ${where}`;
    }

    const [result] = await connection.execute(sql, [
      ...values,
      ...whereParams,
    ]);

    return result.affectedRows;
  } catch (err) {
    console.error("Erro ao atualizar registro:", err);
    throw err;
  } finally {
    connection.release();
  }
}

/* ======================================================
   DELETE
====================================================== */

async function deleteRecord(
  table,
  where = "",
  params = []
) {
  validateTable(table);

  const connection = await getConnection();

  try {
    let sql = `DELETE FROM ${table}`;

    if (where) {
      sql += ` WHERE ${where}`;
    }

    const [result] = await connection.execute(sql, params);

    return result.affectedRows;
  } catch (err) {
    console.error("Erro ao deletar registro:", err);
    throw err;
  } finally {
    connection.release();
  }
}

/* ======================================================
   RAW QUERY
====================================================== */

async function readRaw(sql, params = []) {
  const connection = await getConnection();

  try {
    const [rows] = await connection.execute(sql, params);

    return rows;
  } catch (err) {
    console.error("Erro em query raw:", err);
    throw err;
  } finally {
    connection.release();
  }
}

/* ======================================================
   PASSWORD COMPARE
====================================================== */

async function compare(senha, hash) {
  try {
    return await bcrypt.compare(senha, hash);
  } catch (err) {
    console.error("Erro ao comparar senha:", err);
    return false;
  }
}

/* ======================================================
   EXPORTS
====================================================== */

export {
  pool,

  getConnection,

  beginTransaction,
  commitTransaction,
  rollbackTransaction,

  readAll,
  read,
  create,
  update,
  deleteRecord,

  readRaw,

  compare
};