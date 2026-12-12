import { ArrowRight, ImagePlus, Pencil, Plus, Store, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import Button from '../components/Button'
import InputField from '../components/InputField'
import LoadingSpinner from '../components/LoadingSpinner'
import { formatPrice } from '../lib/formatPrice'
import { useAuth } from '../context/useAuth'
import { api, getToken } from '../services/api'

const emptyProduct = { title: '', price: '', image: '' }

function getId(product) {
  return product._id || product.id
}

function belongsToUser(product, userId) {
  const sellerId = product.sellerId?._id || product.sellerId
  return String(sellerId) === String(userId)
}

async function fetchOwnedProducts(user) {
  const result = await api.listProducts(getToken(), 100)
  return Array.isArray(result)
    ? result.filter((product) => belongsToUser(product, user.id))
    : []
}

export default function SellerDashboard() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyProduct)
  const [editingId, setEditingId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setProducts(await fetchOwnedProducts(user))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    let active = true
    fetchOwnedProducts(user)
      .then((ownedProducts) => { if (active) setProducts(ownedProducts) })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user])

  function resetForm() {
    setForm(emptyProduct)
    setEditingId('')
  }

  function startEditing(product) {
    setForm({ title: product.title || '', price: String(product.price ?? ''), image: product.image || '' })
    setEditingId(getId(product))
    setError('')
    setNotice('')
    document.getElementById('seller-product-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    const price = Number(form.price)
    if (!Number.isFinite(price) || price < 0) {
      setError('Enter a valid price of zero or more.')
      return
    }
    try {
      const imageUrl = new URL(form.image.trim())
      if (!['http:', 'https:'].includes(imageUrl.protocol)) throw new Error()
    } catch {
      setError('Enter a valid image URL beginning with http:// or https://.')
      return
    }

    setSaving(true)
    const productData = { title: form.title.trim(), price, image: form.image.trim() }
    try {
      if (editingId) {
        await api.updateProduct(editingId, productData, getToken())
        setNotice('Your product has been updated.')
      } else {
        await api.createProduct(productData, getToken())
        setNotice('Your product has been added.')
      }
      resetForm()
      await loadProducts()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete “${product.title}”? This cannot be undone.`)) return
    setError('')
    setNotice('')
    try {
      await api.deleteProduct(getId(product), getToken())
      setProducts((current) => current.filter((item) => getId(item) !== getId(product)))
      setNotice('Your product has been deleted.')
      if (editingId === getId(product)) resetForm()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <div className="seller-page">
      <section className="seller-heading">
        <div>
          <span className="eyebrow"><Store size={14} /> Seller studio</span>
          <h1>Your shop,<br /><span>your way.</span></h1>
          <p>Manage your live product listings from one place.</p>
        </div>
        <div className="seller-stat"><span>YOUR LISTINGS</span><strong>{loading ? '—' : products.length.toString().padStart(2, '0')}</strong></div>
      </section>

      <div className="seller-layout">
        <section className="seller-listing-panel">
          <div className="seller-panel-heading"><div><span className="eyebrow">The collection</span><h2>Your products</h2></div><span className="listing-count">{products.length}</span></div>
          {loading ? <LoadingSpinner label="Loading your listings..." /> : error && !products.length ? (
            <div className="inline-error" role="alert">{error}</div>
          ) : products.length ? (
            <div className="seller-list">
              {products.map((product) => (
                <article className="seller-product" key={getId(product)}>
                  <img src={product.image} alt="" onError={(event) => { event.currentTarget.hidden = true }} />
                  <div className="seller-product-info"><h3>{product.title}</h3><span>{formatPrice(product.price)}</span></div>
                  <div className="seller-product-actions">
                    <button className="icon-button" type="button" aria-label={`Edit ${product.title}`} onClick={() => startEditing(product)}><Pencil size={17} /></button>
                    <button className="icon-button icon-danger" type="button" aria-label={`Delete ${product.title}`} onClick={() => handleDelete(product)}><Trash2 size={17} /></button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="seller-empty"><ImagePlus size={25} /><h3>Your shop is ready</h3><p>Add your first product and it will appear here.</p><button className="text-link" type="button" onClick={() => document.getElementById('product-title')?.focus()}>Add a listing <ArrowRight size={16} /></button></div>
          )}
        </section>

        <section className="seller-form-panel" id="seller-product-form">
          <div className="seller-panel-heading">
            <div><span className="eyebrow">{editingId ? 'Make it just right' : 'Add something good'}</span><h2>{editingId ? 'Edit product' : 'New product'}</h2></div>
            {editingId && <button className="icon-button" type="button" onClick={resetForm} aria-label="Cancel editing"><X size={18} /></button>}
          </div>
          <form onSubmit={handleSubmit}>
            <InputField id="product-title" label="Product title" placeholder="What are you selling?" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={200} required />
            <InputField id="product-price" label="Price (INR)" type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required />
            <InputField id="product-image" label="Product image URL" type="url" placeholder="https://example.com/image.jpg" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} maxLength={2048} required />
            <p className="form-helper">Use a public image URL so shoppers can see your product.</p>
            {error && <div className="form-alert" role="alert">{error}</div>}
            {notice && <div className="notice-banner" role="status">{notice}</div>}
            <Button className="seller-submit" type="submit" disabled={saving}>{saving ? 'Saving...' : <>{editingId ? 'Save changes' : <><Plus size={17} /> Add product</>} <ArrowRight size={17} /></>}</Button>
          </form>
        </section>
      </div>
    </div>
  )
}
