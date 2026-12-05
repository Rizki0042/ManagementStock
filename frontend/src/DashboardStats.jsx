function DashboardStats({ products }) {
    const totalProducts = products.length;

    const totalStock = products.reduce((total, product) => {
        return total + product.stok;
    }, 0);

    const inventoryValue = products.reduce((total, product) => {
        return total + product.harga * product.stok;
    }, 0);

    const lowStock = products.filter((product) => product.stok <= 5).length;

    const stats = [
        {
            title: "Total Produk",
            value: totalProducts,
        },
        {
            title: "Total Stok",
            value: totalStock,
        },
        {
            title: "Nilai Inventaris",
            value: `Rp ${inventoryValue.toLocaleString("id-ID")}`,
        },
        {
            title: "Stok Menipis",
            value: lowStock,
        },
    ];

    return (
        <section className="dashboard-stats">
            {stats.map((stat) => (
                <div className="stat-card" key={stat.title}>
                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                </div>
            ))}
        </section>
    );
}

export default DashboardStats;
