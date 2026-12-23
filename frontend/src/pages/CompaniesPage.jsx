// src/pages/CompaniesPage.jsx
import useCompanies from '../hooks/useCompanies'
import CompanyRow from '../components/CompanyRow'
import CompanyForm from '../components/CompanyForm'

export default function CompaniesPage() {
  const { companies, loading, error, reload, deleteCompany, updateCompanyCity } =
    useCompanies()

  if (loading) return <p>Loading companies...</p>

  return (
    <div>
      <h2>Companies</h2>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      <CompanyForm onCreated={reload} />
      <button onClick={reload}>Refresh</button>
      {companies.length === 0 ? (
        <p>No companies yet. Add one above!</p>
      ) : (
        <ul>
          {companies.map((c) => (
            <CompanyRow
              key={c._id}
              company={c}
              onDelete={deleteCompany}
              onUpdateCity={updateCompanyCity}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
