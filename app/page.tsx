export default function Home() {
  return (
    <main className="min-h-screen p-10">
      <h1 className="text-4xl font-bold mb-6">
        English Learning App
      </h1>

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
  )
}