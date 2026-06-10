import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";
import { signOut } from "./action";
import Link from 'next/link';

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

      <div className="flex flex-col gap-4 mt-8">
        {/* card Listening */}
        <Link href="/listening" className="flex items-center gap-4 p-6 border border-gray-200 rounded-2xl hover:border-gray-400 hover:bg-white/90 transition-all group">
          <span className="text-2xl">🎧</span>
          <div>
            <p className="font-semibold group-hover:text-black transition-colors">Listening</p>
            <p className="text-sm text-gray-400 mt-0.5 group-hover:text-gray-600 transition-colors">Practice with real audio</p>
          </div>
        </Link>


        {/* card Speaking */}
        <Link href="/speaking" className="flex items-center gap-4 p-6 border border-gray-200 rounded-2xl hover:border-gray-400 hover:bg-white/90 transition-all group">
          <span className="text-2xl">🗣️</span>
          <div>
            <p className="font-semibold group-hover:text-black transition-colors">Speaking</p>
            <p className="text-sm text-gray-400 mt-0.5 group-hover:text-gray-600 transition-colors">Practice conversation with AI</p>
          </div>
        </Link>
      </div>
    </main>
  );
}