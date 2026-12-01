import { useEffect, useState } from "react";

function ProductForm({ onProductAdded, onProductUpdated, editingProduct, onCancelEdit, user }) {
  const [nama, setNama] = useState("");
  const [harga, setHarga] = useState("");
  const [stok, setStok] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  
  useEffect(() => {
    setError("");
    setSuccess("");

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
    setSuccess("")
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

    setLoading(true);

    const url = editingProduct
      ? `http://localhost:3000/api/products/${editingProduct.id}`
      : "http://localhost:3000/api/products";
    const method = editingProduct ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          nama: nama,
          harga: Number(harga),
          stok: Number(stok),
        })
      });
      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.message);
        return;
      }
  
      const data = await response.json();
      if (editingProduct) {
        onProductUpdated(data.data);
        setSuccess("Produk berhasil diperbarui")
      } else {
        onProductAdded(data.data);
        setSuccess("Produk berhasil ditambahkan")
        setNama("");
        setHarga("");
        setStok("");
      }
    } catch (error) {
      console.error(error)
      setError("Tidak dapat terhubung ke Server");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div>
      <h2>{editingProduct ? "Edit Produk" : "Tambah Produk"}</h2>

      <form onSubmit={handleSubmit}>
        {error && <p>{error}</p>}
        {success && <p>{success}</p>}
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

        <button type="submit" disabled={loading}>
          {loading ? "Menyimpan..." : editingProduct ? "Simpan Perubahan" : "Tambah Produk"}
        </button>
        {editingProduct && (
          <button type="button" onClick={onCancelEdit}> Batal </button>
        )}
      </form>
    </div>
  );
}

export default ProductForm;
