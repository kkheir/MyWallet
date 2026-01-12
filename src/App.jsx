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
    addReceiptBtn: 'Add receipt',
    latestReceipt: 'Latest receipt',
    noReceiptsYet: 'No receipts yet.',
    whatsapp: 'WhatsApp',
    receipts: 'Receipts',
    cancel: 'Cancel',
    save: 'Save',
    create: 'Create project',
    settings: 'Settings',
    language: 'Language',
    english: 'English',
    arabic: 'Arabic',
    logs: 'Logs',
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
    addReceiptBtn: 'أضف إيصال',
    latestReceipt: 'أحدث إيصال',
    noReceiptsYet: 'لا توجد إيصالات بعد.',
    whatsapp: 'واتساب',
    receipts: 'الإيصالات',
    cancel: 'إلغاء',
    save: 'حفظ',
    create: 'إنشاء مشروع',
    settings: 'الإعدادات',
    language: 'اللغة',
    english: 'الإنجليزية',
    arabic: 'العربية',
    logs: 'السجلات',
  },
}

function useI18n() {
  const [lang, setLang] = useState('en')

  useEffect(() => {
    try {
      const saved = localStorage.getItem('mywallet.lang')
      if (saved && (saved === 'en' || saved === 'ar')) setLang(saved)
    } catch (e) {}
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('mywallet.lang', lang)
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

  const [isAddedAmountsOpen, setIsAddedAmountsOpen] = useState(false)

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

  const [view, setView] = useState('details') // 'details' | 'settings'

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

  function addReceipt(projectId, supplierId, amount) {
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
          createdAt: new Date().toISOString(),
        }
        return {
          ...s,
          totalPaid: Number(s.totalPaid || 0) + a,
          receipts: [receipt, ...(s.receipts || [])],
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

  function addProjectAmount(projectId, amount) {
    const a = Number(amount)
    if (!Number.isFinite(a) || a <= 0) {
      setError('Amount must be a positive number.')
      return false
    }

    setError('')

    const record = {
      id: newId(),
      amount: a,
      createdAt: new Date().toISOString(),
    }

    const next = projects.map((p) => {
      if (p.id !== projectId) return p
      const addedAmounts = [record, ...((p.addedAmounts || []).filter(Boolean))]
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
      return { ...p, suppliers: (p.suppliers || []).filter((s) => s.id !== supplierId) }
    })
    persist(next)
    return true
  }

  return (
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
                <button className={lang === 'en' ? '' : 'secondary'} onClick={() => setLang('en')}>
                  {t('english')}
                </button>
                <button className={lang === 'ar' ? '' : 'secondary'} onClick={() => setLang('ar')}>
                  {t('arabic')}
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

                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  <button className="secondary" onClick={() => setIsAddAmountOpen(false)}>
                    {t('cancel')}
                  </button>
                  <button
                    onClick={() => {
                      const ok = addProjectAmount(selectedProject.id, addAmountValue)
                      if (!ok) return
                      setIsAddAmountOpen(false)
                      setAddAmountValue('')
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
                  disabled={!(selectedProject.addedAmounts || []).length}
                  onClick={() => {
                    const items = (selectedProject.addedAmounts || []).map(
                      (a) => `${formatShortDate(a.createdAt)} - ${money(a.amount)}`
                    )
                    const total = (selectedProject.addedAmounts || []).reduce(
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

              {(selectedProject.addedAmounts || []).length === 0 ? (
                <div className="muted">{t('noReceiptsYet')}</div>
              ) : (
                <div className="list">
                  {(selectedProject.addedAmounts || []).map((a) => (
                    <div key={a.id} className="listItem" style={{ cursor: 'default' }}>
                      <div style={{ fontWeight: 700 }}>{money(a.amount)}</div>
                      <div className="muted">{t('addedAmounts')}: {formatShortDate(a.createdAt)}</div>
                    </div>
                  ))}
                </div>
              )}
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
              onAddReceipt={(supplierId, amount) => addReceipt(selectedProject.id, supplierId, amount)}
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
              title="Edit partner"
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
      </main>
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

function Suppliers({ project, suppliers, onAddSupplier, onAddReceipt, onEditSupplier, onDeleteSupplier, searchTerm, onSearchChange, t, lang }) {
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
          onAddReceipt={(amount) => onAddReceipt(s.id, amount)}
          onEdit={() => onEditSupplier?.(s)}
          onDelete={() => onDeleteSupplier?.(s.id)}
          t={t}
          lang={lang}
        />
      ))}
    </div>
  )
}

function SupplierCard({ supplier, onAddReceipt, onEdit, onDelete, t }) {
  const [amount, setAmount] = useState('')
  const [isReceiptsOpen, setIsReceiptsOpen] = useState(false)

  const latestReceipt = (supplier.receipts || [])[0] || null
  const currentReceiptAmount = latestReceipt ? Number(latestReceipt.amount || 0) : 0
  const totalReceiptsAmount = Number(supplier.totalPaid || 0)
  const receiptDate = formatShortDate(latestReceipt?.createdAt)
  const whatsappText = `Date: ${receiptDate}\nCurrent receipt: ${money(currentReceiptAmount)}\nTotal receipts: ${money(totalReceiptsAmount)}`
  const whatsappUrl = buildWhatsAppUrl(supplier.phone, whatsappText)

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
                setIsReceiptsOpen(true)
              }}
            >
              {t ? t('receipts') : 'Receipts'}
            </button>
          </div>
        </div>
      </div>

      <hr />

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
        <button
          onClick={() => {
            onAddReceipt(amount)
            setAmount('')
          }}
        >
          {t ? t('addReceiptBtn') : 'Add receipt'}
        </button>
      </div>

      {(supplier.receipts || []).length > 0 ? (
        <div style={{ marginTop: 10 }} className="muted">
          {t ? t('latestReceipt') : 'Latest receipt'}: {money(supplier.receipts[0].amount)}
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
              disabled={!((supplier.receipts || []).length)}
              onClick={() => {
                const items = (supplier.receipts || []).map((r) => `${formatShortDate(r.createdAt)} - ${money(r.amount)}`)
                const total = (supplier.receipts || []).reduce((s, r) => s + Number(r.amount || 0), 0)
                const text = `Partner: ${supplier.name}\nTotal receipts: ${money(total)}\n\n${items.join('\n')}`
                // Prefer sending to supplier phone if available, otherwise open generic share
                const url = sanitizeWhatsAppNumber(supplier.phone) ? buildWhatsAppUrl(supplier.phone, text) : buildWhatsAppShareUrl(text)
                window.open(url, '_blank', 'noopener,noreferrer')
              }}
            >
              {t ? t('whatsapp') : 'WhatsApp'}
            </button>
          </div>

          {(supplier.receipts || []).length === 0 ? (
            <div className="muted">{t ? t('noReceiptsYet') : 'No receipts yet.'}</div>
          ) : (
            <div className="list">
              {(supplier.receipts || []).map((r) => (
                <div key={r.id} className="listItem" style={{ cursor: 'default' }}>
                  <div style={{ fontWeight: 700 }}>{money(r.amount)}</div>
                  <div className="muted">{formatShortDate(r.createdAt)}</div>
                </div>
              ))}
            </div>
          )}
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
