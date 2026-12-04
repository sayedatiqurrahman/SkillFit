const TAKA = '\u09F3'

export function formatBudget(min, max) {
  const f = (n) => TAKA + Number(n).toLocaleString('en-US')
  if (min != null && max != null) return min === max ? f(min) : `${f(min)} \u2013 ${f(max)}`
  if (min != null) return `${f(min)}+`
  if (max != null) return `Up to ${f(max)}`
  return 'Negotiable'
}

export function serializeJob(job) {
  const o = job.toObject ? job.toObject() : job
  const p = o.postedBy
  const hiredUser = o.hiredUser ?? o.hiredUserId
  const populated = p && typeof p === 'object' && p.name
  return {
    id: String(o.id ?? o._id),
    title: o.title,
    titleBn: o.titleBn || o.title,
    description: o.description,
    descriptionBn: o.descriptionBn || null,
    category: o.category,
    type: o.type,
    location: o.location,
    city: o.city || null,
    budgetMin: o.budgetMin ?? null,
    budgetMax: o.budgetMax ?? null,
    budget: formatBudget(o.budgetMin, o.budgetMax),
    tag: o.tag || null,
    status: o.status,
    applicationsCount: o.applicationsCount || 0,
    hiredUser: hiredUser
      ? (typeof hiredUser === 'object' && hiredUser.name
          ? { id: String(hiredUser.id ?? hiredUser._id), name: hiredUser.name, phone: hiredUser.phone || null }
          : { id: String(hiredUser.id ?? hiredUser._id ?? hiredUser) })
      : null,
    postedBy: populated
      ? { id: String(p.id ?? p._id), name: p.name, location: p.location || null }
      : { id: String(p?.id ?? p?._id ?? o.postedById ?? p) },
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  }
}