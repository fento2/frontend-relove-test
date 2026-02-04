"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";


export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false)
    const router = useRouter()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        try {
            const res = await fetch("http://localhost:8000/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Something went wrong");
            }

            localStorage.setItem("accessToken", data.accessToken);
            localStorage.setItem("refreshToken", data.refreshToken);
            localStorage.setItem('role', data.role)


            alert(`welcome ${data.email}`)
            router.replace("/")
            setEmail("");
            setPassword("");
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            console.log(err)
            setError(err.message);
        }
    };


    return (
        <main className="w-full h-screen text-black flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
                <h1 className="text-2xl font-bold mb-6 text-center ">Login</h1>

                <form className="flex flex-col gap-4" onSubmit={handleLogin}>
                    <input
                        type="email"
                        placeholder="Email"
                        className="p-3 border rounded"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <div className="w-full relative">

                        <input
                            type={!showPassword ? "password" : "text"}
                            placeholder="Password"
                            className="p-3 border rounded w-full"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <button className="absolute top-3 right-2 border"
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}>{showPassword ? "hide" : "show"}</button>
                    </div>


                    <button
                        type="submit"
                        className="bg-black text-white p-3 rounded"
                    >
                        Login
                    </button>
                </form>

                {error && (
                    <p className="mt-4 text-center text-red-500">{error}</p>
                )}


                <p className="mt-4 text-center text-gray-600">
                    Sudah punya akun?{" "}
                    <Link href="/login" className="text-blue-500 font-medium hover:underline">
                        Login
                    </Link>
                </p>
            </div>
        </main>
    );
}
