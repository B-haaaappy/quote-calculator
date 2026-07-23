import { type FormEvent, useEffect, useRef, useState } from 'react'

type MenuKey = 'standard' | 'deluxe' | 'premium'

type MenuOption = {
  label: string
  price: number
  description: string
}

type SavedQuote = {
  id: string
  customerName: string
  guests: number
  menu: MenuKey
  distance: number
  subtotal: number
  stripeFee: number
  total: number
  createdAt: string
}

const menuOptions: Record<MenuKey, MenuOption> = {
  standard: {
    label: 'Standard',
    price: 50,
    description: '$50/person',
  },
  deluxe: {
    label: 'Deluxe',
    price: 80,
    description: '$80/person',
  },
  premium: {
    label: 'Premium',
    price: 120,
    description: '$120/person',
  },
}

const formatCurrency = (value: number) =>
  value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  })

function App() {
  const [guests, setGuests] = useState(20)
  const [menu, setMenu] = useState<MenuKey>('standard')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [distance, setDistance] = useState(10)
  const [customerName, setCustomerName] = useState('')
  const [estimatedTotal, setEstimatedTotal] = useState<number | null>(null)
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([])
  const dropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const saved = window.localStorage.getItem('love-hibachi-quotes')
    if (!saved) return

    try {
      const parsed = JSON.parse(saved) as SavedQuote[]
      setSavedQuotes(parsed)
    } catch {
      window.localStorage.removeItem('love-hibachi-quotes')
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedMenu = menuOptions[menu]
  const basePrice = guests * selectedMenu.price
  const excessMiles = Math.max(distance - 20, 0)
  const deliveryFee = excessMiles * 2
  const subtotal = basePrice + deliveryFee
  const stripeFee = subtotal * 0.029 + 0.3
  const totalAmount = estimatedTotal ?? subtotal + stripeFee

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setEstimatedTotal(subtotal + stripeFee)
  }

  const handleSaveQuote = () => {
    if (estimatedTotal === null) return

    const quote: SavedQuote = {
      id: `${Date.now()}`,
      customerName: customerName.trim() || 'Guest',
      guests,
      menu,
      distance,
      subtotal,
      stripeFee,
      total: estimatedTotal,
      createdAt: new Date().toLocaleString(),
    }

    const updatedQuotes = [quote, ...savedQuotes].slice(0, 5)
    setSavedQuotes(updatedQuotes)

    if (typeof window !== 'undefined') {
      window.localStorage.setItem('love-hibachi-quotes', JSON.stringify(updatedQuotes))
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.shell}>
        <section style={styles.heroCard}>
          <div style={styles.badge}>Love Hibachi</div>
          <h1 style={styles.title}>Love Hibachi Quote Calculator</h1>
          <p style={styles.subtitle}>
            Craft a polished catering estimate for your next event in seconds.
          </p>
        </section>

        <form onSubmit={handleSubmit} style={styles.formCard}>
          <div style={styles.grid}>
            <label style={styles.field}>
              <span style={styles.label}>Customer name</span>
              <input
                type="text"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="e.g. Sarah Chen"
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span style={styles.label}>Number of guests</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d*"
                value={guests}
                onChange={(event) => setGuests(Number(event.target.value || 0))}
                placeholder="e.g. 20"
                style={styles.input}
              />
            </label>
          </div>

          <div style={styles.grid}>
            <div style={styles.field} ref={dropdownRef}>
              <span style={styles.label}>Menu</span>
              <div
                role="button"
                tabIndex={0}
                onClick={() => setIsMenuOpen((open) => !open)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    setIsMenuOpen((open) => !open)
                  }
                }}
                style={styles.customSelect}
              >
                <span>{selectedMenu.label} ({selectedMenu.description})</span>
                <span style={styles.chevron}>{isMenuOpen ? '▴' : '▾'}</span>
              </div>
              {isMenuOpen && (
                <div style={styles.dropdown}>
                  {Object.entries(menuOptions).map(([key, option]) => (
                    <div
                      key={key}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setMenu(key as MenuKey)
                        setIsMenuOpen(false)
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          setMenu(key as MenuKey)
                          setIsMenuOpen(false)
                        }
                      }}
                      style={styles.dropdownOption}
                    >
                      {option.label}
                      <span style={styles.optionMeta}>{option.description}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label style={styles.field}>
              <span style={styles.label}>Distance miles</span>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d*"
                value={distance}
                onChange={(event) => setDistance(Number(event.target.value || 0))}
                placeholder="e.g. 10"
                style={styles.input}
              />
            </label>
          </div>

          <div style={styles.summaryRow}>
            <div style={styles.summaryBox}>
              <span style={styles.summaryLabel}>Base price</span>
              <strong style={styles.summaryValue}>{formatCurrency(basePrice)}</strong>
            </div>
            <div style={styles.summaryBox}>
              <span style={styles.summaryLabel}>Distance fee</span>
              <strong style={styles.summaryValue}>{formatCurrency(deliveryFee)}</strong>
            </div>
          </div>

          <div style={styles.highlightCard}>
            <div style={styles.highlightHeader}>Estimated total</div>
            <div style={styles.highlightValue}>{formatCurrency(totalAmount)}</div>
            <div style={styles.highlightMeta}>
              Includes {formatCurrency(stripeFee)} Stripe processing fee
            </div>
          </div>

          <div style={styles.buttonRow}>
            <button type="submit" style={styles.button}>
              Calculate
            </button>
            <button type="button" onClick={handleSaveQuote} style={styles.secondaryButton}>
              Save Quote
            </button>
          </div>

          {savedQuotes.length > 0 && (
            <div style={styles.savedSection}>
              <div style={styles.savedTitle}>Saved quotes</div>
              <div style={styles.savedList}>
                {savedQuotes.map((quote) => (
                  <div key={quote.id} style={styles.savedItem}>
                    <div>
                      <strong>{quote.customerName}</strong>
                      <div style={styles.savedMeta}>
                        {quote.guests} guests • {menuOptions[quote.menu].label}
                      </div>
                    </div>
                    <div style={styles.savedAmount}>{formatCurrency(quote.total)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #fff7ed 0%, #fef3c7 100%)',
    padding: '32px 16px',
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    color: '#111827',
  } as const,
  shell: {
    maxWidth: '860px',
    margin: '0 auto',
    display: 'grid',
    gap: '20px',
  } as const,
  heroCard: {
    background: 'rgba(255, 255, 255, 0.8)',
    border: '1px solid rgba(249, 115, 22, 0.2)',
    boxShadow: '0 16px 40px rgba(15, 23, 42, 0.08)',
    borderRadius: '24px',
    padding: '28px 32px',
    backdropFilter: 'blur(14px)',
  } as const,
  badge: {
    display: 'inline-block',
    background: '#f59e0b',
    color: '#fff',
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '0.24em',
    textTransform: 'uppercase' as const,
    padding: '6px 10px',
    borderRadius: '999px',
  },
  title: {
    margin: '12px 0 8px',
    fontSize: '32px',
    lineHeight: 1.2,
    color: '#111827',
  } as const,
  subtitle: {
    margin: 0,
    color: '#6b7280',
    fontSize: '16px',
  } as const,
  formCard: {
    background: '#ffffff',
    borderRadius: '24px',
    padding: '28px',
    boxShadow: '0 20px 45px rgba(15, 23, 42, 0.08)',
    border: '1px solid #f3f4f6',
    overflow: 'visible' as const,
  } as const,
  grid: {
    display: 'grid',
    gap: '16px',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    marginBottom: '16px',
  } as const,
  field: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
    position: 'relative' as const,
    zIndex: 1,
  },
  label: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#374151',
  } as const,
  input: {
    border: '1px solid #d1d5db',
    borderRadius: '12px',
    padding: '12px 14px',
    fontSize: '15px',
    outline: 'none',
    backgroundColor: '#fff',
    color: '#111827',
    appearance: 'none' as const,
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
  } as const,
  customSelect: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    border: '1px solid #d1d5db',
    borderRadius: '12px',
    padding: '12px 14px',
    fontSize: '15px',
    backgroundColor: '#fff',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
    userSelect: 'none' as const,
  } as const,
  dropdown: {
    position: 'absolute' as const,
    top: 'calc(100% + 10px)',
    left: 0,
    right: 0,
    background: '#ffffff',
    border: '1px solid #d1d5db',
    borderRadius: '16px',
    boxShadow: '0 16px 40px rgba(15, 23, 42, 0.12)',
    zIndex: 20,
    overflow: 'hidden',
    marginTop: '6px',
  } as const,
  dropdownOption: {
    padding: '12px 14px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  } as const,
  optionMeta: {
    color: '#6b7280',
    fontSize: '13px',
  } as const,
  chevron: {
    marginLeft: '12px',
    color: '#6b7280',
    fontSize: '20px',
    lineHeight: 1,
    minWidth: '24px',
    textAlign: 'center' as const,
  } as const,
  summaryRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '12px',
    margin: '18px 0 16px',
  } as const,
  summaryBox: {
    background: '#f9fafb',
    borderRadius: '16px',
    padding: '14px 16px',
    border: '1px solid #e5e7eb',
  } as const,
  summaryLabel: {
    display: 'block',
    fontSize: '13px',
    color: '#6b7280',
    marginBottom: '6px',
  } as const,
  summaryValue: {
    fontSize: '20px',
    color: '#111827',
  } as const,
  highlightCard: {
    background: 'linear-gradient(135deg, #111827 0%, #1f2937 100%)',
    color: '#fff',
    borderRadius: '20px',
    padding: '20px 22px',
    boxShadow: '0 16px 34px rgba(17, 24, 39, 0.24)',
    marginBottom: '18px',
  } as const,
  highlightHeader: {
    fontSize: '13px',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.24em',
    color: '#fbbf24',
    marginBottom: '8px',
  },
  highlightValue: {
    fontSize: '32px',
    fontWeight: 700,
    marginBottom: '6px',
  } as const,
  highlightMeta: {
    color: '#d1d5db',
    fontSize: '14px',
  } as const,
  buttonRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap' as const,
  } as const,
  button: {
    flex: 1,
    border: 'none',
    borderRadius: '14px',
    background: 'linear-gradient(135deg, #f59e0b 0%, #fb923c 100%)',
    color: '#fff',
    fontSize: '16px',
    fontWeight: 700,
    padding: '14px 16px',
    cursor: 'pointer',
    boxShadow: '0 10px 20px rgba(245, 158, 11, 0.22)',
  } as const,
  secondaryButton: {
    border: '1px solid #f59e0b',
    borderRadius: '14px',
    background: '#fff7ed',
    color: '#9a2c00',
    fontSize: '16px',
    fontWeight: 700,
    padding: '14px 16px',
    cursor: 'pointer',
  } as const,
  savedSection: {
    marginTop: '18px',
    borderTop: '1px solid #f3f4f6',
    paddingTop: '16px',
  } as const,
  savedTitle: {
    fontSize: '15px',
    fontWeight: 700,
    marginBottom: '10px',
  } as const,
  savedList: {
    display: 'grid',
    gap: '10px',
  } as const,
  savedItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    padding: '12px 14px',
    background: '#f9fafb',
  } as const,
  savedMeta: {
    fontSize: '13px',
    color: '#6b7280',
    marginTop: '4px',
  } as const,
  savedAmount: {
    fontWeight: 700,
    color: '#111827',
  } as const,
}

export default App
