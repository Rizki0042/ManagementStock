const express = require("express");
const cors = require("cors");
const pool = require("./config/database");
const validateProduct = require("./validators/productValidator")
const { login } = require("./auth/authController");
const authenticateToken = require("./auth/authMiddleware");
const authorizeRole = require("./auth/roleMiddleware");

const app = express();

app.use(express.json());
app.use(cors());


app.post("/api/auth/login", login);

app.get("/", (req, res) => {
    res.json({
        message: "StockManajemen API Berjalan"
    });
});

app.get("/api/products", authenticateToken, async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM products ORDER BY id ASC");
        res.json({
            message: "Berhasil mengambil data produk",
            data: result.rows
        });
    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: "Terjadi kesalahan pada server"
        })
    }
});

app.get("/api/products/:id", authenticateToken, async (req,res) => {
    const id = req.params.id;
    try {
        const result = await pool.query("SELECT * FROM products WHERE id = $1", [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Produk tidak ditemukan"
            });
        }
        res.json({
            message: "Produk berhasil ditemukan",
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: "Terjadi kesalahan pada server"
        });
    }
});

app.post("/api/products", authenticateToken, authorizeRole("admin"), async (req, res) => {
    const { nama, harga, stok } = req.body;
    const error = validateProduct(nama, harga, stok);

    if (error) {
        return res.status(400).json({
            message: error
        });
    }
    try {
        const result = await pool.query("INSERT INTO products (nama, harga, stok) VALUES ($1, $2, $3) RETURNING *", [nama, harga, stok]);
        res.status(201).json({
            message: "Berhasil memasukkan produk",
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);

        res.status(500).json ({
            message: "Terjadi kesalahan pada server"
        });
    }
});

app.put("/api/products/:id", authenticateToken, authorizeRole("admin"), async (req, res) => {
    const id = req.params.id;
    const { nama, harga, stok } = req.body;
    const error = validateProduct(nama, harga, stok)

    if (error) {
        return res.status(400).json({
            message: error
        });
    }

    try {
        const result = await pool.query (
            "UPDATE products SET nama = $1, harga = $2, stok = $3 WHERE id = $4 RETURNING *", [nama, harga, stok, id]);
    
            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Produk tidak ditemukan"
                });
            }
    
        res.json({
            message: "Data produk berhasil diubah",
            data: result.rows[0]
        });     
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Terjadi kesalahan pada server"
        })
    }
});

app.delete("/api/products/:id", authenticateToken, authorizeRole("admin"), async (req, res) => {
    const id = req.params.id;
    try {
        const result = await pool.query(
            "DELETE FROM products WHERE id = $1 RETURNING *", [id]);
            
        if(result.rows.length === 0) {
            return res.status(404).json({
                message: "Produk tidak ditemukan"
            });
        }
        res.json({
            message: "Data produk berhasil dihapus",
            data: result.rows[0]  
        });
    } catch (error) {
        console.error(error);

        res.status(500).json ({
            message: "Terjadi kesalahan pada server"
        })
    }
});

app.listen(3000, () => {
    console.log("Server Berjalan di localhost:3000");
});