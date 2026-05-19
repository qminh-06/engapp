import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";
import { signOut } from "./action";

export default async function Home() {
  const supabase = await createClient(); 
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen p-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold">
          English Learning App
        </h1>

        <form action={signOut}>
          <button className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
            Log out
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <div className="border p-4 rounded-xl">
          <h2 className="text-2xl font-semibold">
            🎧 Listening
          </h2>
          <p>Practice with real audio</p>
        </div>

        <div className="border p-4 rounded-xl">
          <h2 className="text-2xl font-semibold">
            🗣️ Speaking
          </h2>
          <p>Talk with AI</p>
        </div>
      </div>
    </main>
  );
}