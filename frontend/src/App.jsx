import { useEffect, useState } from "react";
import ProductTable from "./ProductTable";
import ProductForm from "./ProductForm";

function App() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  
  function handleError() {
    console.error(error);
    setError(error.message || message);
  }


  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("http://localhost:3000/api/products");

        if (!response.ok) {
          throw new Error("Gagal mengambil data Produk");
        }
  
        const data = await response.json();
        setProducts(data.data);
      } catch (error) {
        handleError(error, "Tidak dapat terhubung ke server");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  function handleProductAdded(newProduct) {
    setProducts((prevProducts) => [...prevProducts, newProduct]);
    setError("");
    setProducts((prevProducts) => [...prevProducts, newProduct]);
  }

  function handleProductUpdated(updatedProduct) {
    setError("");

    setProducts((prevProducts) =>
    prevProducts.map((product) =>
      product.id === updatedProduct.id ? updatedProduct : product)
  );
  setEditingProduct(null);
  }

  async function handleProductEdit(id) {
    try {
      setError("");
      const response = await fetch(
        `http://localhost:3000/api/products/${id}`
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }

      const data = await response.json();
      setEditingProduct(data.data);

    } catch (error) {
      handleError(error, "Gagal mengambil data produk")
    }
  }

  function handleCancelEdit() {
    setEditingProduct(null);
  }

  async function handleProductDeleted(id) {
    try {
      setError("");
      const response = await fetch(
        `http://localhost:3000/api/products/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }
      const data = await response.json();
      console.log(data);
      
      setProducts((prevProducts) =>
      prevProducts.filter((product) => product.id !== id)
      );
    } catch (error) {
      handleError(error, "Gagal menghapus data produk");
    }

  }
  return (
    <div>
      <h1>StockManajemen</h1>
      {error && <p>{error}</p>}

      <ProductForm
        onProductAdded={handleProductAdded}
        onProductUpdated={handleProductUpdated}
        editingProduct={editingProduct}
        onCancelEdit={handleCancelEdit}
      />

      <ProductTable
        products={products}
        onProductDeleted={handleProductDeleted}
        onProductEdit={handleProductEdit}
        loading={loading}
      />
    </div>
  );
}

export default App;