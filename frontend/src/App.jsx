import { useEffect, useState } from "react";
import ProductTable from "./ProductTable";
import ProductForm from "./ProductForm";
import Login from "./login";
import apiFetch from "./api";
import DashboardStats from "./DashboardStats";

function App() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingLoading, setEditingLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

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

  function handleUnauthorized() {
    localStorage.removeItem("user");
    setUser(null);
    setProducts([]);
    setEditingProduct(null);
    setError("");
  }

  function handleError(err, fallbackMessage) {
    console.error(err);
    setError(err.message || fallbackMessage);
  }

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    async function fetchProducts() {
      try {
        const response = await apiFetch(
          "/products",
          {},
          user.token,
          handleUnauthorized,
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
      setEditingLoading(true);

      const response = await apiFetch(
        `/products/${id}`,
        {},
        user.token,
        handleUnauthorized,
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }

      const data = await response.json();
      setEditingProduct(data.data);
    } catch (error) {
      handleError(error, "Gagal mengambil data produk");
    } finally {
      setEditingLoading(false);
    }
  }

  function handleCancelEdit() {
    setEditingProduct(null);
  }

  async function handleProductDeleted(id) {
    try {
      setError("");
      setDeletingId(id);

      const response = await apiFetch(
        `/products/${id}`,
        {
          method: "DELETE",
        },
        user.token,
        handleUnauthorized,
      );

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
    } finally {
      setDeletingId(null);
    }
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }
  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>StockManajemen</h1>
          <p>
            Login Sebagai: {user.user.username} ({user.user.role})
          </p>
        </div>
      <button className="btn" onClick={handleLogout}>Logout</button>
      </header>
      {error && <p className="error-message">{error}</p>}
      
      <DashboardStats products={products} />

      {user.user.role === "admin" && (
        <ProductForm
          onProductAdded={handleProductAdded}
          onProductUpdated={handleProductUpdated}
          editingProduct={editingProduct}
          onCancelEdit={handleCancelEdit}
          user={user}
          onUnauthorized={handleUnauthorized}
        />
      )}

      <ProductTable
        products={products}
        onProductDeleted={handleProductDeleted}
        onProductEdit={handleProductEdit}
        loading={loading}
        editingLoading={editingLoading}
        deletingId={deletingId}
        user={user}
      />
    </div>
  );
}

export default App;
