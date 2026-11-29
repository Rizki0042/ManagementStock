function ProductTable({ products, onProductDeleted, onProductEdit }) {
  return (
    <div>
      <h2>Daftar Produk</h2>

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
                <button onClick={() => onProductDeleted(product.id)}>
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ProductTable;
