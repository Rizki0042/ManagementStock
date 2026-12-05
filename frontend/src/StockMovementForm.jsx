import { useState } from "react";
import apiFetch from "./api";

function StockMovementForm({
  products,
  user,
  onMovementAdded,
  onUnauthorized,
}) {
  const [productId, setProductId] = useState("");
  const [type, setType] = useState("in");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!productId) {
      setError("Pilih produk terlebih dahulu");
      return;
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      setError("Jumlah harus berupa angka bulat lebih dari 0");
      return;
    }

    const selectedProduct = products.find(
      (product) => product.id === Number(productId),
    );

    if (
      type === "out" &&
      selectedProduct &&
      Number(quantity) > selectedProduct.stok
    ) {
      setError("Jumlah barang keluar melebihi stok yang tersedia");
      return;
    }

    try {
      setLoading(true);

      const response = await apiFetch(
        "/stock-movements",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId: Number(productId),
            type,
            quantity: Number(quantity),
            note,
          }),
        },
        user.token,
        onUnauthorized,
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mencatat pergerakan stok");
      }

      setSuccess("Pergerakan stok berhasil dicatat");
      setQuantity("");
      setNote("");

      onMovementAdded();
    } catch (error) {
      setError(error.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Kelola Pergerakan Stok</h2>
          <p>Catat barang masuk dan barang keluar</p>
        </div>
      </div>

      <form className="product-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="movement-product">Produk</label>
          <select
            id="movement-product"
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
            required
          >
            <option value="">Pilih produk</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.nama} — Stok: {product.stok}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="movement-type">Jenis Pergerakan</label>
          <select
            id="movement-type"
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="in">Barang Masuk</option>
            <option value="out">Barang Keluar</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="movement-quantity">Jumlah</label>
          <input
            id="movement-quantity"
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="Masukkan jumlah"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="movement-note">Catatan</label>
          <input
            id="movement-note"
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Contoh: Restock dari supplier"
          />
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <div className="form-actions">
          <button className="btn btn-primary" disabled={loading}>
            {loading ? "Menyimpan..." : "Simpan Pergerakan Stok"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default StockMovementForm;
