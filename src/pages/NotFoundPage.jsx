import { Link } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'

export default function NotFoundPage() {
  return <EmptyState icon="search" title="404 – page not found" description="That route doesn’t exist." action={<Link to="/" className="font-semibold text-indigo-600">Go to dashboard</Link>} />
}
