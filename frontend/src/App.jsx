
import { useEffect, useState } from 'react'
import './App.css'

const API = 'https://ai-enabled-reuse-and-resale.onrender.com'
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
      setBackendMessage(data.message || 'API is online')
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

  function goHome() {
    setPage('home')
    setNotice('')
  }

  function scrollToSection(id) {
    setPage('home')
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  function openSell() {
    setNotice('')
    if (!requireLogin('Please log in before publishing a product.')) return
    setProductNotice('')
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

    if (imagePreview) URL.revokeObjectURL(imagePreview)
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

        const imageResponse = await fetch(`${API}/products/${data.id}/image`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
          body: imageData
        })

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
    return product.image_url ? `${API}${product.image_url}` : ''
  }

  function categoryName(categoryId) {
    return categories.find(category => category.id === categoryId)?.name || 'Other'
  }

  function productIcon(product) {
    return categoryIcons[categoryName(product.category_id)] || '📦'
  }

  function StatusMessage({ children }) {
    return children ? <p className="auth-notice" role="status">{children}</p> : null
  }

  function ProductCard({ product }) {
    const image = productImage(product)

    return (
      <article className="product-card">
        <div className="product-image-wrap">
          {image ? (
            <img className="product-image" src={image} alt={product.title} />
          ) : (
            <div className="product-image-placeholder">{productIcon(product)}</div>
          )}
          <span className="product-condition">{product.condition}</span>
        </div>

        <div className="product-card-content">
          <span className="product-category">{categoryName(product.category_id)}</span>
          <h3>{product.title}</h3>
          <p className="product-description">{product.description}</p>

          <div className="product-card-bottom">
            <strong className="product-price">{money(product.price)}</strong>
            <button
              className="primary-button product-add-button"
              onClick={() => addToCart(product.id)}
            >
              Add to Cart +
            </button>
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand brand-button" onClick={goHome}>
          <span className="brand-icon">R</span>
          <span>ReUse<span className="brand-ai">AI</span></span>
        </button>

        <nav className="nav-links">
          <button className={page === 'home' ? 'active' : ''} onClick={goHome}>
            Home
          </button>
          <button onClick={() => scrollToSection('categories')}>Categories</button>
          <button onClick={() => scrollToSection('products')}>Explore</button>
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
              <button className="login-link cart-nav-button" onClick={openCart}>
                🛒 Cart ({cart.item_count || 0})
              </button>
            </>
          ) : (
            <button className="login-link" onClick={() => {
              setNotice('')
              setPage('login')
            }}>
              Login
            </button>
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
              <span className="eyebrow">♻ A SMARTER WAY TO REUSE</span>
              <h1>Give your unused things <span>a new life.</span></h1>
              <p>
                Discover pre-loved products, find great deals, and give useful
                things another chance with ReUse AI.
              </p>

              <div className="hero-actions">
                <button className="primary-button" onClick={() => scrollToSection('products')}>
                  Explore Marketplace →
                </button>
                <button className="secondary-button" onClick={openSell}>
                  Start Selling
                </button>
              </div>

              <div className="hero-note">
                <span>♻</span> Buy better. Reuse more. Waste less.
              </div>

              <div className="hero-trust">
                <div><strong>{products.length}+</strong><span>Listed products</span></div>
                <div><strong>{categories.length}</strong><span>Categories</span></div>
                <div><strong>100%</strong><span>Reuse focused</span></div>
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
                <button
                  className="category-card"
                  key={category.id}
                  onClick={() => {
                    setSelectedCategory(String(category.id))
                    scrollToSection('products')
                  }}
                >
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
                <span className="eyebrow">THE REUSE MARKETPLACE</span>
                <h2>Explore products</h2>
                <p>Find your next favourite item.</p>
              </div>
              <span className="product-count">{visibleProducts.length} products</span>
            </div>

            <div className="category-filters">
              <button
                className={`filter-button ${selectedCategory === '' ? 'selected' : ''}`}
                onClick={() => setSelectedCategory('')}
              >
                All products
              </button>

              {categories.map(category => (
                <button
                  key={category.id}
                  className={`filter-button ${
                    selectedCategory === String(category.id) ? 'selected' : ''
                  }`}
                  onClick={() => setSelectedCategory(String(category.id))}
                >
                  {categoryIcons[category.name] || '📦'} {category.name}
                </button>
              ))}
            </div>

            {loadingProducts ? (
              <div className="empty-state">
                <h3>Loading marketplace...</h3>
                <p>Getting the latest products for you.</p>
              </div>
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
              <div className="product-grid">
                {visibleProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            <StatusMessage>{productNotice}</StatusMessage>
            <StatusMessage>{cartNotice}</StatusMessage>
          </section>

          <section className="sell-banner">
            <div>
              <span className="eyebrow">HAVE SOMETHING TO SELL?</span>
              <h2>Your unused items could be someone's treasure.</h2>
              <p>Give your products a second life with ReUse AI.</p>
            </div>
            <button className="banner-button" onClick={openSell}>
              Get Started →
            </button>
          </section>
        </main>
      )}

      {(page === 'login' || page === 'register') && (
        <main className="auth-page">
          <section className="auth-card">
            <div className="auth-logo">R</div>
            <span className="eyebrow">
              {page === 'login' ? 'WELCOME BACK' : 'JOIN THE COMMUNITY'}
            </span>
            <h1>{page === 'login' ? 'Login to ReUse AI' : 'Create your account'}</h1>
            <p className="auth-description">
              {page === 'login'
                ? 'Sign in to manage your account and marketplace activity.'
                : 'Join ReUse AI and give useful products another life.'}
            </p>

            <form onSubmit={handleAuth}>
              {page === 'register' && (
                <>
                  <label htmlFor="register-name">Full name</label>
                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    placeholder="Enter your name"
                    minLength="2"
                    required
                  />
                </>
              )}

              <label htmlFor="auth-email">Email address</label>
              <input
                id="auth-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
              />

              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                name="password"
                type="password"
                placeholder={page === 'login' ? 'Enter your password' : 'At least 8 characters'}
                minLength="8"
                required
              />

              <button className="auth-submit" type="submit">
                {page === 'login' ? 'Login →' : 'Create Account →'}
              </button>
            </form>

            <StatusMessage>{notice}</StatusMessage>

            <p className="auth-switch">
              {page === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button onClick={() => {
                setNotice('')
                setPage(page === 'login' ? 'register' : 'login')
              }}>
                {page === 'login' ? 'Create account' : 'Login'}
              </button>
            </p>

            <button className="back-home" onClick={goHome}>
              ← Back to homepage
            </button>
          </section>
        </main>
      )}

      {page === 'dashboard' && (
        <main className="page-container">
          <div className="page-heading">
            <span className="eyebrow">YOUR ACCOUNT</span>
            <h1>Welcome back, {user?.name}!</h1>
            <p>Manage your profile, listings and shopping activity.</p>
          </div>

          <div className="dashboard-grid">
            <section className="dashboard-panel profile-panel">
              <div className="panel-icon">👤</div>
              <span className="eyebrow">PROFILE</span>
              <h2>My Profile</h2>
              <div className="profile-detail">
                <span>Name</span><strong>{user?.name}</strong>
              </div>
              <div className="profile-detail">
                <span>Email</span><strong>{user?.email}</strong>
              </div>
              <div className="profile-detail">
                <span>Account type</span><strong>{user?.role}</strong>
              </div>
            </section>

            <section className="dashboard-panel">
              <div className="panel-icon">📦</div>
              <span className="eyebrow">SELLING</span>
              <h2>My Listings</h2>
              <div className="dashboard-stat">{myListings.length}</div>
              <p>Products published by you.</p>
              <button className="primary-button" onClick={openMyListings}>
                View My Listings →
              </button>
              <button className="secondary-button" onClick={openSell}>
                + Publish a Product
              </button>
            </section>

            <section className="dashboard-panel">
              <div className="panel-icon">🛒</div>
              <span className="eyebrow">SHOPPING</span>
              <h2>Your Cart</h2>
              <div className="dashboard-stat">{cart.item_count || 0}</div>
              <p>Items waiting in your cart.</p>
              <button className="primary-button" onClick={openCart}>
                View Cart →
              </button>
            </section>

            <section className="dashboard-panel">
              <div className="panel-icon">🧾</div>
              <span className="eyebrow">PURCHASES</span>
              <h2>Order History</h2>
              <p>Review your previous demo purchases.</p>
              <button className="primary-button" onClick={openOrders}>
                View My Orders →
              </button>
            </section>
          </div>

          <div className="dashboard-footer-actions">
            <button className="secondary-button" onClick={goHome}>
              ← Back to marketplace
            </button>
            <button className="logout-button" onClick={logout}>
              Logout →
            </button>
          </div>
        </main>
      )}

      {page === 'sell' && (
        <main className="page-container">
          <div className="page-heading">
            <span className="eyebrow">SELL WITH REUSE AI</span>
            <h1>Give your product a new home.</h1>
            <p>Add your product details and let others discover it.</p>
          </div>

          <section className="content-card form-card">
            <form onSubmit={handleProductSubmit} className="product-form">
              <div className="form-section-heading">
                <h2>Product information</h2>
                <p>Fields marked with * are required.</p>
              </div>

              <label htmlFor="product-title">Product name *</label>
              <input
                id="product-title"
                name="title"
                type="text"
                placeholder="Example: Wireless headphones"
                minLength="3"
                maxLength="150"
                required
              />

              <label htmlFor="product-description">Description *</label>
              <textarea
                id="product-description"
                name="description"
                placeholder="Describe your product, its features and condition..."
                minLength="10"
                maxLength="2000"
                rows="5"
                required
              />

              <label htmlFor="product-image">Product photo</label>
              <div className="upload-area">
                <input
                  id="product-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />
                <p>JPG, PNG or WEBP · Maximum 5 MB</p>
              </div>

              {imagePreview && (
                <div className="image-preview-box">
                  <img src={imagePreview} alt="Product preview" />
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={removeSelectedImage}
                  >
                    Remove image
                  </button>
                </div>
              )}

              <div className="form-two-columns">
                <div>
                  <label htmlFor="product-price">Price (₹) *</label>
                  <input
                    id="product-price"
                    name="price"
                    type="number"
                    placeholder="Enter price"
                    min="1"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="product-condition">Product condition *</label>
                  <select id="product-condition" name="condition" required defaultValue="">
                    <option value="" disabled>Select condition</option>
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </div>

              <label htmlFor="product-category">Category *</label>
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

            <StatusMessage>{productNotice}</StatusMessage>

            <button className="back-home" onClick={() => setPage('dashboard')}>
              ← Back to dashboard
            </button>
          </section>
        </main>
      )}

      {page === 'my-listings' && (
        <main className="page-container">
          <div className="page-heading">
            <span className="eyebrow">YOUR SELLING ACTIVITY</span>
            <h1>My Listings</h1>
            <p>Manage and track the products you have published.</p>
          </div>

          <section className="content-card wide-card">
            <div className="section-toolbar">
              <div>
                <h2>Your products</h2>
                <p>{myListings.length} product(s) listed</p>
              </div>
              <button
                className="secondary-button"
                onClick={() => loadMyListings()}
                disabled={myListingsLoading}
              >
                {myListingsLoading ? 'Refreshing...' : '↻ Refresh'}
              </button>
            </div>

            {myListingsLoading ? (
              <div className="empty-state"><h3>Loading your listings...</h3></div>
            ) : myListings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📦</div>
                <h3>No listings yet</h3>
                <p>Publish your first product to see it here.</p>
                <button className="primary-button" onClick={openSell}>
                  + Publish a Product
                </button>
              </div>
            ) : (
              <div className="listing-grid">
                {myListings.map(product => (
                  <article className="listing-card" key={product.id}>
                    {productImage(product) ? (
                      <img
                        className="listing-image"
                        src={productImage(product)}
                        alt={product.title}
                      />
                    ) : (
                      <div className="listing-image-placeholder">
                        {productIcon(product)}
                      </div>
                    )}

                    <div className="listing-content">
                      <div className="listing-topline">
                        <span className="product-category">{categoryName(product.category_id)}</span>
                        <span className={`status-pill ${
                          String(product.status).toLowerCase() === 'sold' ? 'sold' : 'available'
                        }`}>
                          {String(product.status).toLowerCase() === 'sold' ? 'Sold' : 'Available'}
                        </span>
                      </div>

                      <h3>{product.title}</h3>
                      <p>{product.description}</p>
                      <strong className="product-price">{money(product.price)}</strong>
                      <p>Condition: {product.condition}</p>
                      <p className="listing-id">Product ID: #{product.id}</p>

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
                              className="product-form edit-form"
                              onSubmit={event => handleUpdateProduct(event, product.id)}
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
                    </div>
                  </article>
                ))}
              </div>
            )}

            <StatusMessage>{myListingsNotice}</StatusMessage>
            <StatusMessage>{editNotice}</StatusMessage>

            <button className="primary-button" onClick={openSell}>
              + Publish Another Product
            </button>
            <button className="back-home" onClick={() => setPage('dashboard')}>
              ← Back to dashboard
            </button>
          </section>
        </main>
      )}

      {page === 'cart' && (
        <main className="page-container">
          <div className="page-heading">
            <span className="eyebrow">YOUR SHOPPING CART</span>
            <h1>Shopping Cart</h1>
            <p>Review your items before continuing to demo checkout.</p>
          </div>

          <section className="content-card wide-card">
            {cartLoading ? (
              <div className="empty-state"><h3>Loading your cart...</h3></div>
            ) : cart.items.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🛒</div>
                <h3>Your cart is empty</h3>
                <p>Explore the marketplace and add something you like.</p>
                <button className="primary-button" onClick={goHome}>
                  Explore Products
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.items.map(item => (
                    <article className="cart-item" key={item.cart_item_id}>
                      {item.image_url ? (
                        <img
                          className="cart-item-image"
                          src={productImage(item)}
                          alt={item.title}
                        />
                      ) : (
                        <div className="cart-item-placeholder">📦</div>
                      )}

                      <div className="cart-item-details">
                        <h3>{item.title}</h3>
                        <p>{money(item.price)} × {item.quantity}</p>
                        <strong>{money(item.line_total)}</strong>
                      </div>

                      <button
                        className="remove-button"
                        onClick={() => removeFromCart(item.product_id)}
                      >
                        Remove
                      </button>
                    </article>
                  ))}
                </div>

                <div className="cart-summary">
                  <span>Cart total</span>
                  <strong>{money(cart.total)}</strong>
                </div>

                <p className="demo-disclaimer">
                  Demo checkout only. No real payment will be taken.
                </p>

                <button className="auth-submit checkout-button" onClick={checkout}>
                  Continue to Demo Checkout →
                </button>
              </>
            )}

            <StatusMessage>{cartNotice}</StatusMessage>

            <button className="back-home" onClick={goHome}>
              ← Continue shopping
            </button>
            <button className="back-home" onClick={() => setPage('dashboard')}>
              ← Back to dashboard
            </button>
          </section>
        </main>
      )}

      {page === 'orders' && (
        <main className="page-container">
          <div className="page-heading">
            <span className="eyebrow">ORDER HISTORY</span>
            <h1>My Orders</h1>
            <p>Keep track of your previous purchases.</p>
          </div>

          <section className="content-card wide-card">
            {ordersLoading ? (
              <div className="empty-state"><h3>Loading orders...</h3></div>
            ) : orders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🧾</div>
                <h3>No orders yet</h3>
                <p>Your demo purchases will appear here.</p>
                <button className="primary-button" onClick={goHome}>
                  Explore Marketplace
                </button>
              </div>
            ) : (
              <div className="orders-list">
                {orders.map(order => (
                  <article className="order-card" key={order.order_id}>
                    <div className="order-card-header">
                      <div>
                        <span className="eyebrow">ORDER</span>
                        <h3>#{order.order_id}</h3>
                      </div>
                      <strong>{money(order.total_amount)}</strong>
                    </div>

                    <div className="order-meta">
                      <span>Order status: <strong>{order.status}</strong></span>
                      <span>Demo payment: <strong>{order.payment_status}</strong></span>
                    </div>

                    <div className="order-items">
                      {order.items.map((item, index) => (
                        <div
                          className="order-item"
                          key={`${order.order_id}-${item.product_id}-${index}`}
                        >
                          <span>{item.title} × {item.quantity}</span>
                          <strong>{money(item.unit_price)}</strong>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}

            <button className="back-home" onClick={() => setPage('dashboard')}>
              ← Back to dashboard
            </button>
          </section>
        </main>
      )}

      <footer className="footer">
        <button className="brand brand-button" onClick={goHome}>
          <span className="brand-icon">R</span>
          <span>ReUse<span className="brand-ai">AI</span></span>
        </button>
        <p>Give things another chance. © 2026 ReUse AI.</p>
        <span className={`backend-indicator ${backendStatus === 'Connected' ? 'online' : 'offline'}`}>
          <span className="status-dot" />
          {backendStatus === 'Connected' ? 'System operational' : 'Checking connection'}
        </span>
      </footer>
    </div>
  )
}

export default App
