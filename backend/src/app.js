const express = require("express");
const cors = require("cors");
const pool = require("./config/database");
const validateProduct = require("./validators/productValidator");
const { login } = require("./auth/authController");
const authenticateToken = require("./auth/authMiddleware");
const authorizeRole = require("./auth/roleMiddleware");

const app = express();

app.use(express.json());
app.use(cors());

app.post("/api/auth/login", login);

app.get("/", (req, res) => {
  res.json({
    message: "StockManajemen API Berjalan",
  });
});

app.get("/api/products", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id ASC");
    res.json({
      message: "Berhasil mengambil data produk",
      data: result.rows,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Terjadi kesalahan pada server",
    });
  }
});

app.get("/api/products/:id", authenticateToken, async (req, res) => {
  const id = req.params.id;
  try {
    const result = await pool.query("SELECT * FROM products WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Produk tidak ditemukan",
      });
    }
    res.json({
      message: "Produk berhasil ditemukan",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Terjadi kesalahan pada server",
    });
  }
});

app.post(
  "/api/products",
  authenticateToken,
  authorizeRole("admin"),
  async (req, res) => {
    const { nama, harga, stok } = req.body;
    const error = validateProduct(nama, harga, stok);

    if (error) {
      return res.status(400).json({
        message: error,
      });
    }
    try {
      const result = await pool.query(
        "INSERT INTO products (nama, harga, stok) VALUES ($1, $2, $3) RETURNING *",
        [nama, harga, stok],
      );
      res.status(201).json({
        message: "Berhasil memasukkan produk",
        data: result.rows[0],
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Terjadi kesalahan pada server",
      });
    }
  },
);

app.put(
  "/api/products/:id",
  authenticateToken,
  authorizeRole("admin"),
  async (req, res) => {
    const id = req.params.id;
    const { nama, harga, stok } = req.body;
    const error = validateProduct(nama, harga, stok);

    if (error) {
      return res.status(400).json({
        message: error,
      });
    }

    try {
      const result = await pool.query(
        "UPDATE products SET nama = $1, harga = $2, stok = $3 WHERE id = $4 RETURNING *",
        [nama, harga, stok, id],
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: "Produk tidak ditemukan",
        });
      }

      res.json({
        message: "Data produk berhasil diubah",
        data: result.rows[0],
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Terjadi kesalahan pada server",
      });
    }
  },
);

app.delete(
  "/api/products/:id",
  authenticateToken,
  authorizeRole("admin"),
  async (req, res) => {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: "ID Produk tidak valid",
      });
    }

    try {
      const result = await pool.query(
        "DELETE FROM products WHERE id = $1 RETURNING *",
        [id],
      );

      if (result.rowCount === 0) {
        return res.status(404).json({
          message: "Produk tidak ditemukan",
        });
      }

      return res.status(200).json({
        message: "Produk berhasil dihapus",
        data: result.rows[0],
      });
    } catch (error) {
      console.error("Error menghapus produk:", error);

      if (error.code === "23001" || error.code === "23503") {
        return res.status(409).json({
          message:
            "Produk tidak dapat dihapus karena memiliki riwayat pergerakan stok",
        });
      }

      res.status(500).json({
        message: "Terjadi kesalahan pada server",
      });
    }
  },
);

app.get("/api/stock-movements", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT sm.id, sm.product_id, p.nama AS nama_produk, sm.type, sm.quantity, sm.note, sm.created_by, u.username AS created_by_username, sm.created_at FROM stock_movements sm JOIN products p ON sm.product_id = p.id LEFT JOIN users u ON sm.created_by = u.id ORDER BY sm.created_at DESC, sm.id DESC`,
    );
    return res.json({
      message: "Berhasil mengambil riwayat transaksi",
      data: result.rows,
    });
  } catch (error) {
    console.error("Get stock movements error:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server",
    });
  }
});

app.post(
  "/api/stock-movements",
  authenticateToken,
  authorizeRole("admin"),
  async (req, res) => {
    const { productId, type, quantity, note } = req.body;

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "ID Produk tidak valid",
      });
    }

    if (type !== "in" && type !== "out") {
      return res.status(400).json({
        message: "Jenis transaksi harus in atau out",
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "Jumlah barang harus integer lebih dari 0",
      });
    }

    if (note !== undefined && typeof note !== "string") {
      return res.status(400).json({
        message: "Catatan harus berupa teks",
      });
    }

    const client = await pool.connect();
    let transactionStarted = false;

    try {
      await client.query("BEGIN");
      transactionStarted = true;

      const productResult = await client.query(
        "SELECT id, nama, stok FROM products WHERE id = $1 FOR UPDATE",
        [productId],
      );

      if (productResult.rows.length === 0) {
        await client.query("ROLLBACK");
        transactionStarted = false;

        return res.status(404).json({
          Message: "Produk tidak ditemukan",
        });
      }
      const product = productResult.rows[0];
      let newStock;

      if (type === "in") {
        newStock = product.stok + quantity;
      } else {
        if (product.stok < quantity) {
          await client.query("ROLLBACK");
          transactionStarted = false;

          return res.status(400).json({
            message: "Stok tidak mencukupi",
          });
        }
        newStock = product.stok - quantity;
      }

      const updatedProduct = await client.query(
        "UPDATE products SET stok = $1 WHERE id = $2 RETURNING *",
        [newStock, productId],
      );

      const movement = await client.query(
        `INSERT INTO stock_movements 
            (product_id, type, quantity, note, created_by) 
            VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [productId, type, quantity, note?.trim() || null, req.user.id],
      );

      await client.query("COMMIT");
      transactionStarted = false;

      return res.status(201).json({
        message: "Transaksi stok berhasil dicatat",
        data: {
          movement: movement.rows[0],
          product: updatedProduct.rows[0],
        },
      });
    } catch (error) {
      if (transactionStarted) {
        await client.query("ROLLBACK");
      }
      console.error("Stock movement error:", error);
      return res.status(500).json({
        message: "Terjadi kesalahan pada server",
      });
    } finally {
      client.release();
    }
  },
);

app.listen(3000, () => {
  console.log("Server Berjalan di localhost:3000");
});
