import { HeadContent, Link, Scripts, createRootRoute } from '@tanstack/react-router'

import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'EduAI Hub' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-slate-50">
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 font-bold text-lg text-blue-700 [&.active]:text-blue-700">
              <span>🎓</span>
              <span>EduAI Hub</span>
            </Link>
            <div className="flex items-center gap-1 ml-2">
              <Link
                to="/notes"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors [&.active]:bg-blue-50 [&.active]:text-blue-700"
              >
                📝 Notes Maker
              </Link>
              <Link
                to="/analyzer"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors [&.active]:bg-blue-50 [&.active]:text-blue-700"
              >
                📊 Test Analyzer
              </Link>
            </div>
          </div>
        </nav>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
