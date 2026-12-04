import { useCallback, useEffect, useState } from 'react'
import { Activity, Briefcase, CheckCircle2, Database, RefreshCw, Shield, Users } from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'

const STAT_CARDS = [
  { key: 'users', label: 'Users', icon: Users },
  { key: 'activeUsers', label: 'Active users', icon: Activity },
  { key: 'categories', label: 'Categories', icon: Database },
  { key: 'jobs', label: 'Jobs', icon: Briefcase },
  { key: 'skillOffers', label: 'Skill offers', icon: CheckCircle2 },
  { key: 'applications', label: 'Applications', icon: Users },
  { key: 'sessions', label: 'Sessions', icon: Activity },
  { key: 'reviews', label: 'Reviews', icon: Shield },
  { key: 'creditTransactions', label: 'Credit transactions', icon: Database },
]

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [databaseConnected, setDatabaseConnected] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [summary, userList] = await Promise.all([
        api('/admin/summary'),
        api('/admin/users'),
      ])
      setStats(summary.stats)
      setUsers(userList.users || [])
      setDatabaseConnected(summary.database === 'connected')
    } catch (err) {
      setDatabaseConnected(false)
      setError(err.message || 'Failed to load admin panel')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const toggleUser = async (target) => {
    const isActive = !target.isActive
    if (!confirm(`${isActive ? 'Enable' : 'Disable'} ${target.email}?`)) return

    setBusyId(target.id)
    setError('')
    try {
      await api(`/admin/users/${target.id}/status`, {
        method: 'PATCH',
        body: { isActive },
      })
      await load()
    } catch (err) {
      setError(err.message || 'Failed to update user')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-sm text-forest-600">
            <Shield className="w-4 h-4" />
            Admin: {user?.name}
          </div>
          <h1 className="mt-1 text-2xl md:text-3xl font-display font-bold text-forest-800">
            Database Admin Panel
          </h1>
          <p className="mt-1 text-sm text-forest-600">
            Live database totals and account access management.
          </p>
        </div>
        <button type="button" onClick={load} className="btn-secondary text-sm" disabled={loading}>
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className={`mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${
        databaseConnected ? 'bg-green-50 text-green-800' : 'bg-gray-100 text-gray-700'
      }`}>
        <span className={`h-2 w-2 rounded-full ${databaseConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
        {databaseConnected ? 'Database connected' : 'Database status unavailable'}
      </div>

      {error && (
        <div role="alert" className="mb-6 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading && !stats ? (
        <div className="py-12 text-center text-forest-500">Loading database summary...</div>
      ) : !stats ? (
        <div className="card py-12 text-center text-forest-500">Database summary is unavailable.</div>
      ) : (
        <>
          <section aria-label="Database totals" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {STAT_CARDS.map(({ key, label, icon: Icon }) => (
              <div key={key} className="card flex items-center gap-3 p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50">
                  <Icon className="h-5 w-5 text-forest-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-forest-800">{stats?.[key] ?? 0}</p>
                  <p className="text-sm text-forest-500">{label}</p>
                </div>
              </div>
            ))}
          </section>

          <section className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 p-5">
              <div>
                <h2 className="text-lg font-semibold text-forest-800">User accounts</h2>
                <p className="text-sm text-forest-500">Showing the latest {users.length} accounts.</p>
              </div>
              <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-medium text-forest-700">
                Admin-only controls
              </span>
            </div>
            {users.length === 0 ? (
              <p className="p-8 text-center text-sm text-forest-500">No user accounts found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-cream-50 text-xs uppercase tracking-wide text-forest-500">
                    <tr>
                      <th className="px-5 py-3">Account</th>
                      <th className="px-5 py-3">User ID</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Credits</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-200">
                    {users.map((account) => (
                      <tr key={account.id}>
                        <td className="px-5 py-4">
                          <p className="font-medium text-forest-800">{account.name}</p>
                          <p className="text-forest-500">{account.email}</p>
                        </td>
                        <td className="max-w-44 break-all px-5 py-4 font-mono text-xs text-forest-500">
                          {account.id}
                        </td>
                        <td className="px-5 py-4 capitalize text-forest-700">{account.role}</td>
                        <td className="px-5 py-4 text-forest-700">{account.timeCredits}</td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            account.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                          }`}>
                            {account.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => toggleUser(account)}
                            disabled={busyId === account.id || account.id === user?.id}
                            className="rounded-full border border-cream-300 px-3 py-1.5 text-xs font-medium text-forest-700 hover:bg-cream-50 disabled:cursor-not-allowed disabled:opacity-50"
                            title={account.id === user?.id ? 'You cannot disable your own account' : undefined}
                          >
                            {busyId === account.id ? 'Saving...' : account.isActive ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
