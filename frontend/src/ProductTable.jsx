function ProductTable({ products, onProductDeleted, onProductEdit, loading }) {
  return (
    <div>
      <h2>Daftar Produk</h2>
      {loading && <p>Memuat data produk...</p>}
      {!loading && products.length === 0 && (<p>Belum ada produk.</p>)}
      {!loading && products.length > 0 && (
        <table>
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
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.nama}</td>
                <td>Rp {product.harga.toLocaleString("id-ID")}</td>
                <td>{product.stok}</td>
                <td>
                  <button onClick={() => onProductEdit(product.id)}>
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      const confirmed = window.confirm(`Yakin ingin menghapus produk "${product.nama}"?`);

                      if (confirmed) {
                        onProductDeleted(product.id);
                      }
                    }}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ProductTable;
