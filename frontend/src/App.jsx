import { useEffect, useState } from "react";
import ProductTable from "./ProductTable";
import ProductForm from "./ProductForm";
import Login from "./login";

function App() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  

  function handleLogin(data) {
    localStorage.setItem("user", JSON.stringify(data));
    setUser(data);
  }

  function handleLogout() {
    localStorage.removeItem("user");
    setUser(null);
  }

  function handleError(err, fallbackMessage) {
    console.error(err);
    setError(
      err instanceof TypeError
        ? fallbackMessage
        : err.message || fallbackMessage,
    );
  }

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    async function fetchProducts() {
      try {
        const response = await fetch("http://localhost:3000/api/products",
          {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message);
        }

        const data = await response.json();
        setProducts(data.data);

      } catch (error) {
        handleError(error, "Gagal mengambil data produk");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [user]);

  function handleProductAdded(newProduct) {
    setError("");
    setProducts((prevProducts) => [...prevProducts, newProduct]);
  }

  function handleProductUpdated(updatedProduct) {
    setError("");

    setProducts((prevProducts) =>
      prevProducts.map((product) =>
        product.id === updatedProduct.id ? updatedProduct : product,
      ),
    );
    setEditingProduct(null);
  }

  async function handleProductEdit(id) {
    try {
      setError("");
      const response = await fetch(`http://localhost:3000/api/products/${id}`, 
        {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }

      const data = await response.json();
      setEditingProduct(data.data);
    } catch (error) {
      handleError(error, "Gagal mengambil data produk");
    }
  }

  function handleCancelEdit() {
    setEditingProduct(null);
  }

  async function handleProductDeleted(id) {
    try {
      setError("");
      const response = await fetch(`http://localhost:3000/api/products/${id}`, 
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }
      const data = await response.json();
      console.log(data);

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product.id !== id),
      );
    } catch (error) {
      handleError(error, "Gagal menghapus data produk");
    }
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }
  return (
    <div>
      <h1>StockManajemen</h1>

      <button onClick={handleLogout}>
        Logout
      </button>
      {error && <p>{error}</p>}

      <ProductForm
        onProductAdded={handleProductAdded}
        onProductUpdated={handleProductUpdated}
        editingProduct={editingProduct}
        onCancelEdit={handleCancelEdit}
        user={user}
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
