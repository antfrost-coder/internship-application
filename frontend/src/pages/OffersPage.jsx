// src/pages/OffersPage.jsx
import useOffers from '../hooks/useOffers'
import useCompanies from '../hooks/useCompanies'
import OfferRow from '../components/OfferRow'
import OfferForm from '../components/OfferForm'

export default function OffersPage() {
  const { offers, loading, error, reload, deleteOffer, toggleOfferStatus } =
    useOffers()
  const { companies } = useCompanies()

  if (loading) return <p>Loading offers...</p>

  return (
    <div>
      <h2>Offers</h2>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      <OfferForm companies={companies} onCreated={reload} />
      <button onClick={reload}>Refresh</button>
      {offers.length === 0 ? (
        <p>No offers yet. Add one above!</p>
      ) : (
        <ul>
          {offers.map((o) => (
            <OfferRow
              key={o._id}
              offer={o}
              onDelete={deleteOffer}
              onToggleStatus={toggleOfferStatus}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
