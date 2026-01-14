import React, { useEffect, useMemo, useState } from 'react'

const translations = {
  en: {
    mywallet: 'MyWallet',
    createNewProject: 'Create new project',
    projects: 'Projects',
    searchProjects: 'Search projects',
    projectDetails: 'Project Details',
    createProjectPrompt: 'Create a project to start.',
    project: 'Project',
    addedAmounts: 'Added amounts',
    addAmount: 'Add amount',
    amountDate: 'Amount date',
    note: 'Note',
    edit: 'Edit',
    delete: 'Delete',
    fullAmountOriginal: 'Full amount (original)',
    remainingAmountReduced: 'Remaining amount (reduced)',
    suppliers: 'Suppliers',
    addPartner: 'Add partner',
    searchSuppliers: 'Search suppliers',
    supplierName: 'Supplier name',
    phoneNumber: 'Phone number',
    address: 'Address',
    addSupplierBtn: 'Add partner',
    paidReceiptAmount: 'Paid receipt amount',
    receiptDate: 'Receipt date',
    addReceiptBtn: 'Add receipt',
    latestReceipt: 'Latest receipt',
    noReceiptsYet: 'No receipts yet.',
    whatsapp: 'WhatsApp',
    receipts: 'Receipts',
    previous: 'Previous',
    next: 'Next',
    page: 'Page',
    cancel: 'Cancel',
    save: 'Save',
    create: 'Create project',
    settings: 'Settings',
    language: 'Language',
    english: 'English',
    arabic: 'Arabic',
    logs: 'Logs',
    saveChanges: 'Save changes',
  },
  ar: {
    mywallet: 'محفظتي',
    createNewProject: 'إنشاء مشروع جديد',
    projects: 'المشاريع',
    searchProjects: 'ابحث في المشاريع',
    projectDetails: 'تفاصيل المشروع',
    createProjectPrompt: 'أنشئ مشروعاً للبدء.',
    project: 'المشروع',
    addedAmounts: 'المبالغ المضافة',
    addAmount: 'إضافة مبلغ',
    amountDate: 'تاريخ المبلغ',
    note: 'ملاحظة',
    edit: 'تعديل',
    delete: 'حذف',
    fullAmountOriginal: 'المبلغ الكلي (أصلي)',
    remainingAmountReduced: 'المبلغ المتبقي (متناقص)',
    suppliers: 'الشركاء',
    addPartner: 'إضافة شريك',
    searchSuppliers: 'ابحث في الشركاء',
    supplierName: 'اسم الشريك',
    phoneNumber: 'رقم الهاتف',
    address: 'العنوان',
    addSupplierBtn: 'إضافة شريك',
    paidReceiptAmount: 'مبلغ الإيصال المدفوع',
    receiptDate: 'تاريخ الإيصال',
    addReceiptBtn: 'أضف إيصال',
    latestReceipt: 'أحدث إيصال',
    noReceiptsYet: 'لا توجد إيصالات بعد.',
    whatsapp: 'واتساب',
    receipts: 'الإيصالات',
    previous: 'السابق',
    next: 'التالي',
    page: 'صفحة',
    cancel: 'إلغاء',
    save: 'حفظ',
    create: 'إنشاء مشروع',
    settings: 'الإعدادات',
    language: 'اللغة',
    english: 'الإنجليزية',
    arabic: 'العربية',
    logs: 'السجلات',
    saveChanges: 'حفظ التغييرات',
  },
}

function useI18n() {
  const [lang, setLang] = useState('en')

  useEffect(() => {
    let cancelled = false
    async function loadLang() {
      try {
        // Prefer persisted value from Electron main process when available
        const remote = await window.mywallet?.getLang?.()
        const saved = remote ?? (localStorage.getItem ? localStorage.getItem('mywallet.lang') : null)
        if (cancelled) return
        if (saved && (saved === 'en' || saved === 'ar')) setLang(saved)
      } catch (e) {
        try {
          const saved = localStorage.getItem('mywallet.lang')
          if (saved && (saved === 'en' || saved === 'ar')) setLang(saved)
        } catch (e) {}
      }
    }
    loadLang()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      if (localStorage && localStorage.setItem) localStorage.setItem('mywallet.lang', lang)
    } catch (e) {}

    // Persist to electron main process when available
    try {
      if (window.mywallet?.setLang) window.mywallet.setLang(lang)
    } catch (e) {}
  }, [lang])

  function t(key) {
    return (translations[lang] && translations[lang][key]) || key
  }

  return { lang, setLang, t }
}

function money(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return '0'
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return String(Date.now()) + '-' + Math.random().toString(16).slice(2)
}

function formatShortDate(value) {
  const d = value ? new Date(value) : new Date()
  if (Number.isNaN(d.getTime())) return new Date().toLocaleDateString()
  return d.toLocaleDateString()
}

function sanitizeWhatsAppNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '')
  return digits
}

function buildWhatsAppUrl(phone, text) {
  const number = sanitizeWhatsAppNumber(phone)
  if (!number) return ''
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}

function buildWhatsAppShareUrl(text) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

