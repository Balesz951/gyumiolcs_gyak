import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000", 
});

export async function getFruits() {
  const res = await api.get("/fruits");
  return res.data;
}

export async function createFruit(fruit) {
  const res = await api.post("/fruits", fruit);
  return res.data;
}

export async function updateFruit(id, fruit) {
  const res = await api.put(`/fruits/${id}`, fruit);
  return res.data;
}

export async function deleteFruit(id) {
  await api.delete(`/fruits/${id}`);
}
