import { Link } from 'react-router-dom'

export default function NotFound({ lang }) {
  const isBangla = lang === 'bn'
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-forest-500">404</p>
      <h1 className="mt-2 text-3xl font-display font-bold text-forest-800">
        {isBangla ? 'পাতাটি পাওয়া যায়নি' : 'Page not found'}
      </h1>
      <Link to="/" className="btn-primary mt-6 inline-flex">
        {isBangla ? 'হোমে ফিরে যান' : 'Back to home'}
      </Link>
    </div>
  )
}
