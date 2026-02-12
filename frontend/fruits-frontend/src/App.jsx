import { useEffect, useState } from "react";
import {
  getFruits,
  createFruit,
  updateFruit,
  deleteFruit,
} from "./api/fruits";
import "./App.css";

const emptyFruit = {
  id: null,
  nev: "",
  megjegyzes: "",
  nevEng: "",
  altSzoveg: "",
  src: "",
};

function App() {
  const [fruits, setFruits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // ha null, akkor új felvitel
  const [form, setForm] = useState(emptyFruit);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await getFruits();
      setFruits(data);
    } catch (e) {
      console.error(e);
      setError("Nem sikerült lekérni a gyümölcsöket.");
    } finally {
      setLoading(false);
    }
  }

  function startCreate() {
    setEditing(null);
    setForm(emptyFruit);
  }

  function startEdit(fruit) {
    setEditing(fruit);
    setForm(fruit);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.nev || !form.altSzoveg || !form.src) {
      setError("Név, alt szöveg és src kötelező.");
      return;
    }

    try {
      if (editing) {
        const updated = await updateFruit(editing.id, form);
        setFruits((list) =>
          list.map((x) => (x.id === updated.id ? updated : x))
        );
      } else {
        const created = await createFruit(form);
        setFruits((list) => [...list, created]);
      }
      setForm(emptyFruit);
      setEditing(null);
    } catch (e) {
      console.error(e);
      if (e.response?.status === 409) {
        setError("Ilyen név már létezik.");
      } else {
        setError("Hiba mentés közben.");
      }
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Biztos törlöd?")) return;
    try {
      await deleteFruit(id);
      setFruits((list) => list.filter((x) => x.id !== id));
    } catch (e) {
      console.error(e);
      setError("Hiba törlés közben.");
    }
  }

  return (
    <div className="container">
      <h1>Gyümölcsök nyilvántartása</h1>

      {error && <div className="error">{error}</div>}

      <section>
        <h2>Lista</h2>
        {loading ? (
          <p>Betöltés...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Név</th>
                <th>Megjegyzés</th>
                <th>Név (angol)</th>
                <th>Alt szöveg</th>
                <th>Src</th>
                <th>Műveletek</th>
              </tr>
            </thead>
            <tbody>
              {fruits.map((f) => (
                <tr key={f.id}>
                  <td>{f.id}</td>
                  <td>{f.nev}</td>
                  <td>{f.megjegyzes}</td>
                  <td>{f.nevEng}</td>
                  <td>{f.altSzoveg}</td>
                  <td>{f.src}</td>
                  <td>
                    <button onClick={() => startEdit(f)}>Szerkesztés</button>
                    <button onClick={() => handleDelete(f.id)}>Törlés</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h2>{editing ? "Gyümölcs szerkesztése" : "Új gyümölcs"}</h2>
        <form onSubmit={handleSubmit} className="fruit-form">
          <div>
            <label>Név</label>
            <input
              name="nev"
              value={form.nev}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label>Megjegyzés</label>
            <textarea
              name="megjegyzes"
              value={form.megjegyzes || ""}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Név (angol)</label>
            <input
              name="nevEng"
              value={form.nevEng || ""}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Alt szöveg</label>
            <input
              name="altSzoveg"
              value={form.altSzoveg}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label>Src</label>
            <input
              name="src"
              value={form.src}
              onChange={handleChange}
              required
            />
          </div>
          <div className="buttons">
            <button type="submit">
              {editing ? "Mentés" : "Hozzáadás"}
            </button>
            <button type="button" onClick={startCreate}>
              Új üres
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default App;
