import { cookies } from "next/headers";

export async function getTransactions() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("bf_token")?.value;

    const res = await fetch(`${process.env.BACKEND_URL}/transaction`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // Se não estiver OK, consome como texto e sai da função
    if (!res.ok) {
      const errorText = await res.text().catch(() => "Erro desconhecido");
      console.error("Error fetching transactions:", res.status, errorText);
      return [];
    }

    // Se chegou aqui, res.ok é true e o corpo ainda não foi lido
    return await res.json();

  } catch (error) {
    console.error("Network or Parsing Error:", error);
    return [];
  }
}