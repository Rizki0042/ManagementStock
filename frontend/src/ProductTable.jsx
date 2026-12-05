
import { useState } from "react";

function ProductTable({
  products,
  onProductDeleted,
  onProductEdit,
  loading,
  editingLoading,
  deletingId,
  user,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.nama
      .toLowerCase()
      .includes(searchTerm.toLowerCase().trim());

    const matchesStock =
      stockFilter === "all" ||
      (stockFilter === "low" && product.stok <= 5) ||
      (stockFilter === "normal" && product.stok > 5);

    return matchesSearch && matchesStock;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / itemsPerPage)
  );

  const activePage = Math.min(currentPage, totalPages);

  const startIndex = (activePage - 1) * itemsPerPage;

  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  function handleSearchChange(value) {
    setSearchTerm(value);
    setCurrentPage(1);
  }

  function handleStockFilterChange(value) {
    setStockFilter(value);
    setCurrentPage(1);
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Daftar Produk</h2>
          <p>Kelola seluruh produk yang tersimpan dalam inventaris.</p>
        </div>

        <span className="product-count">
          {filteredProducts.length} dari {products.length} Produk
        </span>
      </div>

      <div className="table-filters">
        <input
          type="text"
          placeholder="Cari nama produk..."
          value={searchTerm}
          onChange={(event) => handleSearchChange(event.target.value)}
        />

        <select
          value={stockFilter}
          onChange={(event) => handleStockFilterChange(event.target.value)}
        >
          <option value="all">Semua Stok</option>
          <option value="low">Stok Menipis</option>
          <option value="normal">Stok Normal</option>
        </select>
      </div>

      {loading && <p>Memuat data produk...</p>}

      {!loading && filteredProducts.length === 0 && (
        <p className="empty-state">
          {products.length === 0
            ? "Belum ada produk."
            : "Produk tidak ditemukan."}
        </p>
      )}

      {!loading && filteredProducts.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="product-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Produk</th>
                  <th>Harga</th>
                  <th>Stok</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {paginatedProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="product-id">#{product.id}</td>
                    <td className="product-name">{product.nama}</td>
                    <td>
                      Rp {product.harga.toLocaleString("id-ID")}
                    </td>
                    <td>
                      <span
                        className={`stock-badge ${
                          product.stok <= 5
                            ? "stock-low"
                            : "stock-normal"
                        }`}
                      >
                        {product.stok} unit
                      </span>
                    </td>
                    <td>
                      {user.user.role === "admin" && (
                        <div className="table-actions">
                          <button
                            className="btn btn-edit"
                            onClick={() => onProductEdit(product.id)}
                            disabled={editingLoading}
                          >
                            Edit
                          </button>

                          <button
                            className="btn btn-delete"
                            onClick={() => {
                              const confirmed = window.confirm(
                                `Yakin ingin menghapus produk "${product.nama}"?`
                              );

                              if (confirmed) {
                                onProductDeleted(product.id);
                              }
                            }}
                            disabled={deletingId === product.id}
                          >
                            {deletingId === product.id
                              ? "Menghapus..."
                              : "Hapus"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <p>
              Menampilkan {startIndex + 1}–
              {Math.min(startIndex + itemsPerPage, filteredProducts.length)}
              {" "}dari {filteredProducts.length} produk
            </p>

            <div className="pagination-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setCurrentPage(activePage - 1)}
                disabled={activePage === 1}
              >
                Sebelumnya
              </button>

              <span>
                Halaman {activePage} dari {totalPages}
              </span>

              <button
                className="btn btn-primary"
                onClick={() => setCurrentPage(activePage + 1)}
                disabled={activePage === totalPages}
              >
                Berikutnya
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

export default ProductTable;
