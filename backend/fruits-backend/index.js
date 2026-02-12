const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const app = express();
const port = 5000;


app.use(cors());
app.use(express.json());


const pool = mysql.createPool({
  host: "localhost",
  user: "root",              
  password: "YOUR_PASSWORD", 
  database: "gyumolcs_db",   
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});


app.get("/fruits", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT gyumolcsid AS id, nev, megjegyzes, nev_eng AS nevEng, alt_szoveg AS altSzoveg, src FROM gyumolcs"
    );
    res.json(rows);
  } catch (err) {
    console.error("GET /fruits hiba:", err);
    res.status(500).json({ message: "DB error" });
  }
});


app.get("/fruits/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT gyumolcsid AS id, nev, megjegyzes, nev_eng AS nevEng, alt_szoveg AS altSzoveg, src FROM gyumolcs WHERE gyumolcsid = ?",
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("GET /fruits/:id hiba:", err);
    res.status(500).json({ message: "DB error" });
  }
});


app.post("/fruits", async (req, res) => {
  try {
    const { nev, megjegyzes, nevEng, altSzoveg, src } = req.body;

    if (!nev || !altSzoveg || !src) {
      return res.status(400).json({ message: "nev, altSzoveg, src kötelező" });
    }

    const [result] = await pool.query(
      "INSERT INTO gyumolcs (nev, megjegyzes, nev_eng, alt_szoveg, src) VALUES (?, ?, ?, ?, ?)",
      [nev, megjegyzes || null, nevEng || null, altSzoveg, src]
    );

    const inserted = {
      id: result.insertId,
      nev,
      megjegyzes: megjegyzes || null,
      nevEng: nevEng || null,
      altSzoveg,
      src,
    };

    res.status(201).json(inserted);
  } catch (err) {
    console.error("POST /fruits hiba:", err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "A névnek egyedinek kell lennie" });
    }
    res.status(500).json({ message: "DB error" });
  }
});

a
app.put("/fruits/:id", async (req, res) => {
  try {
    const { nev, megjegyzes, nevEng, altSzoveg, src } = req.body;
    const id = req.params.id;

    const [exists] = await pool.query(
      "SELECT gyumolcsid FROM gyumolcs WHERE gyumolcsid = ?",
      [id]
    );
    if (exists.length === 0) return res.status(404).json({ message: "Not found" });

    await pool.query(
      "UPDATE gyumolcs SET nev = ?, megjegyzes = ?, nev_eng = ?, alt_szoveg = ?, src = ? WHERE gyumolcsid = ?",
      [nev, megjegyzes || null, nevEng || null, altSzoveg, src, id]
    );

    res.json({
      id: Number(id),
      nev,
      megjegyzes: megjegyzes || null,
      nevEng: nevEng || null,
      altSzoveg,
      src,
    });
  } catch (err) {
    console.error("PUT /fruits/:id hiba:", err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "A névnek egyedinek kell lennie" });
    }
    res.status(500).json({ message: "DB error" });
  }
});


app.delete("/fruits/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const [result] = await pool.query(
      "DELETE FROM gyumolcs WHERE gyumolcsid = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(204).end();
  } catch (err) {
    console.error("DELETE /fruits/:id hiba:", err);
    res.status(500).json({ message: "DB error" });
  }
});


app.listen(port, () => {
  console.log(`API fut: http://localhost:${port}`);
});
