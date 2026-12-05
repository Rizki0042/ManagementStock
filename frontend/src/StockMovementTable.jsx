
import { useState } from "react";

function StockMovementTable({ movements, loading }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  function formatDate(date) {
    return new Date(date).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getProductName(movement) {
    return (
      movement.product_name ||
      movement.nama_produk ||
      movement.nama ||
      `Produk #${movement.product_id}`
    );
  }

  function getUsername(movement) {
    return (
      movement.username ||
      movement.created_by_username ||
      "-"
    );
  }

  const filteredMovements = movements.filter((movement) => {
    const keyword = searchTerm.toLowerCase().trim();

    const matchesSearch =
      getProductName(movement).toLowerCase().includes(keyword) ||
      (movement.note || "").toLowerCase().includes(keyword) ||
      getUsername(movement).toLowerCase().includes(keyword);

    const matchesType =
      typeFilter === "all" || movement.type === typeFilter;

    const movementDate = new Date(movement.created_at);

    const start = startDate
      ? new Date(`${startDate}T00:00:00`)
      : null;

    const end = endDate
      ? new Date(`${endDate}T23:59:59.999`)
      : null;

    const matchesStartDate =
      !start || movementDate >= start;

    const matchesEndDate =
      !end || movementDate <= end;

    return (
      matchesSearch &&
      matchesType &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  const invalidDateRange =
    startDate && endDate && startDate > endDate;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMovements.length / itemsPerPage),
  );

  const activePage = Math.min(currentPage, totalPages);

  const startIndex = (activePage - 1) * itemsPerPage;

  const paginatedMovements = filteredMovements.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  function resetPage() {
    setCurrentPage(1);
  }

  function handleResetFilter() {
    setSearchTerm("");
    setTypeFilter("all");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Riwayat Pergerakan Stok</h2>
          <p>Daftar transaksi barang masuk dan keluar</p>
        </div>

        <span className="product-count">
          {filteredMovements.length} dari {movements.length} transaksi
        </span>
      </div>

      <div className="movement-filters">
        <input
          type="text"
          placeholder="Cari produk, catatan, atau username..."
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            resetPage();
          }}
        />

        <select
          value={typeFilter}
          onChange={(event) => {
            setTypeFilter(event.target.value);
            resetPage();
          }}
        >
          <option value="all">Semua Transaksi</option>
          <option value="in">Barang Masuk</option>
          <option value="out">Barang Keluar</option>
        </select>
      </div>

      <div className="movement-date-filters">
        <div className="form-field">
          <label htmlFor="start-date">Dari Tanggal</label>
          <input
            id="start-date"
            type="date"
            value={startDate}
            max={endDate || undefined}
            onChange={(event) => {
              setStartDate(event.target.value);
              resetPage();
            }}
          />
        </div>

        <div className="form-field">
          <label htmlFor="end-date">Sampai Tanggal</label>
          <input
            id="end-date"
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(event) => {
              setEndDate(event.target.value);
              resetPage();
            }}
          />
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleResetFilter}
        >
          Reset Filter
        </button>
      </div>

      {loading ? (
        <p>Memuat riwayat stok...</p>
      ) : invalidDateRange ? (
        <div className="empty-state">
          Tanggal awal tidak boleh melebihi tanggal akhir.
        </div>
      ) : filteredMovements.length === 0 ? (
        <div className="empty-state">
          {movements.length === 0
            ? "Belum ada riwayat pergerakan stok."
            : "Tidak ada transaksi yang sesuai dengan filter."}
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table className="product-table">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>Jenis</th>
                  <th>Jumlah</th>
                  <th>Catatan</th>
                  <th>Dicatat Oleh</th>
                  <th>Waktu</th>
                </tr>
              </thead>

              <tbody>
                {paginatedMovements.map((movement) => (
                  <tr key={movement.id}>
                    <td>{getProductName(movement)}</td>

                    <td>
                      <span
                        className={
                          movement.type === "in"
                            ? "stock-normal"
                            : "stock-low"
                        }
                      >
                        {movement.type === "in"
                          ? "Barang Masuk"
                          : "Barang Keluar"}
                      </span>
                    </td>

                    <td>{movement.quantity}</td>
                    <td>{movement.note || "-"}</td>
                    <td>{getUsername(movement)}</td>
                    <td>{formatDate(movement.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="movement-pagination">
            <div className="page-size">
              <label htmlFor="movement-page-size">
                Tampilkan:
              </label>

              <select
                id="movement-page-size"
                value={itemsPerPage}
                onChange={(event) => {
                  setItemsPerPage(Number(event.target.value));
                  resetPage();
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>

              <span>transaksi</span>
            </div>

            <div className="page-navigation">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={activePage === 1}
                onClick={() => setCurrentPage(activePage - 1)}
              >
                Sebelumnya
              </button>

              <span>
                Halaman {activePage} dari {totalPages}
              </span>

              <button
                type="button"
                className="btn btn-secondary"
                disabled={activePage === totalPages}
                onClick={() => setCurrentPage(activePage + 1)}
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

export default StockMovementTable;