export default function App() {
  const { lang, setLang, t } = useI18n()
  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState(null)
  const [error, setError] = useState('')
  const [projectSearchTerm, setProjectSearchTerm] = useState('')
  const [supplierSearchTerm, setSupplierSearchTerm] = useState('')

  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false)
  const [editProjectName, setEditProjectName] = useState('')
  const [editProjectAddress, setEditProjectAddress] = useState('')

  const [isAddAmountOpen, setIsAddAmountOpen] = useState(false)
  const [addAmountValue, setAddAmountValue] = useState('')
  const [addAmountDate, setAddAmountDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  const [addAmountNote, setAddAmountNote] = useState('')

  const [isAddedAmountsOpen, setIsAddedAmountsOpen] = useState(false)

  const [isEditAddedAmountOpen, setIsEditAddedAmountOpen] = useState(false)
  const [editAddedAmountId, setEditAddedAmountId] = useState(null)
  const [editAddedAmountValue, setEditAddedAmountValue] = useState('')
  const [editAddedAmountDate, setEditAddedAmountDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  const [editAddedAmountNote, setEditAddedAmountNote] = useState('')

  const [isEditPartnerOpen, setIsEditPartnerOpen] = useState(false)
  const [editPartnerProjectId, setEditPartnerProjectId] = useState(null)
  const [editPartnerId, setEditPartnerId] = useState(null)
  const [editPartnerName, setEditPartnerName] = useState('')
  const [editPartnerPhone, setEditPartnerPhone] = useState('')
  const [editPartnerAddress, setEditPartnerAddress] = useState('')

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  )

  const selectedProjectAddedAmounts = useMemo(() => {
    const items = (selectedProject?.addedAmounts || []).filter(Boolean)
    items.sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime()
      const tb = new Date(b.createdAt || 0).getTime()
      return ta - tb
    })
    return items
  }, [selectedProject?.addedAmounts])

  const [view, setView] = useState('details') // 'details' | 'settings'
  const [settingsLang, setSettingsLang] = useState(lang)

  useEffect(() => {
    if (view === 'settings') setSettingsLang(lang)
  }, [view, lang])

  useEffect(() => {
    function onWindowError(e) {
      console.error('Uncaught error:', e)
      setError(String(e?.message || e))
    }

    function onRejection(e) {
      console.error('Unhandled rejection:', e)
      const reason = e && e.reason ? e.reason : e
      setError(String(reason?.message || reason))
    }

    window.addEventListener('error', onWindowError)
    window.addEventListener('unhandledrejection', onRejection)
    return () => {
      window.removeEventListener('error', onWindowError)
      window.removeEventListener('unhandledrejection', onRejection)
    }
  }, [])

  const filteredProjects = useMemo(() => {
    if (!projectSearchTerm.trim()) return projects
    const term = projectSearchTerm.toLowerCase()
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        (p.address && p.address.toLowerCase().includes(term))
    )
  }, [projects, projectSearchTerm])

  const filteredSuppliers = useMemo(() => {
    if (!selectedProject?.suppliers) return []
    if (!supplierSearchTerm.trim()) return selectedProject.suppliers
    const term = supplierSearchTerm.toLowerCase()
    return selectedProject.suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(term) ||
        (s.phone && s.phone.toLowerCase().includes(term)) ||
        (s.address && s.address.toLowerCase().includes(term))
    )
  }, [selectedProject?.suppliers, supplierSearchTerm])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const loaded = await window.mywallet?.getProjects?.()
        if (cancelled) return
        if (Array.isArray(loaded)) {
          setProjects(loaded)
          if (loaded.length > 0) setSelectedProjectId(loaded[0].id)
        }
      } catch (e) {
        // If IPC isn't ready (e.g. browser preview), app still runs in-memory.
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  async function persist(nextProjects) {
    setProjects(nextProjects)
    try {
      await window.mywallet?.setProjects?.(nextProjects)
    } catch (e) {
      // ignore (running without Electron)
    }
  }

  function createProject({ name, address, fullAmount }) {
    const full = Number(fullAmount)
    if (!name.trim()) {
      setError('Project name is required.')
      return false
    }
    if (!Number.isFinite(full) || full <= 0) {
      setError('Full cost must be a positive number.')
      return false
    }

    setError('')

    const project = {
      id: newId(),
      name: name.trim(),
      address: address.trim(),
      fullAmount: full,
      remainingAmount: full,
      addedAmounts: [],
      suppliers: [],
      createdAt: new Date().toISOString(),
    }

    const next = [project, ...projects]
    persist(next)
    setSelectedProjectId(project.id)
    return true
  }

  function addSupplier(projectId, { name, phone, address }) {
    if (!name.trim()) {
      setError('Supplier name is required.')
      return false
    }
    if (!phone.trim()) {
      setError('Supplier phone number is required.')
      return false
    }

    setError('')

    const next = projects.map((p) => {
      if (p.id !== projectId) return p
      const supplier = {
        id: newId(),
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        totalPaid: 0,
        receipts: [],
        createdAt: new Date().toISOString(),
      }
      return { ...p, suppliers: [supplier, ...(p.suppliers || [])] }
    })

    persist(next)
    return true
  }

  function addReceipt(projectId, supplierId, amount, date, note) {
    const a = Number(amount)
    if (!Number.isFinite(a) || a <= 0) return setError('Receipt amount must be a positive number.')

    const project = projects.find((p) => p.id === projectId)
    if (!project) return

    const remaining = Number(project.remainingAmount)
    if (Number.isFinite(remaining) && a > remaining) {
      return setError('Receipt amount cannot be more than the project remaining amount.')
    }

    setError('')

    const next = projects.map((p) => {
      if (p.id !== projectId) return p

      const updatedSuppliers = (p.suppliers || []).map((s) => {
        if (s.id !== supplierId) return s
        const receipt = {
          id: newId(),
          amount: a,
          createdAt: date ? new Date(date).toISOString() : new Date().toISOString(),
          note: note ? String(note).trim() : '',
        }

        const nextReceipts = [...(s.receipts || []), receipt]
        nextReceipts.sort((x, y) => {
          const tx = new Date(x.createdAt || 0).getTime()
          const ty = new Date(y.createdAt || 0).getTime()
          return tx - ty
        })
        return {
          ...s,
          totalPaid: Number(s.totalPaid || 0) + a,
          receipts: nextReceipts,
        }
      })

      return {
        ...p,
        remainingAmount: Number(p.remainingAmount || 0) - a,
        suppliers: updatedSuppliers,
      }
    })

    persist(next)
  }

  function updateReceipt(projectId, supplierId, receiptId, { amount, date, note }) {
    const nextAmount = Number(amount)
    if (!Number.isFinite(nextAmount) || nextAmount <= 0) return setError('Receipt amount must be a positive number.')

    const project = projects.find((p) => p.id === projectId)
    if (!project) return false

    const supplier = (project.suppliers || []).find((s) => s.id === supplierId)
    if (!supplier) return false

    const receipt = (supplier.receipts || []).find((r) => r.id === receiptId)
    if (!receipt) return false

    const prevAmount = Number(receipt.amount || 0)
    const delta = nextAmount - prevAmount

    const remaining = Number(project.remainingAmount)
    if (Number.isFinite(remaining) && delta > remaining) {
      return setError('Receipt amount cannot be more than the project remaining amount.')
    }

    setError('')

    const nextProjects = projects.map((p) => {
      if (p.id !== projectId) return p

      const updatedSuppliers = (p.suppliers || []).map((s) => {
        if (s.id !== supplierId) return s
        const updatedReceipts = (s.receipts || []).map((r) => {
          if (r.id !== receiptId) return r
          return {
            ...r,
            amount: nextAmount,
            createdAt: date ? new Date(date).toISOString() : r.createdAt,
            note: note !== undefined ? String(note).trim() : r.note,
          }
        })

        updatedReceipts.sort((a, b) => {
          const ta = new Date(a.createdAt || 0).getTime()
          const tb = new Date(b.createdAt || 0).getTime()
          return ta - tb
        })

        return {
          ...s,
          totalPaid: Number(s.totalPaid || 0) + delta,
          receipts: updatedReceipts,
        }
      })

      return {
        ...p,
        remainingAmount: Number(p.remainingAmount || 0) - delta,
        suppliers: updatedSuppliers,
      }
    })

    persist(nextProjects)
    return true
  }

  function deleteReceipt(projectId, supplierId, receiptId) {
    if (!window.confirm('Delete this receipt? This cannot be undone.')) return false

    const project = projects.find((p) => p.id === projectId)
    if (!project) return false

    const supplier = (project.suppliers || []).find((s) => s.id === supplierId)
    if (!supplier) return false

    const receipt = (supplier.receipts || []).find((r) => r.id === receiptId)
    if (!receipt) return false

    const amount = Number(receipt.amount || 0)
    const refund = Number.isFinite(amount) ? amount : 0

    setError('')

    const nextProjects = projects.map((p) => {
      if (p.id !== projectId) return p

      const updatedSuppliers = (p.suppliers || []).map((s) => {
        if (s.id !== supplierId) return s
        const nextReceipts = (s.receipts || []).filter((r) => r.id !== receiptId)
        return {
          ...s,
          totalPaid: Number(s.totalPaid || 0) - refund,
          receipts: nextReceipts,
        }
      })

      return {
        ...p,
        remainingAmount: Number(p.remainingAmount || 0) + refund,
        suppliers: updatedSuppliers,
      }
    })

    persist(nextProjects)
    return true
  }

  function updateProject(projectId, { name, address }) {
    if (!name.trim()) {
      setError('Project name is required.')
      return false
    }

    setError('')

    const next = projects.map((p) => {
      if (p.id !== projectId) return p
      return { ...p, name: name.trim(), address: address.trim() }
    })

    persist(next)
    return true
  }

  function addProjectAmount(projectId, amount, date, note) {
    const a = Number(amount)
    if (!Number.isFinite(a) || a <= 0) {
      setError('Amount must be a positive number.')
      return false
    }

    setError('')

    const record = {
      id: newId(),
      amount: a,
      createdAt: date ? new Date(date).toISOString() : new Date().toISOString(),
      note: note ? String(note).trim() : '',
    }

    const next = projects.map((p) => {
      if (p.id !== projectId) return p

      const addedAmounts = [...((p.addedAmounts || []).filter(Boolean)), record]
      addedAmounts.sort((x, y) => {
        const tx = new Date(x.createdAt || 0).getTime()
        const ty = new Date(y.createdAt || 0).getTime()
        return tx - ty
      })
      return {
        ...p,
        fullAmount: Number(p.fullAmount || 0) + a,
        remainingAmount: Number(p.remainingAmount || 0) + a,
        addedAmounts,
      }
    })

    persist(next)
    return true
  }

  function updateProjectAddedAmount(projectId, recordId, { amount, date, note }) {
    const nextAmount = Number(amount)
    if (!Number.isFinite(nextAmount) || nextAmount <= 0) {
      setError('Amount must be a positive number.')
      return false
    }

    const project = projects.find((p) => p.id === projectId)
    if (!project) return false

    const record = (project.addedAmounts || []).find((a) => a.id === recordId)
    if (!record) return false

    const prevAmount = Number(record.amount || 0)
    const delta = nextAmount - prevAmount

    setError('')

    const next = projects.map((p) => {
      if (p.id !== projectId) return p

      const updated = (p.addedAmounts || []).map((a) => {
        if (a.id !== recordId) return a
        return {
          ...a,
          amount: nextAmount,
          createdAt: date ? new Date(date).toISOString() : a.createdAt,
          note: note !== undefined ? String(note).trim() : a.note,
        }
      })

      updated.sort((a, b) => {
        const ta = new Date(a.createdAt || 0).getTime()
        const tb = new Date(b.createdAt || 0).getTime()
        return ta - tb
      })

      return {
        ...p,
        fullAmount: Number(p.fullAmount || 0) + delta,
        remainingAmount: Number(p.remainingAmount || 0) + delta,
        addedAmounts: updated,
      }
    })

    persist(next)
    return true
  }

  function deleteProjectAddedAmount(projectId, recordId) {
    if (!window.confirm('Delete this amount? This cannot be undone.')) return false

    const project = projects.find((p) => p.id === projectId)
    if (!project) return false

    const record = (project.addedAmounts || []).find((a) => a.id === recordId)
    if (!record) return false

    const amount = Number(record.amount || 0)
    const value = Number.isFinite(amount) ? amount : 0

    setError('')

    const next = projects.map((p) => {
      if (p.id !== projectId) return p
      return {
        ...p,
        fullAmount: Number(p.fullAmount || 0) - value,
        remainingAmount: Number(p.remainingAmount || 0) - value,
        addedAmounts: (p.addedAmounts || []).filter((a) => a.id !== recordId),
      }
    })

    persist(next)
    return true
  }

  function updateSupplier(projectId, supplierId, { name, phone, address }) {
    if (!name.trim()) {
      setError('Supplier name is required.')
      return false
    }
    if (!phone.trim()) {
      setError('Supplier phone number is required.')
      return false
    }

    setError('')

    const next = projects.map((p) => {
      if (p.id !== projectId) return p
      const updatedSuppliers = (p.suppliers || []).map((s) => {
        if (s.id !== supplierId) return s
        return { ...s, name: name.trim(), phone: phone.trim(), address: address.trim() }
      })
      return { ...p, suppliers: updatedSuppliers }
    })

    persist(next)
    return true
  }

  function deleteProject(projectId) {
    if (!window.confirm('Delete this project? This cannot be undone.')) return false
    const next = projects.filter((p) => p.id !== projectId)
    persist(next)
    if (selectedProjectId === projectId) {
      setSelectedProjectId(next.length > 0 ? next[0].id : null)
    }
    return true
  }

  function deleteSupplier(projectId, supplierId) {
    if (!window.confirm('Delete this partner? This cannot be undone.')) return false
    const next = projects.map((p) => {
      if (p.id !== projectId) return p

      const suppliers = p.suppliers || []
      const supplier = suppliers.find((s) => s.id === supplierId) || null
      const refund = supplier ? Number(supplier.totalPaid || 0) : 0

      return {
        ...p,
        remainingAmount: Number(p.remainingAmount || 0) + (Number.isFinite(refund) ? refund : 0),
        suppliers: suppliers.filter((s) => s.id !== supplierId),
      }
    })
    persist(next)
    return true
  }

  return (
    <div className="window">
      <div className="titlebar">
        <div className="titlebarTitle">{t('mywallet')}</div>
        <div className="titlebarControls">
          <button
            className="secondary"
            onClick={() => {
              try {
                window.mywallet?.minimize?.()
              } catch (e) {}
            }}
            aria-label="Minimize"
            title="Minimize"
          >
            _
          </button>
          <button
            className="secondary"
            onClick={() => {
              try {
                window.mywallet?.close?.()
              } catch (e) {}
            }}
            aria-label="Close"
            title="Close"
          >
            X
          </button>
        </div>
      </div>

      <div className="app">
        <Sidebar
        projects={filteredProjects}
        selectedProjectId={selectedProjectId}
        onSelectProject={setSelectedProjectId}
        onCreateProject={createProject}
        searchTerm={projectSearchTerm}
        onSearchChange={setProjectSearchTerm}
        setView={setView}
        t={t}
        />

        <main className="main">
        <ErrorBoundary onError={(err) => setError(String(err))}>
        <div className="h1">{t('projectDetails')}</div>

        {error ? <div className="card error">{error}</div> : null}

        {!selectedProject && view === 'details' ? (
          <div className="card">
            <div className="muted">{t('createProjectPrompt')}</div>
          </div>
        ) : view === 'settings' ? (
          <div className="card">
            <div className="h1">{t('settings')}</div>
            <div className="col">
              <label>{t('language')}</label>
              <div className="row">
                <button className={settingsLang === 'en' ? '' : 'secondary'} onClick={() => setSettingsLang('en')}>
                  {t('english')}
                </button>
                <button className={settingsLang === 'ar' ? '' : 'secondary'} onClick={() => setSettingsLang('ar')}>
                  {t('arabic')}
                </button>
                <button
                  style={{ marginLeft: 8 }}
                  onClick={() => {
                    setLang(settingsLang)
                    try {
                      if (window.mywallet?.setLang) window.mywallet.setLang(settingsLang)
                    } catch (e) {}
                    try {
                      if (localStorage && localStorage.setItem) localStorage.setItem('mywallet.lang', settingsLang)
                    } catch (e) {}
                    setView('details')
                  }}
                >
                  {t('saveChanges')}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div className="h1" style={{ margin: 0 }}>{t('project')}</div>
                <div className="row">
                  <button
                    className="secondary"
                    onClick={() => {
                      setIsAddedAmountsOpen(true)
                    }}
                  >
                    {t('addedAmounts')}
                  </button>

                  <button
                    className="secondary"
                    onClick={() => {
                      setIsAddAmountOpen(true)
                      setAddAmountValue('')
                      setAddAmountDate(new Date().toISOString().split('T')[0])
                      setAddAmountNote('')
                    }}
                  >
                    {t('addAmount')}
                  </button>

                  <button
                    className="secondary"
                    onClick={() => {
                      setEditProjectName(selectedProject.name || '')
                      setEditProjectAddress(selectedProject.address || '')
                      setIsEditProjectOpen(true)
                    }}
                  >
                    {t('edit')}
                  </button>

                  <button
                    className="secondary"
                    onClick={() => {
                      deleteProject(selectedProject.id)
                    }}
                  >
                    {t('delete')}
                  </button>
                </div>
              </div>

              <div className="kv">
                <div className="k">Name</div>
                <div className="v">{selectedProject.name}</div>

                <div className="k">{t('address')}</div>
                <div className="v">{selectedProject.address || <span className="muted">—</span>}</div>

                <div className="k">{t('fullAmountOriginal')}</div>
                <div className="v">{money(selectedProject.fullAmount)}</div>

                <div className="k">{t('remainingAmountReduced')}</div>
                <div className="v">{money(selectedProject.remainingAmount)}</div>
              </div>
            </div>

            <Modal open={isAddAmountOpen} title={t('addAmount')} onClose={() => setIsAddAmountOpen(false)}>
              <div className="col">
                <label>{t('addAmount')}</label>
                <input
                  value={addAmountValue}
                  onChange={(e) => setAddAmountValue(e.target.value)}
                  placeholder="e.g. 5000"
                  inputMode="decimal"
                  autoFocus
                />

                <label>{t('amountDate')}</label>
                <input type="date" value={addAmountDate} onChange={(e) => setAddAmountDate(e.target.value)} />

                <label>{t('note')}</label>
                <input
                  value={addAmountNote}
                  onChange={(e) => setAddAmountNote(e.target.value)}
                  placeholder="e.g. Initial payment"
                />

                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  <button className="secondary" onClick={() => setIsAddAmountOpen(false)}>
                    {t('cancel')}
                  </button>
                  <button
                    onClick={() => {
                      const ok = addProjectAmount(selectedProject.id, addAmountValue, addAmountDate, addAmountNote)
                      if (!ok) return
                      setIsAddAmountOpen(false)
                      setAddAmountValue('')
                      setAddAmountNote('')
                    }}
                  >
                    {t('addAmount')}
                  </button>
                </div>
              </div>
            </Modal>

            <Modal
              open={isAddedAmountsOpen}
              title={t('logs')}
              onClose={() => setIsAddedAmountsOpen(false)}
            >
              <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 10 }}>
                <button
                  className="secondary"
                  disabled={!selectedProjectAddedAmounts.length}
                  onClick={() => {
                    const items = selectedProjectAddedAmounts.map(
                      (a) => `${formatShortDate(a.createdAt)} - ${money(a.amount)}`
                    )
                    const total = selectedProjectAddedAmounts.reduce(
                      (sum, a) => sum + Number(a.amount || 0),
                      0
                    )
                    const text = `Project: ${selectedProject.name}\nAdded amounts (${items.length})\nTotal added: ${money(total)}\n\n${items.join(
                      '\n'
                    )}`
                    window.open(buildWhatsAppShareUrl(text), '_blank', 'noopener,noreferrer')
                  }}
                >
                  WhatsApp
                </button>
              </div>

              {selectedProjectAddedAmounts.length === 0 ? (
                <div className="muted">{t('noReceiptsYet')}</div>
              ) : (
                <div style={{ maxHeight: '60vh', overflow: 'auto' }}>
                  <div className="list">
                    {selectedProjectAddedAmounts.map((a) => (
                      <div key={a.id} className="listItem" style={{ cursor: 'default' }}>
                        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <div className="col" style={{ gap: 2 }}>
                            <div style={{ fontWeight: 700 }}>{money(a.amount)}</div>
                            <div className="muted">{t('amountDate')}: {formatShortDate(a.createdAt)}</div>
                            {a.note ? <div className="muted">{a.note}</div> : null}
                          </div>
                          <div className="row" style={{ justifyContent: 'flex-end' }}>
                            <button
                              className="secondary"
                              onClick={() => {
                                setEditAddedAmountId(a.id)
                                setEditAddedAmountValue(String(a.amount ?? ''))
                                setEditAddedAmountNote(String(a.note ?? ''))
                                try {
                                  const d = a.createdAt ? new Date(a.createdAt) : new Date()
                                  setEditAddedAmountDate(
                                    Number.isNaN(d.getTime()) ? new Date().toISOString().split('T')[0] : d.toISOString().split('T')[0]
                                  )
                                } catch (e) {
                                  setEditAddedAmountDate(new Date().toISOString().split('T')[0])
                                }
                                setIsEditAddedAmountOpen(true)
                              }}
                            >
                              {t('edit')}
                            </button>

                            <button
                              className="secondary"
                              onClick={() => {
                                if (!selectedProject) return
                                deleteProjectAddedAmount(selectedProject.id, a.id)
                              }}
                            >
                              {t('delete')}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Modal>

            <Modal open={isEditAddedAmountOpen} title={t('edit')} onClose={() => setIsEditAddedAmountOpen(false)}>
              <div className="col">
                <label>{t('addAmount')}</label>
                <input
                  value={editAddedAmountValue}
                  onChange={(e) => setEditAddedAmountValue(e.target.value)}
                  placeholder="e.g. 5000"
                  inputMode="decimal"
                  autoFocus
                />

                <label>{t('amountDate')}</label>
                <input type="date" value={editAddedAmountDate} onChange={(e) => setEditAddedAmountDate(e.target.value)} />

                <label>{t('note')}</label>
                <input
                  value={editAddedAmountNote}
                  onChange={(e) => setEditAddedAmountNote(e.target.value)}
                  placeholder="e.g. Initial payment"
                />

                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  <button className="secondary" onClick={() => setIsEditAddedAmountOpen(false)}>
                    {t('cancel')}
                  </button>
                  <button
                    onClick={() => {
                      if (!selectedProject || !editAddedAmountId) return
                      const ok = updateProjectAddedAmount(selectedProject.id, editAddedAmountId, {
                        amount: editAddedAmountValue,
                        date: editAddedAmountDate,
                        note: editAddedAmountNote,
                      })
                      if (!ok) return
                      setIsEditAddedAmountOpen(false)
                    }}
                  >
                    {t('save')}
                  </button>
                </div>
              </div>
            </Modal>

            <Modal open={isEditProjectOpen} title={t('edit')} onClose={() => setIsEditProjectOpen(false)}>
              <div className="col">
                <label>Project name</label>
                <input
                  value={editProjectName}
                  onChange={(e) => setEditProjectName(e.target.value)}
                  placeholder="e.g. House Build"
                  autoFocus
                />

                <label>Project address</label>
                <input
                  value={editProjectAddress}
                  onChange={(e) => setEditProjectAddress(e.target.value)}
                  placeholder="e.g. 123 Main St"
                />

                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  <button className="secondary" onClick={() => setIsEditProjectOpen(false)}>
                    {t('cancel')}
                  </button>
                  <button
                    onClick={() => {
                      const ok = updateProject(selectedProject.id, {
                        name: editProjectName,
                        address: editProjectAddress,
                      })
                      if (!ok) return
                      setIsEditProjectOpen(false)
                    }}
                  >
                    {t('save')}
                  </button>
                </div>
              </div>
            </Modal>

            <Suppliers
              project={selectedProject}
              suppliers={filteredSuppliers}
              onAddSupplier={(data) => addSupplier(selectedProject.id, data)}
              onAddReceipt={(supplierId, amount, date, note) => addReceipt(selectedProject.id, supplierId, amount, date, note)}
              onUpdateReceipt={(supplierId, receiptId, amount, date, note) =>
                updateReceipt(selectedProject.id, supplierId, receiptId, { amount, date, note })
              }
              onDeleteReceipt={(supplierId, receiptId) => deleteReceipt(selectedProject.id, supplierId, receiptId)}
              onEditSupplier={(supplier) => {
                setEditPartnerProjectId(selectedProject.id)
                setEditPartnerId(supplier.id)
                setEditPartnerName(supplier.name || '')
                setEditPartnerPhone(supplier.phone || '')
                setEditPartnerAddress(supplier.address || '')
                setIsEditPartnerOpen(true)
              }}
              onDeleteSupplier={(supplierId) => deleteSupplier(selectedProject.id, supplierId)}
              searchTerm={supplierSearchTerm}
              onSearchChange={setSupplierSearchTerm}
              t={t}
              lang={lang}
            />

            <Modal
              open={isEditPartnerOpen}
              title={t('edit')}
              onClose={() => setIsEditPartnerOpen(false)}
            >
              <div className="col">
                <label>Partner name</label>
                <input
                  value={editPartnerName}
                  onChange={(e) => setEditPartnerName(e.target.value)}
                  placeholder="e.g. ABC Concrete"
                  autoFocus
                />

                <label>Phone number</label>
                <input
                  value={editPartnerPhone}
                  onChange={(e) => setEditPartnerPhone(e.target.value)}
                  placeholder="e.g. +1 555 123 4567"
                />

                <label>Address</label>
                <input
                  value={editPartnerAddress}
                  onChange={(e) => setEditPartnerAddress(e.target.value)}
                  placeholder="e.g. Partner address"
                />

                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  <button className="secondary" onClick={() => setIsEditPartnerOpen(false)}>
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (!editPartnerProjectId || !editPartnerId) return
                      const ok = updateSupplier(editPartnerProjectId, editPartnerId, {
                        name: editPartnerName,
                        phone: editPartnerPhone,
                        address: editPartnerAddress,
                      })
                      if (!ok) return
                      setIsEditPartnerOpen(false)
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            </Modal>
          </>
        )}
        </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}

function Sidebar({ projects, selectedProjectId, onSelectProject, onCreateProject, searchTerm, onSearchChange, setView, t }) {
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [fullAmount, setFullAmount] = useState('')

  return (
    <aside className="sidebar">
      <div className="h1">{t ? t('mywallet') : 'MyWallet'}</div>

      <div className="card">
        <button onClick={() => setIsCreateProjectOpen(true)}>{t ? t('createNewProject') : 'Create new project'}</button>
        <button style={{ marginLeft: 8 }} onClick={() => setView && setView('settings')}>
          {t ? t('settings') : 'Settings'}
        </button>
      </div>

      <Modal
        open={isCreateProjectOpen}
        title="Create new project"
        onClose={() => setIsCreateProjectOpen(false)}
      >
        <div className="col">
          <label>Project name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. House Build"
            autoFocus
          />

          <label>Project address</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. 123 Main St" />

          <label>Full cost</label>
          <input
            value={fullAmount}
            onChange={(e) => setFullAmount(e.target.value)}
            placeholder="e.g. 250000"
            inputMode="decimal"
          />

          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="secondary" onClick={() => setIsCreateProjectOpen(false)}>
              Cancel
            </button>
            <button
              onClick={() => {
                const ok = onCreateProject({ name, address, fullAmount })
                if (!ok) return
                setName('')
                setAddress('')
                setFullAmount('')
                setIsCreateProjectOpen(false)
              }}
            >
              Create project
            </button>
          </div>
        </div>
      </Modal>

      <div className="h1">{t ? t('projects') : 'Projects'}</div>
      
      <div className="card" style={{ marginBottom: 12 }}>
        <div className="col">
          <label>{t ? t('searchProjects') : 'Search projects'}</label>
          <input
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name or address..."
          />
        </div>
      </div>

      <div className="list">
        {projects.length === 0 ? <div className="muted">No projects yet.</div> : null}
        {projects.map((p) => (
          <div
            key={p.id}
            className={`listItem ${p.id === selectedProjectId ? 'active' : ''}`}
            onClick={() => onSelectProject(p.id)}
            role="button"
            tabIndex={0}
          >
            <div style={{ fontWeight: 700 }}>{p.name}</div>
            <div className="muted">{t ? `${t('remainingAmountReduced')}: ${money(p.remainingAmount)}` : `Remaining: ${money(p.remainingAmount)}`}</div>
          </div>
        ))}
      </div>
    </aside>
  )
}

function Suppliers({ project, suppliers, onAddSupplier, onAddReceipt, onUpdateReceipt, onDeleteReceipt, onEditSupplier, onDeleteSupplier, searchTerm, onSearchChange, t, lang }) {
  const [isAddSupplierOpen, setIsAddSupplierOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="h1" style={{ margin: 0 }}>{t ? t('suppliers') : 'Suppliers'}</div>
        <button onClick={() => setIsAddSupplierOpen(true)}>{t ? t('addPartner') : 'Add partner'}</button>
      </div>

      <Modal
        open={isAddSupplierOpen}
        title={t ? t('addPartner') : 'Add partner'}
        onClose={() => setIsAddSupplierOpen(false)}
      >
        <div className="col">
          <label>{t ? t('supplierName') : 'Partner name'}</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. ABC Concrete"
            autoFocus
          />

          <label>{t ? t('phoneNumber') : 'Phone number'}</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. +1 555 123 4567" />

          <label>{t ? t('address') : 'Address'}</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="e.g. Partner address" />

          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="secondary" onClick={() => setIsAddSupplierOpen(false)}>
              {t ? t('cancel') : 'Cancel'}
            </button>
            <button
              onClick={() => {
                const ok = onAddSupplier({ name, phone, address })
                if (!ok) return
                setName('')
                setPhone('')
                setAddress('')
                setIsAddSupplierOpen(false)
              }}
            >
              {t ? t('addSupplierBtn') : 'Add partner'}
            </button>
          </div>
        </div>
      </Modal>

      <div className="card" style={{ marginBottom: 12 }}>
        <div className="col">
          <label>{t ? t('searchSuppliers') : 'Search suppliers'}</label>
          <input
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, phone, or address..."
          />
        </div>
      </div>

      {suppliers.length === 0 ? (
        <div className="muted">
          {(project.suppliers || []).length === 0 ? 'No suppliers yet.' : 'No suppliers match your search.'}
        </div>
      ) : null}

      {suppliers.map((s) => (
        <SupplierCard
          key={s.id}
          supplier={s}
          onAddReceipt={(amount, date, note) => onAddReceipt(s.id, amount, date, note)}
          onUpdateReceipt={(receiptId, amount, date, note) => onUpdateReceipt?.(s.id, receiptId, amount, date, note)}
          onDeleteReceipt={(receiptId) => onDeleteReceipt?.(s.id, receiptId)}
          onEdit={() => onEditSupplier?.(s)}
          onDelete={() => onDeleteSupplier?.(s.id)}
          t={t}
          lang={lang}
        />
      ))}
    </div>
  )
}

function SupplierCard({ supplier, onAddReceipt, onUpdateReceipt, onDeleteReceipt, onEdit, onDelete, t }) {
  const [amount, setAmount] = useState('')
  const [receiptDate, setReceiptDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  const [receiptNote, setReceiptNote] = useState('')
  const [isReceiptsOpen, setIsReceiptsOpen] = useState(false)
  const [receiptsPage, setReceiptsPage] = useState(0)

  const [isEditReceiptOpen, setIsEditReceiptOpen] = useState(false)
  const [editReceiptId, setEditReceiptId] = useState(null)
  const [editReceiptAmount, setEditReceiptAmount] = useState('')
  const [editReceiptDate, setEditReceiptDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  const [editReceiptNote, setEditReceiptNote] = useState('')

  const receipts = [...(supplier.receipts || [])]
  receipts.sort((a, b) => {
    const ta = new Date(a.createdAt || 0).getTime()
    const tb = new Date(b.createdAt || 0).getTime()
    return ta - tb
  })
  const latestReceipt = receipts.length ? receipts[receipts.length - 1] : null
  const currentReceiptAmount = latestReceipt ? Number(latestReceipt.amount || 0) : 0
  const totalReceiptsAmount = Number(supplier.totalPaid || 0)
  const latestReceiptDate = formatShortDate(latestReceipt?.createdAt)
  const whatsappText = `Date: ${latestReceiptDate}\nCurrent receipt: ${money(currentReceiptAmount)}\nTotal receipts: ${money(totalReceiptsAmount)}`
  const whatsappUrl = buildWhatsAppUrl(supplier.phone, whatsappText)

  const receiptsPageSize = 10
  const totalReceiptsPages = Math.max(1, Math.ceil(receipts.length / receiptsPageSize))
  const safeReceiptsPage = Math.min(Math.max(0, receiptsPage), totalReceiptsPages - 1)
  const pageReceipts = receipts.slice(
    safeReceiptsPage * receiptsPageSize,
    safeReceiptsPage * receiptsPageSize + receiptsPageSize
  )

  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontWeight: 800 }}>{supplier.name}</div>
          <div className="muted">
            {supplier.phone} {supplier.address ? `• ${supplier.address}` : ''}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="muted">Total paid</div>
          <div style={{ fontWeight: 800 }}>{money(supplier.totalPaid)}</div>

          <div style={{ marginTop: 8 }} className="row">
            <button
              className="secondary"
              disabled={!whatsappUrl}
              onClick={() => {
                if (!whatsappUrl) return
                window.open(whatsappUrl, '_blank', 'noopener,noreferrer')
              }}
              title={whatsappUrl ? (t ? t('whatsapp') : 'Send WhatsApp message') : 'Add a valid phone number to use WhatsApp'}
            >
              {t ? t('whatsapp') : 'WhatsApp'}
            </button>

            <button className="secondary" onClick={onEdit}>
              {t ? t('edit') : 'Edit'}
            </button>

            <button className="secondary" onClick={() => onDelete && onDelete()}>
              {t ? t('delete') : 'Delete'}
            </button>

            <button
              className="secondary"
              onClick={() => {
                setReceiptsPage(0)
                setIsReceiptsOpen(true)
              }}
            >
              {t ? t('receipts') : 'Receipts'}
            </button>
          </div>
        </div>
      </div>

      <hr />

      <div className="col">
        <div className="row">
          <div className="col">
            <label>{t ? t('paidReceiptAmount') : 'Paid receipt amount'}</label>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 1500"
              inputMode="decimal"
            />
          </div>
          <div className="col">
            <label>{t ? t('receiptDate') : 'Receipt date'}</label>
            <input
              type="date"
              value={receiptDate}
              onChange={(e) => setReceiptDate(e.target.value)}
            />
          </div>
        </div>
        <div className="row">
          <div className="col" style={{ flex: 1 }}>
            <label>{t ? t('note') : 'Note'}</label>
            <input
              value={receiptNote}
              onChange={(e) => setReceiptNote(e.target.value)}
              placeholder="e.g. Cement delivery"
            />
          </div>
          <button
            onClick={() => {
              onAddReceipt(amount, receiptDate, receiptNote)
              setAmount('')
              setReceiptDate(new Date().toISOString().split('T')[0])
              setReceiptNote('')
            }}
          >
            {t ? t('addReceiptBtn') : 'Add receipt'}
          </button>
        </div>
      </div>

      {(supplier.receipts || []).length > 0 ? (
        <div style={{ marginTop: 10 }} className="muted">
          {t ? t('latestReceipt') : 'Latest receipt'}: {money((supplier.receipts || [])[((supplier.receipts || []).length || 1) - 1]?.amount)}
        </div>
      ) : (
        <div style={{ marginTop: 10 }} className="muted">
          {t ? t('noReceiptsYet') : 'No receipts yet.'}
        </div>
      )}

      {isReceiptsOpen ? (
        <Modal open={isReceiptsOpen} title={`${t ? t('receipts') : 'Receipts'} - ${supplier.name}`} onClose={() => setIsReceiptsOpen(false)}>
          <div className="row" style={{ justifyContent: 'flex-end', marginBottom: 10 }}>
            <button
              className="secondary"
              disabled={!((receipts || []).length)}
              onClick={() => {
                const items = (receipts || []).map((r) => `${formatShortDate(r.createdAt)} - ${money(r.amount)}`)
                const total = (receipts || []).reduce((s, r) => s + Number(r.amount || 0), 0)
                const text = `Partner: ${supplier.name}\nTotal receipts: ${money(total)}\n\n${items.join('\n')}`
                // Prefer sending to supplier phone if available, otherwise open generic share
                const url = sanitizeWhatsAppNumber(supplier.phone) ? buildWhatsAppUrl(supplier.phone, text) : buildWhatsAppShareUrl(text)
                window.open(url, '_blank', 'noopener,noreferrer')
              }}
            >
              {t ? t('whatsapp') : 'WhatsApp'}
            </button>
          </div>

          {(receipts || []).length > receiptsPageSize ? (
            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <button
                className="secondary"
                disabled={safeReceiptsPage <= 0}
                onClick={() => setReceiptsPage((p) => Math.max(0, p - 1))}
              >
                {t ? t('previous') : 'Previous'}
              </button>
              <div className="muted">
                {(t ? t('page') : 'Page') + ` ${safeReceiptsPage + 1} / ${totalReceiptsPages}`}
              </div>
              <button
                className="secondary"
                disabled={safeReceiptsPage >= totalReceiptsPages - 1}
                onClick={() => setReceiptsPage((p) => Math.min(totalReceiptsPages - 1, p + 1))}
              >
                {t ? t('next') : 'Next'}
              </button>
            </div>
          ) : null}

          {(receipts || []).length === 0 ? (
            <div className="muted">{t ? t('noReceiptsYet') : 'No receipts yet.'}</div>
          ) : (
            <div className="list">
              {pageReceipts.map((r) => (
                <div key={r.id} className="listItem" style={{ cursor: 'default' }}>
                  <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <div className="col" style={{ gap: 2 }}>
                      <div style={{ fontWeight: 700 }}>{money(r.amount)}</div>
                      <div className="muted">{formatShortDate(r.createdAt)}</div>
                      {r.note ? <div className="muted">{r.note}</div> : null}
                    </div>
                    <div className="row" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="secondary"
                        onClick={() => {
                          setEditReceiptId(r.id)
                          setEditReceiptAmount(String(r.amount ?? ''))
                          setEditReceiptNote(String(r.note ?? ''))
                          try {
                            const d = r.createdAt ? new Date(r.createdAt) : new Date()
                            setEditReceiptDate(
                              Number.isNaN(d.getTime()) ? new Date().toISOString().split('T')[0] : d.toISOString().split('T')[0]
                            )
                          } catch (e) {
                            setEditReceiptDate(new Date().toISOString().split('T')[0])
                          }
                          setIsEditReceiptOpen(true)
                        }}
                        disabled={!onUpdateReceipt}
                      >
                        {t ? t('edit') : 'Edit'}
                      </button>

                      <button
                        className="secondary"
                        onClick={() => {
                          if (!onDeleteReceipt) return
                          onDeleteReceipt(r.id)
                        }}
                        disabled={!onDeleteReceipt}
                      >
                        {t ? t('delete') : 'Delete'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal>
      ) : null}

      {isEditReceiptOpen ? (
        <Modal open={isEditReceiptOpen} title={t ? t('edit') : 'Edit'} onClose={() => setIsEditReceiptOpen(false)}>
          <div className="col">
            <label>{t ? t('paidReceiptAmount') : 'Paid receipt amount'}</label>
            <input
              value={editReceiptAmount}
              onChange={(e) => setEditReceiptAmount(e.target.value)}
              placeholder="e.g. 1500"
              inputMode="decimal"
              autoFocus
            />

            <label>{t ? t('receiptDate') : 'Receipt date'}</label>
            <input type="date" value={editReceiptDate} onChange={(e) => setEditReceiptDate(e.target.value)} />

            <label>{t ? t('note') : 'Note'}</label>
            <input
              value={editReceiptNote}
              onChange={(e) => setEditReceiptNote(e.target.value)}
              placeholder="e.g. Cement delivery"
            />

            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button className="secondary" onClick={() => setIsEditReceiptOpen(false)}>
                {t ? t('cancel') : 'Cancel'}
              </button>
              <button
                onClick={() => {
                  if (!onUpdateReceipt || !editReceiptId) return
                  onUpdateReceipt(editReceiptId, editReceiptAmount, editReceiptDate, editReceiptNote)
                  setIsEditReceiptOpen(false)
                }}
              >
                {t ? t('save') : 'Save'}
              </button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  )
}

// Receipts modal is local to each SupplierCard via state above; reuse Modal component here by
// rendering it within the SupplierCard scope when open.

function Modal({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="modalOverlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modalHeader">
          <div style={{ fontWeight: 800 }}>{title}</div>
          <button className="secondary" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught', error, info)
    if (this.props.onError) this.props.onError(error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card error">
          <div style={{ fontWeight: 700 }}>Application error</div>
          <div className="muted">{String(this.state.error)}</div>
        </div>
      )
    }
    return this.props.children
  }
}
