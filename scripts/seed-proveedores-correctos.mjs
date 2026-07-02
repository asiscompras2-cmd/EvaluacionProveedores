import mysql from "mysql2/promise";
import XLSX from "xlsx";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

async function seed() {
  // Leer el archivo Excel
  const filePath = "/home/ubuntu/upload/BASEDEDATOSPARACALIFICACIONDEPROVEEDORES2026.xlsx";
  const workbook = XLSX.readFile(filePath);
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(worksheet);

  console.log(`Leyendo ${data.length} proveedores del Excel...`);

  const conn = await mysql.createConnection(process.env.DATABASE_URL);

  // Mapear columnas del Excel a nuestro formato
  const proveedoresData = data.map((row) => {
    const nombre = (row["NOMBRE PROVEEDOR"] || "").trim();
    const area = (row["AREA"] || "SIN ASIGNAR").trim();
    return { nombre, area };
  });

  // Insertar en batches de 50
  const batchSize = 50;
  let inserted = 0;

  for (let i = 0; i < proveedoresData.length; i += batchSize) {
    const batch = proveedoresData.slice(i, i + batchSize);
    const values = batch.map((p) => [p.nombre, p.area]);

    try {
      await conn.execute(
        `INSERT INTO proveedores (nombre, area) VALUES ${values
          .map(() => "(?, ?)")
          .join(", ")}`,
        values.flat()
      );
      inserted += batch.length;
      console.log(`✓ Insertados ${inserted}/${proveedoresData.length} proveedores`);
    } catch (error) {
      console.error(`Error insertando batch ${i / batchSize + 1}:`, error);
      throw error;
    }
  }

  console.log(`\n✅ ¡Completado! Total: ${inserted} proveedores correctos`);

  // Mostrar resumen por área
  const [areas] = await conn.execute(
    "SELECT area, COUNT(*) as total FROM proveedores GROUP BY area ORDER BY area"
  );
  console.log("\nResumen por área:");
  areas.forEach((row) => {
    console.log(`  ${row.area}: ${row.total} proveedores`);
  });

  await conn.end();
}

seed().catch((err) => {
  console.error("❌ Error:", err.message);
  process.exit(1);
});
