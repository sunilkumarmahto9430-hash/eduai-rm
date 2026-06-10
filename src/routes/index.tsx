import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function FeatureCard({
  icon,
  title,
  description,
  href,
  cta,
  gradient,
}: {
  icon: string
  title: string
  description: string
  href: string
  cta: string
  gradient: string
}) {
  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100 flex flex-col gap-4 hover:shadow-xl transition-shadow">
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${gradient}`}>
        {icon}
      </div>
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">{title}</h2>
        <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
      </div>
      <Link
        to={href}
        className="mt-auto inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
      >
        {cta}
        <span>→</span>
      </Link>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-white">{value}</div>
      <div className="text-blue-200 text-sm mt-1">{label}</div>
    </div>
  )
}

function HomePage() {
  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700 text-white">
        <div className="max-w-6xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            AI-Powered Education Tools
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold mb-4 tracking-tight">
            🎓 EduAI Hub
          </h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-10">
            Smart AI solutions for schools — analyze test papers and create beautiful study notes in seconds.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/notes"
              className="bg-white text-blue-700 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-lg"
            >
              📝 Create Notes
            </Link>
            <Link
              to="/analyzer"
              className="bg-white/10 border border-white/30 text-white font-bold px-6 py-3 rounded-xl hover:bg-white/20 transition-colors"
            >
              📊 Analyze Test Paper
            </Link>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 pb-10">
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto border-t border-white/20 pt-10">
            <Stat value="2" label="AI Tools" />
            <Stat value="∞" label="Topics" />
            <Stat value="⚡" label="Instant Results" />
          </div>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-center text-3xl font-bold text-slate-800 mb-3">Choose a Tool</h2>
        <p className="text-center text-slate-500 mb-10">Two powerful AI tools designed for modern classrooms</p>
        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          <FeatureCard
            icon="📝"
            title="AI Notes Maker"
            description="Enter any subject topic and instantly receive comprehensive, well-structured study notes. Perfect for exam preparation, revision, or learning something new."
            href="/notes"
            cta="Create Notes"
            gradient="bg-blue-50"
          />
          <FeatureCard
            icon="📊"
            title="AI Test Paper Analyzer"
            description="Upload a test paper (image or PDF) and get a detailed AI-powered analysis: topics covered, difficulty level, key concepts, and targeted study recommendations."
            href="/analyzer"
            cta="Analyze Paper"
            gradient="bg-violet-50"
          />
        </div>
      </div>

      {/* How it works */}
      <div className="bg-white border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <h2 className="text-center text-3xl font-bold text-slate-800 mb-10">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            {[
              { step: '1', title: 'Choose a Tool', desc: 'Pick the AI Notes Maker or Test Paper Analyzer based on your need.' },
              { step: '2', title: 'Provide Input', desc: 'Type a topic for notes, or upload your test paper file.' },
              { step: '3', title: 'Get Results', desc: 'AI generates structured notes or a detailed paper analysis instantly.' },
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center">
                  {item.step}
                </div>
                <h3 className="font-semibold text-slate-800">{item.title}</h3>
                <p className="text-sm text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="bg-slate-900 text-slate-400 text-center py-6 text-sm">
        © 2026 EduAI Hub — Smart AI Solutions for Schools
      </footer>
    </div>
  )
}
