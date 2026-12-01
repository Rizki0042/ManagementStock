import { useState } from "react";

function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch("http://localhost:3000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ username, password}),
                }
            );

            const data = await response.json();

            if(!response.ok) {
                throw new Error(data.message);
            }

            onLogin(data.data)
        } catch (error) {
            console.error(error);
            setError(error.message || "Gagal Login");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h1>Login StockManajemen</h1>

            {error && <p>{error}</p>}

            <form onSubmit={handleSubmit}>
                <input type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                />
                <input type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>
            </form>
        </div>
    )
}

export default Login;