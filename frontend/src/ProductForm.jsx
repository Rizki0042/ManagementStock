import { useEffect, useState } from "react";

function ProductForm({ onProductAdded, onProductUpdated, editingProduct }) {
  const [nama, setNama] = useState("");
  const [harga, setHarga] = useState("");
  const [stok, setStok] = useState("");
  const [error, setError] = useState("");
  
  useEffect(() => {
    if (editingProduct) {
      setNama(editingProduct.nama);
      setHarga(editingProduct.harga);
      setStok(editingProduct.stok);
    } else {
      setNama("");
      setHarga("");
      setStok("");
    }
  }, [editingProduct]);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    if (nama.trim() === "") {
      setError("Nama Produk harus diisi!!");
      return;
    }

    if (harga === "") {
      setError("Harga Produk harus diisi");
      return;
    }
    if (Number(harga) <= 0) {
      setError("Harga harus lebih dari 0");
      return;
    }

    if (stok === "") {
      setError("Stok Produk harus diisi");
      return;
    }
    if (Number(stok) < 0) {
      setError("Stok tidak boleh kurang dari 0");
      return;
    }

    const url = editingProduct
      ? `http://localhost:3000/api/products/${editingProduct.id}`
      : "http://localhost:3000/api/products";
    const method = editingProduct ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nama: nama,
          harga: Number(harga),
          stok: Number(stok),
        })
      });
      if (!response.ok) {
        setError("Gagal menyimpan produk");
        return;
      }
  
      const data = await response.json();
      if (editingProduct) {
        onProductUpdated(data);
      } else {
        onProductAdded(data);
      }
    } catch (error) {
      setError("Tidak dapat terhubung ke Server");
    }
  }
  return (
    <div>
      <h2>Tambah Produk</h2>

      <form onSubmit={handleSubmit}>
        {error && <p>{error}</p>}
        <input
          type="text"
          placeholder="Nama Produk"
          value={nama}
          onChange={(event) => setNama(event.target.value)}
        />

        <input
          type="number"
          placeholder="Harga Produk"
          value={harga}
          onChange={(event) => setHarga(event.target.value)}
        />

        <input
          type="number"
          placeholder="Stok Produk"
          value={stok}
          onChange={(event) => setStok(event.target.value)}
        />

        <button type="submit">
          {editingProduct ? "Simpan Perubahan" : "Tambah Produk"}
        </button>
      </form>
    </div>
  );
}

export default ProductForm;
