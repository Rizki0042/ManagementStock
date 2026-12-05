import { useEffect, useState } from "react";
import apiFetch from "./api";

function ProductForm({
  onProductAdded,
  onProductUpdated,
  editingProduct,
  onCancelEdit,
  user,
  onUnauthorized,
}) {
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

  function validateForm() {
    if (nama.trim() === "") {
      return "Nama Produk harus diisi";
    }

    if (harga === "") {
      return "Harga Produk harus diisi";
    }

    if (!Number.isInteger(Number(harga))) {
      return "Harga harus angka bulat";
    }

    if (Number(harga) <= 0) {
      return "Harga harus lebih dari 0";
    }

    if (stok === "") {
      return "Stok Produk harus diisi";
    }

    if (!Number.isInteger(Number(stok))) {
      return "Stok harus angka bulat";
    }

    if (Number(stok) < 0) {
      return "Stok tidak boleh kurang dari 0";
    }
    return null;
  }
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    const method = editingProduct ? "PUT" : "POST";
    const endpoint = editingProduct
      ? `/products/${editingProduct.id}`
      : "/products";

    try {
      const response = await apiFetch(
        endpoint,
        {
          method: method,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nama: nama,
            harga: Number(harga),
            stok: Number(stok),
          }),
        },
        user.token,
        onUnauthorized,
      );

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.message);
        return;
      }

      const data = await response.json();

      if (editingProduct) {
        onProductUpdated(data.data);
        setSuccess("Produk berhasil diperbarui");
      } else {
        onProductAdded(data.data);
        setSuccess("Produk berhasil ditambahkan");
        setNama("");
        setHarga("");
        setStok("");
      }
    } catch (error) {
      console.error(error);
      setError("Tidak dapat terhubung ke Server");
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>{editingProduct ? "Edit Produk" : "Tambah Produk"}</h2>
          <p>Masukkan informasi produk ke dalam inventaris.</p>
        </div>
      </div>
      {error && <p className="alert alert-error">{error}</p>}
      {success && <p className="alert alert-success">{success}</p>}

      <form className="product-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label>Nama Produk</label>
          <input
            type="text"
            placeholder="Nama Produk"
            value={nama}
            onChange={(event) => setNama(event.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Harga Produk</label>
          <input
            type="number"
            placeholder="Harga Produk"
            value={harga}
            onChange={(event) => setHarga(event.target.value)}
          />
        </div>

        <div className="form-field">
          <label>Stok Produk</label>
          <input
            type="number"
            placeholder="Stok Produk"
            value={stok}
            onChange={(event) => setStok(event.target.value)}
          />
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Menyimpan..." : editingProduct ? "Simpan Perubahan" : "Tambah Produk"}
          </button>

          {editingProduct && (
            <button className="btn btn-secondary" type="button" onClick={onCancelEdit}>
              Batal
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

export default ProductForm;
