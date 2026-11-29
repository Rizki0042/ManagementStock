function validateProduct(nama, harga, stok) {
    if (typeof nama !== "string" || nama.trim() === "") {
    return "Nama Produk harus diisi!"
    }

    if (harga === undefined || harga === null) {
        return "Harga harus diisi"
    }

    if (typeof harga !== "number" || !Number.isInteger(harga)) {
        return "Harga harus berupa angka/integer!"
    }

    if (harga <= 0) {
        return "Harga harus lebih dari 0"
    }

    if (stok === undefined || stok === null) {
        return "Stok Produk harus diisi"
    }

    if (typeof stok !== "number" || !Number.isInteger(stok)) {
        return "Stok harus berupa angka/integer!"
    }

    if (stok < 0 ) {
        return "Stok produk tidak boleh kurang dari 0"
    }

    return null;
}

module.exports = validateProduct;