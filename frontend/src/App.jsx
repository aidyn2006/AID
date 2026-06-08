import React, { useEffect, useMemo, useState } from 'react'
import { api } from './api'

const emptyRegister = {
  fullName: '',
  email: '',
  password: ''
}

const emptyLogin = {
  email: '',
  password: ''
}

export default function App() {
  const [mode, setMode] = useState('register')
  const [registerForm, setRegisterForm] = useState(emptyRegister)
  const [loginForm, setLoginForm] = useState(emptyLogin)
  const [token, setToken] = useState(() => localStorage.getItem('aid_token') || '')
  const [user, setUser] = useState(null)
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) {
      setUser(null)
      return
    }

    api.me(token)
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('aid_token')
        setToken('')
        setUser(null)
      })
  }, [token])

  useEffect(() => {
    api.products().then(setProducts).catch(() => setProducts([]))
  }, [])

  const featured = useMemo(() => products.slice(0, 4), [products])

  async function submitRegister(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const result = await api.register(registerForm)
      persistSession(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function submitLogin(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const result = await api.login(loginForm)
      persistSession(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function persistSession(result) {
    localStorage.setItem('aid_token', result.token)
    setToken(result.token)
    setUser({
      id: result.id,
      fullName: result.fullName,
      email: result.email,
      role: result.role
    })
    setRegisterForm(emptyRegister)
    setLoginForm(emptyLogin)
    setMode('marketplace')
  }

  function logout() {
    localStorage.removeItem('aid_token')
    setToken('')
    setUser(null)
    setMode('register')
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="brand-row">
          <div className="brand-mark">A</div>
          <div>
            <p className="eyebrow">Marketplace platform</p>
            <h1>All in Deal</h1>
          </div>
        </div>
        <p className="hero-copy">
          Один вход для продавцов и покупателей: регистрация, авторизация и простая витрина товаров.
        </p>
        <div className="hero-stats">
          <div>
            <strong>{products.length}</strong>
            <span>товаров в каталоге</span>
          </div>
          <div>
            <strong>JWT</strong>
            <span>авторизация</span>
          </div>
          <div>
            <strong>Docker</strong>
            <span>готов к запуску</span>
          </div>
        </div>
      </header>

      <main className="layout">
        <section className="panel auth-panel">
          <div className="tab-bar">
            <button className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => setMode('register')}>Регистрация</button>
            <button className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>Вход</button>
            <button className={mode === 'marketplace' ? 'tab active' : 'tab'} onClick={() => setMode('marketplace')}>Витрина</button>
          </div>

          {error ? <div className="alert">{error}</div> : null}

          {mode === 'register' ? (
            <form className="form" onSubmit={submitRegister}>
              <label>
                Имя
                <input value={registerForm.fullName} onChange={(e) => setRegisterForm({ ...registerForm, fullName: e.target.value })} placeholder="Ivan Petrov" />
              </label>
              <label>
                Email
                <input type="email" value={registerForm.email} onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} placeholder="you@example.com" />
              </label>
              <label>
                Пароль
                <input type="password" value={registerForm.password} onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })} placeholder="min 8 characters" />
              </label>
              <button disabled={loading} className="primary">{loading ? 'Подождите...' : 'Создать аккаунт'}</button>
            </form>
          ) : null}

          {mode === 'login' ? (
            <form className="form" onSubmit={submitLogin}>
              <label>
                Email
                <input type="email" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} placeholder="you@example.com" />
              </label>
              <label>
                Пароль
                <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} placeholder="your password" />
              </label>
              <button disabled={loading} className="primary">{loading ? 'Подождите...' : 'Войти'}</button>
            </form>
          ) : null}

          {mode === 'marketplace' ? (
            <div className="marketplace-state">
              {user ? (
                <div className="profile-card">
                  <div>
                    <p className="eyebrow">Signed in</p>
                    <h3>{user.fullName}</h3>
                    <p>{user.email}</p>
                  </div>
                  <button className="secondary" onClick={logout}>Выйти</button>
                </div>
              ) : (
                <div className="profile-card empty">
                  <div>
                    <p className="eyebrow">Guest mode</p>
                    <h3>Войдите или зарегистрируйтесь</h3>
                    <p>После регистрации токен сохранится в браузере.</p>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </section>

        <section className="panel catalog-panel">
          <div className="section-header">
            <div>
              <p className="eyebrow">Featured deals</p>
              <h2>Каталог</h2>
            </div>
            <p className="muted">Товары приходят из backend API.</p>
          </div>

          <div className="product-grid">
            {featured.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image" style={{ backgroundImage: `url(${product.imageUrl})` }} />
                <div className="product-body">
                  <span className="category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <div className="product-footer">
                    <strong>{formatPrice(product.price)}</strong>
                    <button className="ghost">Купить</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2
  }).format(Number(value))
}
