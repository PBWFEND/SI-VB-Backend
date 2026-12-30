import app from "./app";

const PORT = process.env.PORT ? Number(process.env.PORT) : 3009;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});