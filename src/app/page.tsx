"use client"
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type DataType = {
  _id: string,
  email: string,
  role: string
}

export default function Home() {
  const [data, setData] = useState<DataType[]>([])
  const router = useRouter()


  const getAccessToken = async (): Promise<string | null> => {
    try {
      const res = await fetch(`http://localhost:8000/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: localStorage.getItem("refreshToken") })
      });

      if (!res.ok) throw new Error("Failed to refresh token");

      const result = await res.json();
      const newAccessToken = result.accessToken;
      localStorage.setItem("accessToken", newAccessToken);

      return newAccessToken;

    } catch (error) {
      console.log("Refresh token failed:", error);
      return null;
    }
  }


  const getData = async (endPoint: string) => {
    try {
      let accessToken = localStorage.getItem("accessToken");


      const res = await fetch(`http://localhost:8000/users/${endPoint}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`,
        },
      });

      const result = await res.json();

      if (!res.ok) {

        if (result.message === "Token expired") {
          accessToken = await getAccessToken();
          if (accessToken) {
            return getData(endPoint);
          } else {
            router.replace('/login');
            throw new Error("Session expired, please login again");
          }
        } else {
          throw new Error(result.message || "Failed to fetch data");
        }
      }

      if (endPoint === 'me') {
        setData([result]);
      } else {
        setData(result);
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.log(error.message);
    }
  };

  useEffect(() => {
    const role = localStorage.getItem("role")
    if (role === 'user') {
      getData('me')
    } else if (role === 'admin') {
      getData('all')
    } else {
      router.replace('/login')
    }
  }, [])

  return (
    <main className="w-full min-h-screen flex flex-col items-center text-black bg-gray-100 p-4">

      <div className="w-full max-w-3xl flex justify-end mb-4">
        <button
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          onClick={() => {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");
            localStorage.removeItem("role");
            router.replace("/login")
          }}
        >
          Log out
        </button>
      </div>

      {/* Card tabel */}
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl">
        <h1 className="text-2xl font-bold mb-4">Users</h1>

        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-200">
            <tr>
              <th className="border px-4 py-2">ID</th>
              <th className="border px-4 py-2">Email</th>
              <th className="border px-4 py-2">Role</th>
            </tr>
          </thead>
          <tbody>
            {data.map((user) => (
              <tr key={user._id} className="text-center">
                <td className="border px-4 py-2">{user._id}</td>
                <td className="border px-4 py-2">{user.email}</td>
                <td className="border px-4 py-2">{user.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>

  );
}
