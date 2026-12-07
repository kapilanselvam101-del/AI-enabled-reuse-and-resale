import { useEffect, useState } from 'react'
import './App.css'

const API = 'http://127.0.0.1:8000'

const categoryIcons = {
  Electronics: '💻',
  Books: '📚',
  Furniture: '🪑',
  Fashion: '👕',
  Sports: '⚽',
  'Home & Living': '🏠'
}

function App() {
  const [page, setPage] = useState('home')
  const [notice, setNotice] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [user, setUser] = useState(null)

  const [backendStatus, setBackendStatus] = useState('Checking...')
  const [backendMessage, setBackendMessage] = useState('')
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [productNotice, setProductNotice] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')

  const [myListings, setMyListings] = useState([])
  const [myListingsLoading, setMyListingsLoading] = useState(false)
  const [myListingsNotice, setMyListingsNotice] = useState('')
  const [editingProductId, setEditingProductId] = useState(null)
  const [editNotice, setEditNotice] = useState('')

  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const [cart, setCart] = useState({ items: [], item_count: 0, total: 0 })
  const [cartNotice, setCartNotice] = useState('')
  const [cartLoading, setCartLoading] = useState(false)
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)

  useEffect(() => {
    checkBackend()
    loadMarketplace()
  }, [])

  useEffect(() => {
    if (accessToken) {
      loadCart()
      loadMyListings(accessToken)
    }
  }, [accessToken])

  async function checkBackend() {
    try {
      const response = await fetch(`${API}/`)
      if (!response.ok) throw new Error('Backend unavailable')
      const data = await response.json()
      setBackendStatus('Connected')
      setBackendMessage(data.message)
    } catch {
      setBackendStatus('Disconnected')
      setBackendMessage('Backend connection failed')
    }
  }

  async function loadMarketplace() {
    setLoadingProducts(true)
    try {
      const [categoryResponse, productResponse] = await Promise.all([
        fetch(`${API}/categories`),
        fetch(`${API}/products`)
      ])

      if (!categoryResponse.ok || !productResponse.ok) {
        throw new Error('Unable to load marketplace')
      }

      setCategories(await categoryResponse.json())
      setProducts(await productResponse.json())
      setProductNotice('')
    } catch {
      setProductNotice('Unable to load marketplace. Please refresh the page.')
    } finally {
      setLoadingProducts(false)
    }
  }

  async function loadMyListings(token = accessToken) {
    if (!token) return
    setMyListingsLoading(true)

    try {
      const response = await fetch(`${API}/my-products`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.detail || 'Unable to load your listings')

      setMyListings(data)
      setMyListingsNotice('')
    } catch (error) {
      setMyListingsNotice(error.message)
    } finally {
      setMyListingsLoading(false)
    }
  }

  async function loadCart() {
    if (!accessToken) return
    setCartLoading(true)

    try {
      const response = await fetch(`${API}/cart`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.detail || 'Unable to load cart')

      setCart(data)
      setCartNotice('')
    } catch (error) {
      setCartNotice(error.message)
    } finally {
      setCartLoading(false)
    }
  }

  async function loadOrders() {
    if (!accessToken) return
    setOrdersLoading(true)

    try {
      const response = await fetch(`${API}/orders`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.detail || 'Unable to load orders')

      setOrders(data)
    } catch (error) {
      setNotice(error.message)
    } finally {
      setOrdersLoading(false)
    }
  }

  function requireLogin(message) {
    if (!user || !accessToken) {
      setNotice(message)
      setPage('login')
      return false
    }
    return true
  }

  function openSell() {
    setNotice('')
    if (!requireLogin('Please log in before publishing a product.')) return
    setPage('sell')
  }

  async function openCart() {
    if (!requireLogin('Please log in to view your cart.')) return
    setPage('cart')
    await loadCart()
  }

  async function openOrders() {
    if (!requireLogin('Please log in to view your orders.')) return
    setNotice('')
    setPage('orders')
    await loadOrders()
  }

  async function openMyListings() {
    if (!requireLogin('Please log in to view your listings.')) return
    setPage('my-listings')
    await loadMyListings()
  }

  async function handleAuth(event) {
    event.preventDefault()
    setNotice('Please wait...')

    const formData = new FormData(event.currentTarget)
    const isRegister = page === 'register'
    const endpoint = isRegister ? '/register' : '/login'

    const requestData = isRegister
      ? {
          name: formData.get('name'),
          email: formData.get('email'),
          password: formData.get('password')
        }
      : {
          email: formData.get('email'),
          password: formData.get('password')
        }

    try {
      const response = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      })

      const data = await response.json()

      if (!response.ok) {
        setNotice(data.detail || 'Something went wrong.')
        return
      }

      if (isRegister) {
        setNotice('Account created successfully! Please log in.')
        setPage('login')
        return
      }

      const token = data.access_token

      const profileResponse = await fetch(`${API}/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (!profileResponse.ok) {
        setNotice('Unable to load your profile. Please log in again.')
        return
      }

      const profileData = await profileResponse.json()

      setAccessToken(token)
      setUser(profileData)
      setNotice('')
      setPage('dashboard')
      await loadMyListings(token)
    } catch {
      setNotice('Unable to connect to the server. Please try again.')
    }
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setProductNotice('Please select a JPG, PNG, or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setProductNotice('Image must be smaller than 5 MB.')
      event.target.value = ''
      return
    }

    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
    setProductNotice('')
  }

  function removeSelectedImage() {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setSelectedImage(null)
    setImagePreview('')
  }

  async function handleProductSubmit(event) {
    event.preventDefault()

    const form = event.currentTarget
    setProductNotice('Publishing your product...')

    const formData = new FormData(form)

    const productData = {
      title: formData.get('title'),
      description: formData.get('description'),
      price: Number(formData.get('price')),
      condition: formData.get('condition'),
      category_id: Number(formData.get('category_id'))
    }

    try {
      const response = await fetch(`${API}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(productData)
      })

      const data = await response.json()

      if (!response.ok) {
        setProductNotice(data.detail || 'Unable to publish product.')
        return
      }

      if (selectedImage) {
        setProductNotice('Product created! Uploading image...')

        const imageData = new FormData()
        imageData.append('image', selectedImage)

        const imageResponse = await fetch(
          `${API}/products/${data.id}/image`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${accessToken}` },
            body: imageData
          }
        )

        const imageResult = await imageResponse.json()

        if (!imageResponse.ok) {
          setProductNotice(
            `Product published, but image upload failed: ${
              imageResult.detail || 'Please try again.'
            }`
          )
          await loadMarketplace()
          await loadMyListings()
          return
        }
      }

      setProductNotice('Product and image published successfully!')

      form.reset()
      removeSelectedImage()

      await loadMarketplace()
      await loadMyListings()

      setPage('my-listings')
    } catch {
      setProductNotice('Unable to connect to the server.')
    }
  }

  async function handleUpdateProduct(event, productId) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    const productData = {
      title: formData.get('title'),
      description: formData.get('description'),
      price: Number(formData.get('price')),
      condition: formData.get('condition'),
      category_id: Number(formData.get('category_id'))
    }

    setEditNotice('Saving changes...')

    try {
      const response = await fetch(`${API}/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify(productData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to update product')
      }

      setEditNotice('Product updated successfully!')
      setEditingProductId(null)
      await loadMyListings()
      await loadMarketplace()
    } catch (error) {
      setEditNotice(error.message)
    }
  }

  async function addToCart(productId) {
    if (!requireLogin('Please log in before adding products to your cart.')) return
    setCartNotice('Adding product...')

    try {
      const response = await fetch(`${API}/cart/${productId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.detail || 'Unable to add product')

      setCartNotice(data.message || 'Added to cart')
      await loadCart()
    } catch (error) {
      setCartNotice(error.message)
    }
  }

  async function removeFromCart(productId) {
    setCartNotice('Removing product...')

    try {
      const response = await fetch(`${API}/cart/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.detail || 'Unable to remove product')

      setCartNotice(data.message || 'Removed from cart')
      await loadCart()
    } catch (error) {
      setCartNotice(error.message)
    }
  }

  async function checkout() {
    if (!cart.items.length) {
      setCartNotice('Your cart is empty.')
      return
    }

    const confirmed = window.confirm(
      'Continue with DEMO checkout? No real payment will be taken.'
    )
    if (!confirmed) return

    setCartNotice('Processing demo checkout...')

    try {
      const response = await fetch(`${API}/checkout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.detail || 'Demo checkout failed')

      setCartNotice(
        `${data.message} Order #${data.order_id} — ₹${Number(data.total_amount).toLocaleString('en-IN')}`
      )

      await loadCart()
      await loadMarketplace()
      await loadOrders()
      await loadMyListings()
    } catch (error) {
      setCartNotice(error.message)
    }
  }

  function logout() {
    setAccessToken('')
    setUser(null)
    setMyListings([])
    setCart({ items: [], item_count: 0, total: 0 })
    setOrders([])
    setNotice('')
    setProductNotice('')
    setCartNotice('')
    setMyListingsNotice('')
    setPage('home')
  }

  const visibleProducts = products.filter(product =>
    !selectedCategory ||
    String(product.category_id) === String(selectedCategory)
  )

  function money(value) {
    return `₹${Number(value || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`
  }

  function productImage(product) {
    return product.image_url
      ? `${API}${product.image_url}`
      : ''
  }

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand brand-button" onClick={() => setPage('home')}>
          <span className="brand-icon">R</span>
          <span>ReUse<span className="brand-ai">AI</span></span>
        </button>

        <nav className="nav-links">
          <button onClick={() => setPage('home')}>Home</button>
          <button onClick={() => {
            setPage('home')
            document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })
          }}>Categories</button>
          <button onClick={() => {
            setPage('home')
            document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
          }}>Explore</button>

          {user && (
            <>
              <button onClick={openOrders}>My Orders</button>
              <button onClick={openMyListings}>My Listings</button>
            </>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <button className="login-link" onClick={() => setPage('dashboard')}>
                My Account
              </button>
              <button className="login-link" onClick={openCart}>
                🛒 Cart ({cart.item_count || 0})
              </button>
            </>
          ) : (
            <button className="login-link" onClick={() => {
              setNotice('')
              setPage('login')
            }}>Login</button>
          )}

          <button className="sell-button" onClick={openSell}>
            + Sell an Item
          </button>
        </div>
      </header>

      {page === 'home' && (
        <main>

          <section className="hero" id="home">
            <div className="hero-content">
              <span className="eyebrow">♻ A smarter way to reuse</span>
              <h1>Give your unused things<span> a new life.</span></h1>
              <p>
                Discover pre-loved products, find great deals, and give useful
                things another chance with ReUse AI.
              </p>

              <div className="hero-actions">
                <button className="primary-button" onClick={() =>
                  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
                }>
                  Explore Marketplace →
                </button>
                <button className="secondary-button" onClick={openSell}>
                  Start Selling
                </button>
              </div>

              <div className="hero-note">
                <span>♻</span> Buy better. Reuse more. Waste less.
              </div>
            </div>

            <div className="hero-art">
              <div className="art-circle">
                <div className="art-card card-one">📱</div>
                <div className="art-card card-two">📚</div>
                <div className="art-card card-three">🎧</div>
                <div className="art-center">♻</div>
              </div>
              <span className="art-caption">Every item deserves another story.</span>
            </div>
          </section>

          <section className="categories section" id="categories">
            <div className="section-heading">
              <div>
                <span className="eyebrow">EXPLORE</span>
                <h2>Browse by category</h2>
              </div>
              <p>Find something useful for your everyday life.</p>
            </div>

            <div className="category-grid">
              {categories.map(category => (
                <button className="category-card" key={category.id}
                  onClick={() => {
                    setSelectedCategory(String(category.id))
                    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
                  }}>
                  <span className="category-icon">
                    {categoryIcons[category.name] || '📦'}
                  </span>
                  <span>{category.name}</span>
                  <span className="category-arrow">↗</span>
                </button>
              ))}
            </div>
          </section>

          <section className="products section" id="products">
            <div className="section-heading">
              <div>
                <span className="eyebrow">MARKETPLACE</span>
                <h2>Explore products</h2>
              </div>
              <span className="product-count">{visibleProducts.length} products</span>
            </div>

            <div style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
              marginBottom: '20px'
            }}>
              <button className="secondary-button" onClick={() => setSelectedCategory('')}>
                All products
              </button>
              {categories.map(category => (
                <button key={category.id} className="secondary-button"
                  onClick={() => setSelectedCategory(String(category.id))}>
                  {category.name}
                </button>
              ))}
            </div>

            {loadingProducts ? (
              <div className="empty-state"><h3>Loading marketplace...</h3></div>
            ) : visibleProducts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📦</div>
                <h3>No products available yet</h3>
                <p>
                  Our marketplace is just getting started. Be the first to
                  give an item a new home!
                </p>
                <button className="primary-button" onClick={openSell}>
                  List Your First Item →
                </button>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '20px'
              }}>
                {visibleProducts.map(product => (
                  <article key={product.id} style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '14px',
                    padding: '20px',
                    background: '#fff'
                  }}>
                    {productImage(product) ? (
                      <img
                        src={productImage(product)}
                        alt={product.title}
                        style={{
                          width: '100%',
                          height: '180px',
                          objectFit: 'cover',
                          borderRadius: '10px',
                          marginBottom: '12px'
                        }}
                      />
                    ) : (
                      <div style={{ fontSize: '38px', marginBottom: '12px' }}>
                        {categoryIcons[
                          categories.find(c => c.id === product.category_id)?.name
                        ] || '📦'}
                      </div>
                    )}

                    <h3>{product.title}</h3>
                    <p>{product.description}</p>
                    <h3>{money(product.price)}</h3>
                    <p>Condition: {product.condition}</p>
                    <p>
                      Category: {
                        categories.find(c => c.id === product.category_id)?.name || 'Other'
                      }
                    </p>
                    <button className="primary-button" onClick={() => addToCart(product.id)}>
                      Add to Cart 🛒
                    </button>
                  </article>
                ))}
              </div>
            )}

            {productNotice && <p role="status">{productNotice}</p>}
            {cartNotice && <p role="status">{cartNotice}</p>}
          </section>

          <section className="sell-banner">
            <div>
              <span className="eyebrow">HAVE SOMETHING TO SELL?</span>
              <h2>Your unused items could be someone's treasure.</h2>
              <p>Give your products a second life with ReUse AI.</p>
            </div>
            <button className="banner-button" onClick={openSell}>Get Started →</button>
          </section>
        </main>
      )}

      {page === 'login' && (
        <main className="auth-page">
          <section className="auth-card">
            <div className="auth-logo">R</div>
            <span className="eyebrow">WELCOME BACK</span>
            <h1>Login to ReUse AI</h1>
            <p className="auth-description">
              Sign in to manage your account and marketplace activity.
            </p>
            <form onSubmit={handleAuth}>
              <label htmlFor="login-email">Email address</label>
              <input id="login-email" name="email" type="email"
                placeholder="you@example.com" required />
              <label htmlFor="login-password">Password</label>
              <input id="login-password" name="password" type="password"
                placeholder="Enter your password" minLength="8" required />
              <button className="auth-submit" type="submit">Login →</button>
            </form>
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <p className="auth-switch">
              Don't have an account?{' '}
              <button onClick={() => { setNotice(''); setPage('register') }}>
                Create account
              </button>
            </p>
            <button className="back-home" onClick={() => setPage('home')}>
              ← Back to homepage
            </button>
          </section>
        </main>
      )}

      {page === 'register' && (
        <main className="auth-page">
          <section className="auth-card">
            <div className="auth-logo">R</div>
            <span className="eyebrow">JOIN THE COMMUNITY</span>
            <h1>Create your account</h1>
            <p className="auth-description">
              Join ReUse AI and give useful products another life.
            </p>
            <form onSubmit={handleAuth}>
              <label htmlFor="register-name">Full name</label>
              <input id="register-name" name="name" type="text"
                placeholder="Enter your name" minLength="2" required />
              <label htmlFor="register-email">Email address</label>
              <input id="register-email" name="email" type="email"
                placeholder="you@example.com" required />
              <label htmlFor="register-password">Create password</label>
              <input id="register-password" name="password" type="password"
                placeholder="At least 8 characters" minLength="8" required />
              <button className="auth-submit" type="submit">Create Account →</button>
            </form>
            {notice && <p className="auth-notice" role="status">{notice}</p>}
            <p className="auth-switch">
              Already have an account?{' '}
              <button onClick={() => { setNotice(''); setPage('login') }}>Login</button>
            </p>
            <button className="back-home" onClick={() => setPage('home')}>
              ← Back to homepage
            </button>
          </section>
        </main>
      )}

      {page === 'dashboard' && (
        <main className="auth-page">
          <section className="auth-card">
            <div className="auth-logo">R</div>
            <span className="eyebrow">YOUR ACCOUNT</span>
            <h1>Welcome, {user?.name}!</h1>
            <p className="auth-description">Welcome to your ReUse AI dashboard.</p>

            <div>
              <h3>My Profile</h3>
              <p>Name: {user?.name}</p>
              <p>Email: {user?.email}</p>
              <p>Account type: {user?.role}</p>
            </div>

            <div>
              <h3>My Listings ({myListings.length})</h3>
              <p>You have {myListings.length} listed product(s).</p>
              <button className="auth-submit" onClick={openMyListings}>
                View My Listings →
              </button>
              <button className="auth-submit" onClick={() => {
                setProductNotice('')
                setPage('sell')
              }}>+ Publish a Product</button>
            </div>

            <div>
              <h3>Shopping</h3>
              <button className="auth-submit" onClick={openCart}>
                🛒 View Cart ({cart.item_count || 0})
              </button>
              <button className="auth-submit" onClick={openOrders}>View My Orders</button>
            </div>

            <button className="back-home" onClick={() => setPage('home')}>
              ← Back to marketplace
            </button>
            <button className="auth-submit" onClick={logout}>Logout →</button>
          </section>
        </main>
      )}

      {page === 'sell' && (
        <main className="auth-page">
          <section className="auth-card">
            <div className="auth-logo">R</div>
            <span className="eyebrow">SELL WITH REUSE AI</span>
            <h1>Publish your product</h1>
            <p className="auth-description">
              Enter your product details and upload a product photo.
            </p>

            <form onSubmit={handleProductSubmit}>
              <label htmlFor="product-title">Product name</label>
              <input id="product-title" name="title" type="text"
                placeholder="Enter product name" minLength="3"
                maxLength="150" required />

              <label htmlFor="product-description">Description</label>
              <textarea id="product-description" name="description"
                placeholder="Describe your product" minLength="10"
                maxLength="2000" rows="4" required />

              <label htmlFor="product-image">Product Image</label>
              <input
                id="product-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              {imagePreview && (
                <div style={{ margin: '15px 0' }}>
                  <p>Image Preview:</p>
                  <img src={imagePreview} alt="Product preview" style={{
                    width: '100%',
                    maxHeight: '220px',
                    objectFit: 'contain',
                    borderRadius: '12px'
                  }} />
                  <button type="button" className="secondary-button"
                    onClick={removeSelectedImage}>
                    Remove Image
                  </button>
                </div>
              )}

              <label htmlFor="product-price">Price (₹)</label>
              <input id="product-price" name="price" type="number"
                placeholder="Enter price" min="1" step="0.01" required />

              <label htmlFor="product-condition">Product condition</label>
              <select id="product-condition" name="condition" required defaultValue="">
                <option value="" disabled>Select condition</option>
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
              </select>

              <label htmlFor="product-category">Category</label>
              <select id="product-category" name="category_id" required defaultValue="">
                <option value="" disabled>Select category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <button className="auth-submit" type="submit">
                Publish Product →
              </button>
            </form>

            {productNotice && (
              <p className="auth-notice" role="status">{productNotice}</p>
            )}

            <button className="back-home" onClick={() => setPage('dashboard')}>
              ← Back to dashboard
            </button>
          </section>
        </main>
      )}

      {page === 'my-listings' && (
        <main className="auth-page">
          <section className="auth-card" style={{ maxWidth: '760px' }}>
            <div className="auth-logo">📦</div>
            <span className="eyebrow">YOUR SELLING ACTIVITY</span>
            <h1>My Listings</h1>
            <p className="auth-description">
              Manage and track the products you have published.
            </p>

            <button className="secondary-button" onClick={() => loadMyListings()}
              disabled={myListingsLoading}>
              {myListingsLoading ? 'Refreshing...' : '↻ Refresh Listings'}
            </button>

            {myListingsLoading ? (
              <p>Loading your listings...</p>
            ) : myListings.length === 0 ? (
              <div className="empty-state">
                <h3>No listings yet</h3>
                <p>Publish your first product to see it here.</p>
                <button className="primary-button" onClick={() => {
                  setProductNotice('')
                  setPage('sell')
                }}>+ Publish a Product</button>
              </div>
            ) : (
              <div>
                {myListings.map(product => (
                  <article key={product.id} style={{
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    padding: '16px',
                    marginTop: '14px',
                    textAlign: 'left'
                  }}>
                    {productImage(product) && (
                      <img src={productImage(product)} alt={product.title}
                        style={{
                          width: '100%',
                          maxHeight: '200px',
                          objectFit: 'contain',
                          borderRadius: '10px'
                        }} />
                    )}
                    <h3>{product.title}</h3>
                    <p>{product.description}</p>
                    <h3>{money(product.price)}</h3>
                    <p>Condition: {product.condition}</p>
                    <p>Status: <strong>
                      {String(product.status).toLowerCase() === 'sold'
                        ? '🔴 Sold' : '🟢 Available'}
                    </strong></p>
                    <p>Product ID: #{product.id}</p>

                    {String(product.status).toLowerCase() === 'available' && (
                      <>
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => {
                            setEditNotice('')
                            setEditingProductId(
                              editingProductId === product.id ? null : product.id
                            )
                          }}
                        >
                          {editingProductId === product.id ? 'Cancel Edit' : '✏️ Edit Product'}
                        </button>

                        {editingProductId === product.id && (
                          <form
                            onSubmit={(event) => handleUpdateProduct(event, product.id)}
                            style={{
                              display: 'grid',
                              gap: '10px',
                              marginTop: '16px',
                              paddingTop: '16px',
                              borderTop: '1px solid #e5e7eb'
                            }}
                          >
                            <label htmlFor={`edit-title-${product.id}`}>Product name</label>
                            <input
                              id={`edit-title-${product.id}`}
                              name="title"
                              defaultValue={product.title}
                              minLength="3"
                              maxLength="150"
                              required
                            />

                            <label htmlFor={`edit-description-${product.id}`}>Description</label>
                            <textarea
                              id={`edit-description-${product.id}`}
                              name="description"
                              defaultValue={product.description}
                              minLength="10"
                              maxLength="2000"
                              rows="4"
                              required
                            />

                            <label htmlFor={`edit-price-${product.id}`}>Price (₹)</label>
                            <input
                              id={`edit-price-${product.id}`}
                              name="price"
                              type="number"
                              min="0.01"
                              step="0.01"
                              defaultValue={product.price}
                              required
                            />

                            <label htmlFor={`edit-condition-${product.id}`}>Condition</label>
                            <select
                              id={`edit-condition-${product.id}`}
                              name="condition"
                              defaultValue={product.condition}
                              required
                            >
                              <option value="New">New</option>
                              <option value="Like New">Like New</option>
                              <option value="Good">Good</option>
                              <option value="Fair">Fair</option>
                            </select>

                            <label htmlFor={`edit-category-${product.id}`}>Category</label>
                            <select
                              id={`edit-category-${product.id}`}
                              name="category_id"
                              defaultValue={String(product.category_id)}
                              required
                            >
                              {categories.map(category => (
                                <option key={category.id} value={category.id}>
                                  {category.name}
                                </option>
                              ))}
                            </select>

                            <button className="auth-submit" type="submit">
                              Save Changes
                            </button>
                          </form>
                        )}
                      </>
                    )}
                  </article>
                ))}
              </div>
            )}

            {myListingsNotice && (
              <p className="auth-notice" role="status">{myListingsNotice}</p>
            )}
            {editNotice && (
              <p className="auth-notice" role="status">{editNotice}</p>
            )}

            <button className="auth-submit" onClick={() => {
              setProductNotice('')
              setPage('sell')
            }}>+ Publish Another Product</button>
            <button className="back-home" onClick={() => setPage('dashboard')}>
              ← Back to dashboard
            </button>
          </section>
        </main>
      )}

      {page === 'cart' && (
        <main className="auth-page">
          <section className="auth-card" style={{ maxWidth: '760px' }}>
            <div className="auth-logo">🛒</div>
            <span className="eyebrow">YOUR SHOPPING CART</span>
            <h1>Shopping Cart</h1>

            {cartLoading ? (
              <p>Loading your cart...</p>
            ) : cart.items.length === 0 ? (
              <div className="empty-state">
                <h3>Your cart is empty</h3>
                <p>Explore the marketplace and add something you like.</p>
                <button className="primary-button" onClick={() => setPage('home')}>
                  Explore Products
                </button>
              </div>
            ) : (
              <>
                {cart.items.map(item => (
                  <article key={item.cart_item_id} style={{
                    display: 'flex',
                    gap: '18px',
                    alignItems: 'center',
                    borderBottom: '1px solid #e5e7eb',
                    padding: '18px 0',
                    flexWrap: 'wrap'
                  }}>
                    {item.image_url ? (
                      <img
                        src={productImage(item)}
                        alt={item.title}
                        style={{
                          width: '130px',
                          height: '120px',
                          objectFit: 'cover',
                          borderRadius: '12px'
                        }}
                      />
                    ) : (
                      <div style={{
                        width: '130px',
                        height: '120px',
                        background: '#f3f4f6',
                        borderRadius: '12px',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: '35px'
                      }}>
                        📦
                      </div>
                    )}

                    <div style={{ flex: 1 }}>
                      <h3>{item.title}</h3>
                      <p>Price: {money(item.price)} × {item.quantity}</p>
                      <p>Subtotal: {money(item.line_total)}</p>

                      <button
                        className="secondary-button"
                        onClick={() => removeFromCart(item.product_id)}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}

                <h2>Cart total: {money(cart.total)}</h2>
                <p style={{ fontSize: '13px', color: '#666' }}>
                  Demo checkout only. No real payment will be taken.
                </p>
                <button className="auth-submit" onClick={checkout}>
                  Continue to Demo Checkout →
                </button>
              </>
            )}

            {cartNotice && <p className="auth-notice" role="status">{cartNotice}</p>}
            <button className="back-home" onClick={() => setPage('home')}>
              ← Continue shopping
            </button>
            <button className="back-home" onClick={() => setPage('dashboard')}>
              ← Back to dashboard
            </button>
          </section>
        </main>
      )}

      {page === 'orders' && (
        <main className="auth-page">
          <section className="auth-card" style={{ maxWidth: '760px' }}>
            <div className="auth-logo">📦</div>
            <span className="eyebrow">ORDER HISTORY</span>
            <h1>My Orders</h1>

            {ordersLoading ? (
              <p>Loading orders...</p>
            ) : orders.length === 0 ? (
              <div className="empty-state">
                <h3>No orders yet</h3>
                <p>Your demo purchases will appear here.</p>
              </div>
            ) : (
              orders.map(order => (
                <article key={order.order_id} style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '16px',
                  marginBottom: '14px'
                }}>
                  <h3>Order #{order.order_id}</h3>
                  <p>Total: {money(order.total_amount)}</p>
                  <p>Order status: {order.status}</p>
                  <p>Demo payment: {order.payment_status}</p>
                  {order.items.map((item, index) => (
                    <p key={`${order.order_id}-${item.product_id}-${index}`}>
                      {item.title} × {item.quantity} — {money(item.unit_price)}
                    </p>
                  ))}
                </article>
              ))
            )}

            <button className="back-home" onClick={() => setPage('dashboard')}>
              ← Back to dashboard
            </button>
          </section>
        </main>
      )}

      <footer className="footer">
        <button className="brand brand-button" onClick={() => setPage('home')}>
          <span className="brand-icon">R</span>
          <span>ReUse<span className="brand-ai">AI</span></span>
        </button>
        <p>Give things another chance. © 2026 ReUse AI.</p>
      </footer>
    </div>
  )
}

export default App