import { useEffect, useState } from "react";
import ProductTable from "./ProductTable";
import ProductForm from "./ProductForm";

function App() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("http://localhost:3000/api/products");

        if (!response.ok) {
          throw new Error("Gagal mengambil data Produk");
        }
  
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error(error);
      }
    }

    fetchProducts();
  }, []);

  function handleProductAdded(newProduct) {
    setProducts((prevProducts) => [...prevProducts, newProduct]);
  }

  function handleProductUpdated(updatedProduct) {
    setProducts((prevProducts) =>
    prevProducts.map((product) =>
      product.id === updatedProduct.id ? updatedProduct : product)
  );
  setEditingProduct(null);
  }

  async function handleProductEdit(id) {
    try {
      const response = await fetch(
        `http://localhost:3000/api/products/${id}`
      );

      if (!response.ok) {
        throw new Error("Gagal mengambil data produk");
      }

      const data = await response.json();
      setEditingProduct(data);

    } catch (error) {
      console.error(error);
    }
  }

  async function handleProductDeleted(id) {
    try {
      const response = await fetch(
        `http://localhost:3000/api/products/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Gagal menghapus data produk");
      }
      const data = await response.json();
      console.log(data);

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product.id !== id)
      );
    } catch (error) {
      console.error(error);
    }

  }
  return (
    <div>
      <h1>StockManajemen</h1>

      <ProductForm
        onProductAdded={handleProductAdded}
        onProductUpdated={handleProductUpdated}
        editingProduct={editingProduct}
      />

      <ProductTable
        products={products}
        onProductDeleted={handleProductDeleted}
        onProductEdit={handleProductEdit}
      />
    </div>
  );
}

export default App;