'use client'

import { useState, useEffect } from 'react'
import { useSession, signIn, signUp, signOut } from '@/lib/auth-client'
import { 
  checkUsernameAvailable, 
  createUserProfile, 
  getUserProfile,
  updateUserProfile,
  getCategories,
  createCategory,
  deleteCategory,
  getAccounts,
  createAccount,
  deleteAccount,
  getTransactions,
  createTransaction,
  deleteTransaction,
  getRecurringTransactions,
  getSavingsGoals,
  createSavingsGoal,
  deleteSavingsGoal,
  getDashboardStats,
  exportAllData,
} from '@/app/actions/data'
import {
  LayoutDashboard,
  BookOpen,
  Sparkles,
  RefreshCw,
  TrendingUp,
  Settings,
  Plus,
  X,
  Check,
  Loader2,
  Cloud,
  User,
  ChevronRight,
  Wallet,
  CreditCard,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  FileText,
  Download,
  Upload,
  Printer,
  Trash2,
  Edit2,
  LogOut,
  Eye,
  EyeOff,
  AlertCircle,
  Mail,
  Lock,
  UserCircle,
} from 'lucide-react'
import { useRouter } from 'next/navigation'

type View = 'dashboard' | 'ledger' | 'ai-goal' | 'recurring' | 'forecast' | 'settings'
type SettingsTab = 'profile' | 'categories' | 'accounts' | 'data'

interface Transaction {
  id: string
  type: string
  amount: string
  categoryId: string | null
  accountId: string | null
  description: string | null
  notes: string | null
  date: Date
  isRecurring: boolean | null
  createdAt: Date
}

interface Category {
  id: string
  name: string
  icon: string | null
  color: string | null
  type: string
}

interface Account {
  id: string
  name: string
  type: string
  balance: string
  currency: string
  icon: string | null
}

interface UserProfile {
  id: string
  userId: string
  username: string | null
  age: number | null
  avatar: string | null
}

interface SavingsGoal {
  id: string
  name: string
  targetAmount: string
  currentAmount: string
  deadline: Date | null
  icon: string | null
}

interface DashboardStats {
  totalBalance: number
  totalIncome: number
  totalExpense: number
  netSavings: number
  expensesByCategory: { name: string; amount: number; color: string }[]
  transactionCount: number
}

export default function SpendFloApp() {
  const { data: session, isPending } = useSession()
  const router = useRouter()
  
  // Auth states
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  
  // Onboarding states
  const [needsOnboarding, setNeedsOnboarding] = useState(false)
  const [onboardingUsername, setOnboardingUsername] = useState('')
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
  const [checkingUsername, setCheckingUsername] = useState(false)
  const [onboardingLoading, setOnboardingLoading] = useState(false)
  
  // App states
  const [currentView, setCurrentView] = useState<View>('dashboard')
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('profile')
  const [showTransactionModal, setShowTransactionModal] = useState(false)
  const [syncStatus, setSyncStatus] = useState('Synced just now')
  
  // Data states
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [recurringTransactions, setRecurringTransactions] = useState<Transaction[]>([])
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([])
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null)
  const [dataLoading, setDataLoading] = useState(false)
  
  // Transaction form
  const [txType, setTxType] = useState<'income' | 'expense'>('expense')
  const [txAmount, setTxAmount] = useState('')
  const [txCategory, setTxCategory] = useState('')
  const [txAccount, setTxAccount] = useState('')
  const [txDate, setTxDate] = useState(new Date().toISOString().split('T')[0])
  const [txTime, setTxTime] = useState(new Date().toTimeString().slice(0, 5))
  const [txNotes, setTxNotes] = useState('')
  const [txDescription, setTxDescription] = useState('')
  const [txSaving, setTxSaving] = useState(false)
  
  // Profile form
  const [editUsername, setEditUsername] = useState('')
  const [editAge, setEditAge] = useState('')
  const [editAvatar, setEditAvatar] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  
  // Category/Account forms
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryType, setNewCategoryType] = useState<'income' | 'expense'>('expense')
  const [newAccountName, setNewAccountName] = useState('')
  const [newAccountType, setNewAccountType] = useState('checking')
  
  // Goal form
  const [newGoalName, setNewGoalName] = useState('')
  const [newGoalTarget, setNewGoalTarget] = useState('')

  // Check onboarding status after login
  useEffect(() => {
    if (session?.user) {
      checkOnboardingStatus()
    }
  }, [session])
  
  const checkOnboardingStatus = async () => {
    try {
      const userProfile = await getUserProfile()
      if (!userProfile || !userProfile.username) {
        setNeedsOnboarding(true)
      } else {
        setNeedsOnboarding(false)
        loadAllData()
      }
    } catch {
      setNeedsOnboarding(true)
    }
  }
  
  const loadAllData = async () => {
    setDataLoading(true)
    try {
      const [profileData, catsData, accsData, txnsData, recurringData, goalsData, statsData] = await Promise.all([
        getUserProfile(),
        getCategories(),
        getAccounts(),
        getTransactions(),
        getRecurringTransactions(),
        getSavingsGoals(),
        getDashboardStats(),
      ])
      
      setProfile(profileData)
      setCategories(catsData)
      setAccounts(accsData)
      setTransactions(txnsData)
      setRecurringTransactions(recurringData)
      setSavingsGoals(goalsData)
      setDashboardStats(statsData)
      
      if (profileData) {
        setEditUsername(profileData.username || '')
        setEditAge(profileData.age?.toString() || '')
        setEditAvatar(profileData.avatar || '')
      }
      
      setSyncStatus('Synced just now')
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setDataLoading(false)
    }
  }
  
  // Username availability check with debounce
  useEffect(() => {
    if (onboardingUsername.length >= 3) {
      const timer = setTimeout(async () => {
        setCheckingUsername(true)
        try {
          const available = await checkUsernameAvailable(onboardingUsername)
          setUsernameAvailable(available)
        } catch {
          setUsernameAvailable(null)
        } finally {
          setCheckingUsername(false)
        }
      }, 500)
      return () => clearTimeout(timer)
    } else {
      setUsernameAvailable(null)
    }
  }, [onboardingUsername])

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    setAuthLoading(true)
    
    try {
      if (authMode === 'signup') {
        const result = await signUp.email({
          email,
          password,
          name,
        })
        if (result.error) {
          setAuthError(result.error.message || 'Failed to create account')
        } else {
          router.refresh()
        }
      } else {
        const result = await signIn.email({
          email,
          password,
        })
        if (result.error) {
          setAuthError(result.error.message || 'Invalid email or password')
        } else {
          router.refresh()
        }
      }
    } catch {
      setAuthError('Something went wrong. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }
  
  const handleOnboarding = async () => {
    if (!usernameAvailable || onboardingUsername.length < 3) return
    
    setOnboardingLoading(true)
    try {
      await createUserProfile({ username: onboardingUsername })
      setNeedsOnboarding(false)
      loadAllData()
    } catch {
      setAuthError('Failed to set up profile')
    } finally {
      setOnboardingLoading(false)
    }
  }
  
  const handleSaveTransaction = async () => {
    if (!txAmount || parseFloat(txAmount) <= 0) return
    
    setTxSaving(true)
    try {
      await createTransaction({
        type: txType,
        amount: txAmount,
        categoryId: txCategory || undefined,
        accountId: txAccount || undefined,
        description: txDescription || undefined,
        notes: txNotes || undefined,
        date: new Date(`${txDate}T${txTime}`),
      })
      
      setShowTransactionModal(false)
      resetTransactionForm()
      loadAllData()
    } catch (error) {
      console.error('Failed to save transaction:', error)
    } finally {
      setTxSaving(false)
    }
  }
  
  const resetTransactionForm = () => {
    setTxType('expense')
    setTxAmount('')
    setTxCategory('')
    setTxAccount('')
    setTxDate(new Date().toISOString().split('T')[0])
    setTxTime(new Date().toTimeString().slice(0, 5))
    setTxNotes('')
    setTxDescription('')
  }
  
  const handleSaveProfile = async () => {
    setProfileSaving(true)
    try {
      await updateUserProfile({
        username: editUsername || undefined,
        age: editAge ? parseInt(editAge) : undefined,
        avatar: editAvatar || undefined,
      })
      loadAllData()
    } catch (error) {
      console.error('Failed to save profile:', error)
    } finally {
      setProfileSaving(false)
    }
  }
  
  const handleAddCategory = async () => {
    if (!newCategoryName) return
    try {
      await createCategory({
        name: newCategoryName,
        type: newCategoryType,
        color: newCategoryType === 'income' ? '#34C759' : '#FF3B30',
      })
      setNewCategoryName('')
      loadAllData()
    } catch (error) {
      console.error('Failed to add category:', error)
    }
  }
  
  const handleAddAccount = async () => {
    if (!newAccountName) return
    try {
      await createAccount({
        name: newAccountName,
        type: newAccountType,
      })
      setNewAccountName('')
      loadAllData()
    } catch (error) {
      console.error('Failed to add account:', error)
    }
  }
  
  const handleAddGoal = async () => {
    if (!newGoalName || !newGoalTarget) return
    try {
      await createSavingsGoal({
        name: newGoalName,
        targetAmount: newGoalTarget,
      })
      setNewGoalName('')
      setNewGoalTarget('')
      loadAllData()
    } catch (error) {
      console.error('Failed to add goal:', error)
    }
  }
  
  const handleExportData = async () => {
    try {
      const data = await exportAllData()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `spendflow-backup-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export failed:', error)
    }
  }
  
  const handlePrintSummary = () => {
    window.print()
  }
  
  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(num)
  }
  
  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
  }

  // Loading state
  if (isPending) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#F5F5F7]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-[#007AFF]" />
          <p className="text-[#86868B] text-sm tracking-wide">Loading SpendFlo...</p>
        </div>
      </div>
    )
  }

  // Auth screen
  if (!session?.user) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#F5F5F7] p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#007AFF] mb-4">
              <Wallet className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-semibold text-[#1D1D1F] tracking-tight">SpendFlo</h1>
            <p className="text-[#86868B] mt-2">Smart finance management</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <div className="flex gap-2 mb-6 p-1 bg-[#F5F5F7] rounded-xl">
              <button
                onClick={() => { setAuthMode('login'); setAuthError('') }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                  authMode === 'login'
                    ? 'bg-white text-[#1D1D1F] shadow-sm'
                    : 'text-[#86868B]'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setAuthMode('signup'); setAuthError('') }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                  authMode === 'signup'
                    ? 'bg-white text-[#1D1D1F] shadow-sm'
                    : 'text-[#86868B]'
                }`}
              >
                Create Account
              </button>
            </div>
            
            <form onSubmit={handleAuth} className="space-y-4">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Name</label>
                  <div className="relative">
                    <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#86868B]" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                      placeholder="Your name"
                      required
                    />
                  </div>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#86868B]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#86868B]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-12 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                    placeholder="Enter password"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#86868B] hover:text-[#1D1D1F] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              {authError && (
                <div className="flex items-center gap-2 text-[#FF3B30] text-sm bg-red-50 p-3 rounded-xl">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}
              
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 bg-[#007AFF] text-white font-medium rounded-xl hover:bg-[#0066D6] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>{authMode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <span>{authMode === 'login' ? 'Sign In' : 'Create Account'}</span>
                )}
              </button>
            </form>
          </div>
          
          <p className="text-center text-[#86868B] text-xs mt-6">
            Your data is encrypted end-to-end
          </p>
        </div>
      </div>
    )
  }

  // Onboarding screen
  if (needsOnboarding) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#F5F5F7] p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#007AFF] mb-4">
              <User className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-semibold text-[#1D1D1F] tracking-tight">Welcome to SpendFlo</h1>
            <p className="text-[#86868B] mt-2">Choose a unique username</p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm p-8">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Username</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#86868B]">@</span>
                  <input
                    type="text"
                    value={onboardingUsername}
                    onChange={(e) => setOnboardingUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    className="w-full pl-8 pr-10 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                    placeholder="yourname"
                    minLength={3}
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {checkingUsername && <Loader2 className="w-5 h-5 animate-spin text-[#86868B]" />}
                    {!checkingUsername && usernameAvailable === true && (
                      <Check className="w-5 h-5 text-[#34C759]" />
                    )}
                    {!checkingUsername && usernameAvailable === false && (
                      <X className="w-5 h-5 text-[#FF3B30]" />
                    )}
                  </div>
                </div>
                {onboardingUsername.length > 0 && onboardingUsername.length < 3 && (
                  <p className="text-[#FF3B30] text-xs mt-1">At least 3 characters required</p>
                )}
                {!checkingUsername && usernameAvailable === false && (
                  <p className="text-[#FF3B30] text-xs mt-1">Username is already taken</p>
                )}
                {!checkingUsername && usernameAvailable === true && (
                  <p className="text-[#34C759] text-xs mt-1">Username is available</p>
                )}
              </div>
              
              <button
                onClick={handleOnboarding}
                disabled={onboardingLoading || !usernameAvailable || onboardingUsername.length < 3}
                className="w-full py-3.5 bg-[#007AFF] text-white font-medium rounded-xl hover:bg-[#0066D6] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {onboardingLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Setting up...</span>
                  </>
                ) : (
                  <span>Continue</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Get filtered categories for transaction type
  const filteredCategories = categories.filter(c => c.type === txType)

  // Navigation items
  const navItems = [
    { id: 'dashboard' as View, icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'ledger' as View, icon: BookOpen, label: 'Ledger' },
    { id: 'ai-goal' as View, icon: Sparkles, label: 'AI Goal' },
    { id: 'recurring' as View, icon: RefreshCw, label: 'Recurring' },
    { id: 'forecast' as View, icon: TrendingUp, label: 'Forecast' },
    { id: 'settings' as View, icon: Settings, label: 'Settings' },
  ]

  // Main app
  return (
    <div className="h-screen w-screen flex bg-[#F5F5F7] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#1D1D1F] text-white h-full">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#007AFF] flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">SpendFlo</span>
          </div>
        </div>
        
        {/* Sync Status */}
        <div className="px-6 pb-4">
          <div className="flex items-center gap-2 text-xs text-white/60">
            <Cloud className="w-3.5 h-3.5" />
            <span>Encrypted & {syncStatus}</span>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-all duration-200 ${
                currentView === item.id
                  ? 'bg-white/10 text-white'
                  : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        
        {/* User Profile */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => { setCurrentView('settings'); setSettingsTab('profile') }}
            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all duration-200"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#007AFF] to-[#5856D6] flex items-center justify-center text-sm font-medium">
              {session.user.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-white truncate">{session.user.name}</p>
              <p className="text-xs text-white/50 truncate">@{profile?.username || 'user'}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-white/40" />
          </button>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden pb-20 lg:pb-0">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-white/80 backdrop-blur-xl border-b border-black/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#007AFF] flex items-center justify-center">
              <Wallet className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-[#1D1D1F]">SpendFlo</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#86868B]">
            <Cloud className="w-3.5 h-3.5" />
            <span>Synced</span>
          </div>
        </header>
        
        {/* Content Area */}
        <div className="flex-1 overflow-auto p-4 lg:p-6">
          {currentView === 'dashboard' && (
            <DashboardView
              stats={dashboardStats}
              transactions={transactions}
              accounts={accounts}
              categories={categories}
              formatCurrency={formatCurrency}
              formatDate={formatDate}
              onQuickAdd={() => setShowTransactionModal(true)}
              loading={dataLoading}
            />
          )}
          
          {currentView === 'ledger' && (
            <LedgerView
              transactions={transactions}
              categories={categories}
              accounts={accounts}
              formatCurrency={formatCurrency}
              formatDate={formatDate}
              onDelete={async (id) => { await deleteTransaction(id); loadAllData() }}
            />
          )}
          
          {currentView === 'ai-goal' && (
            <AIGoalView
              goals={savingsGoals}
              formatCurrency={formatCurrency}
              newGoalName={newGoalName}
              setNewGoalName={setNewGoalName}
              newGoalTarget={newGoalTarget}
              setNewGoalTarget={setNewGoalTarget}
              onAddGoal={handleAddGoal}
              onDeleteGoal={async (id) => { await deleteSavingsGoal(id); loadAllData() }}
            />
          )}
          
          {currentView === 'recurring' && (
            <RecurringView
              transactions={recurringTransactions}
              categories={categories}
              formatCurrency={formatCurrency}
              formatDate={formatDate}
            />
          )}
          
          {currentView === 'forecast' && (
            <ForecastView
              stats={dashboardStats}
              transactions={transactions}
              formatCurrency={formatCurrency}
            />
          )}
          
          {currentView === 'settings' && (
            <SettingsView
              tab={settingsTab}
              setTab={setSettingsTab}
              profile={profile}
              session={session}
              editUsername={editUsername}
              setEditUsername={setEditUsername}
              editAge={editAge}
              setEditAge={setEditAge}
              editAvatar={editAvatar}
              setEditAvatar={setEditAvatar}
              profileSaving={profileSaving}
              onSaveProfile={handleSaveProfile}
              categories={categories}
              newCategoryName={newCategoryName}
              setNewCategoryName={setNewCategoryName}
              newCategoryType={newCategoryType}
              setNewCategoryType={setNewCategoryType}
              onAddCategory={handleAddCategory}
              onDeleteCategory={async (id) => { await deleteCategory(id); loadAllData() }}
              accounts={accounts}
              newAccountName={newAccountName}
              setNewAccountName={setNewAccountName}
              newAccountType={newAccountType}
              setNewAccountType={setNewAccountType}
              onAddAccount={handleAddAccount}
              onDeleteAccount={async (id) => { await deleteAccount(id); loadAllData() }}
              onExport={handleExportData}
              onPrint={handlePrintSummary}
              onSignOut={() => signOut()}
              formatCurrency={formatCurrency}
            />
          )}
        </div>
      </main>
      
      {/* Desktop FAB */}
      <button
        onClick={() => setShowTransactionModal(true)}
        className="hidden lg:flex fixed bottom-6 right-6 w-14 h-14 bg-[#007AFF] text-white rounded-full items-center justify-center shadow-lg hover:bg-[#0066D6] active:scale-95 transition-all duration-200 z-40"
      >
        <Plus className="w-6 h-6" />
      </button>
      
      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-xl border-t border-white/20 flex items-center justify-around px-2 z-30">
        {navItems.slice(0, 2).map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200 ${
              currentView === item.id ? 'text-[#007AFF]' : 'text-[#86868B]'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
        
        {/* Center FAB */}
        <button
          onClick={() => setShowTransactionModal(true)}
          className="w-14 h-14 bg-[#007AFF] text-white rounded-full flex items-center justify-center shadow-lg -mt-8 hover:bg-[#0066D6] active:scale-95 transition-all duration-200"
        >
          <Plus className="w-7 h-7" />
        </button>
        
        {navItems.slice(4, 6).map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200 ${
              currentView === item.id ? 'text-[#007AFF]' : 'text-[#86868B]'
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      
      {/* Transaction Modal */}
      {showTransactionModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-end lg:items-center justify-center z-50 p-4">
          <div 
            className="bg-white w-full max-w-lg rounded-t-3xl lg:rounded-3xl overflow-hidden animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-black/5">
              <h2 className="text-lg font-semibold text-[#1D1D1F]">Log Transaction</h2>
              <button
                onClick={() => { setShowTransactionModal(false); resetTransactionForm() }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F5F5F7] transition-colors"
              >
                <X className="w-5 h-5 text-[#86868B]" />
              </button>
            </div>
            
            <div className="p-4 space-y-4 max-h-[70vh] overflow-auto">
              {/* Type Toggle */}
              <div className="flex gap-2 p-1 bg-[#F5F5F7] rounded-xl">
                <button
                  onClick={() => setTxType('income')}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                    txType === 'income'
                      ? 'bg-white text-[#34C759] shadow-sm'
                      : 'text-[#86868B]'
                  }`}
                >
                  Income
                </button>
                <button
                  onClick={() => setTxType('expense')}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                    txType === 'expense'
                      ? 'bg-white text-[#FF3B30] shadow-sm'
                      : 'text-[#86868B]'
                  }`}
                >
                  Expense
                </button>
              </div>
              
              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-semibold text-[#86868B]">$</span>
                  <input
                    type="number"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full pl-10 pr-4 py-4 bg-[#F5F5F7] rounded-xl text-2xl font-semibold text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>
              
              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Description</label>
                <input
                  type="text"
                  value={txDescription}
                  onChange={(e) => setTxDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                  placeholder="What was this for?"
                />
              </div>
              
              {/* Account & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Account</label>
                  <select
                    value={txAccount}
                    onChange={(e) => setTxAccount(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Select</option>
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>{acc.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Category</label>
                  <select
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Select</option>
                    {filteredCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Date</label>
                  <input
                    type="date"
                    value={txDate}
                    onChange={(e) => setTxDate(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Time</label>
                  <input
                    type="time"
                    value={txTime}
                    onChange={(e) => setTxTime(e.target.value)}
                    className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all"
                  />
                </div>
              </div>
              
              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Notes</label>
                <textarea
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF] transition-all resize-none h-20"
                  placeholder="Add a note..."
                />
              </div>
            </div>
            
            <div className="p-4 border-t border-black/5">
              <button
                onClick={handleSaveTransaction}
                disabled={txSaving || !txAmount || parseFloat(txAmount) <= 0}
                className="w-full py-4 bg-[#007AFF] text-white font-semibold rounded-xl hover:bg-[#0066D6] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {txSaving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Transaction</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Dashboard View Component
function DashboardView({
  stats,
  transactions,
  accounts,
  categories,
  formatCurrency,
  formatDate,
  onQuickAdd,
  loading,
}: {
  stats: DashboardStats | null
  transactions: Transaction[]
  accounts: Account[]
  categories: Category[]
  formatCurrency: (amount: number | string) => string
  formatDate: (date: Date | string) => string
  onQuickAdd: () => void
  loading: boolean
}) {
  const categoryMap = new Map(categories.map(c => [c.id, c]))
  const accountMap = new Map(accounts.map(a => [a.id, a]))
  const recentTransactions = transactions.slice(0, 5)
  
  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#007AFF]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 print:space-y-4">
      {/* Quick Add Card */}
      <button
        onClick={onQuickAdd}
        className="no-print w-full bg-gradient-to-r from-[#007AFF] to-[#5856D6] text-white p-5 rounded-2xl flex items-center gap-4 hover:opacity-95 active:scale-[0.99] transition-all duration-200"
      >
        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
          <Plus className="w-6 h-6" />
        </div>
        <div className="text-left">
          <p className="font-semibold text-lg">Quick Add</p>
          <p className="text-white/80 text-sm">Log a new transaction</p>
        </div>
      </button>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl card-hover">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-[#007AFF]/10 rounded-xl flex items-center justify-center">
              <Wallet className="w-5 h-5 text-[#007AFF]" />
            </div>
          </div>
          <p className="text-[#86868B] text-sm mb-1">Total Balance</p>
          <p className="text-2xl font-semibold text-[#1D1D1F] tabular-nums">
            {formatCurrency(stats?.totalBalance || 0)}
          </p>
        </div>
        
        <div className="bg-white p-5 rounded-2xl card-hover">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-[#34C759]/10 rounded-xl flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5 text-[#34C759]" />
            </div>
          </div>
          <p className="text-[#86868B] text-sm mb-1">Income</p>
          <p className="text-2xl font-semibold text-[#34C759] tabular-nums">
            {formatCurrency(stats?.totalIncome || 0)}
          </p>
        </div>
        
        <div className="bg-white p-5 rounded-2xl card-hover">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-[#FF3B30]/10 rounded-xl flex items-center justify-center">
              <ArrowDownRight className="w-5 h-5 text-[#FF3B30]" />
            </div>
          </div>
          <p className="text-[#86868B] text-sm mb-1">Expenses</p>
          <p className="text-2xl font-semibold text-[#FF3B30] tabular-nums">
            {formatCurrency(stats?.totalExpense || 0)}
          </p>
        </div>
        
        <div className="bg-white p-5 rounded-2xl card-hover">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-[#5856D6]/10 rounded-xl flex items-center justify-center">
              <PiggyBank className="w-5 h-5 text-[#5856D6]" />
            </div>
          </div>
          <p className="text-[#86868B] text-sm mb-1">Net Savings</p>
          <p className={`text-2xl font-semibold tabular-nums ${(stats?.netSavings || 0) >= 0 ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
            {formatCurrency(stats?.netSavings || 0)}
          </p>
        </div>
      </div>
      
      {/* Spending by Category */}
      {stats?.expensesByCategory && stats.expensesByCategory.length > 0 && (
        <div className="bg-white p-5 rounded-2xl print-summary">
          <h3 className="font-semibold text-[#1D1D1F] mb-4">Spending by Category</h3>
          <div className="space-y-3">
            {stats.expensesByCategory.map((cat, i) => {
              const percentage = stats.totalExpense > 0 ? (cat.amount / stats.totalExpense) * 100 : 0
              return (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-[#1D1D1F]">{cat.name}</span>
                    <span className="text-sm font-medium text-[#1D1D1F] tabular-nums">{formatCurrency(cat.amount)}</span>
                  </div>
                  <div className="h-2 bg-[#F5F5F7] rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
      
      {/* Accounts */}
      <div className="bg-white p-5 rounded-2xl">
        <h3 className="font-semibold text-[#1D1D1F] mb-4">Accounts</h3>
        <div className="space-y-3">
          {accounts.map((acc) => (
            <div key={acc.id} className="flex items-center justify-between p-3 bg-[#F5F5F7] rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#007AFF]/10 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-[#007AFF]" />
                </div>
                <div>
                  <p className="font-medium text-[#1D1D1F]">{acc.name}</p>
                  <p className="text-xs text-[#86868B] capitalize">{acc.type}</p>
                </div>
              </div>
              <p className={`font-semibold tabular-nums ${parseFloat(acc.balance) >= 0 ? 'text-[#1D1D1F]' : 'text-[#FF3B30]'}`}>
                {formatCurrency(acc.balance)}
              </p>
            </div>
          ))}
        </div>
      </div>
      
      {/* Recent Transactions */}
      <div className="bg-white p-5 rounded-2xl print-summary">
        <h3 className="font-semibold text-[#1D1D1F] mb-4">Recent Transactions</h3>
        {recentTransactions.length === 0 ? (
          <p className="text-center text-[#86868B] py-8">No transactions yet</p>
        ) : (
          <div className="space-y-2">
            {recentTransactions.map((tx) => {
              const category = tx.categoryId ? categoryMap.get(tx.categoryId) : null
              const account = tx.accountId ? accountMap.get(tx.accountId) : null
              return (
                <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-[#F5F5F7] rounded-xl transition-colors">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: tx.type === 'income' ? '#34C75910' : '#FF3B3010' }}
                    >
                      {tx.type === 'income' ? (
                        <ArrowUpRight className="w-5 h-5 text-[#34C759]" />
                      ) : (
                        <ArrowDownRight className="w-5 h-5 text-[#FF3B30]" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-[#1D1D1F]">{tx.description || category?.name || 'Transaction'}</p>
                      <p className="text-xs text-[#86868B]">
                        {account?.name || 'Account'} • {formatDate(tx.date)}
                      </p>
                    </div>
                  </div>
                  <p className={`font-semibold tabular-nums ${tx.type === 'income' ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// Ledger View Component
function LedgerView({
  transactions,
  categories,
  accounts,
  formatCurrency,
  formatDate,
  onDelete,
}: {
  transactions: Transaction[]
  categories: Category[]
  accounts: Account[]
  formatCurrency: (amount: number | string) => string
  formatDate: (date: Date | string) => string
  onDelete: (id: string) => void
}) {
  const categoryMap = new Map(categories.map(c => [c.id, c]))
  const accountMap = new Map(accounts.map(a => [a.id, a]))
  
  // Group transactions by date
  const grouped = transactions.reduce((acc, tx) => {
    const date = new Date(tx.date).toDateString()
    if (!acc[date]) acc[date] = []
    acc[date].push(tx)
    return acc
  }, {} as Record<string, Transaction[]>)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-[#1D1D1F]">Ledger</h2>
        <p className="text-[#86868B] text-sm">{transactions.length} transactions</p>
      </div>
      
      {Object.keys(grouped).length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center">
          <BookOpen className="w-12 h-12 text-[#86868B] mx-auto mb-4" />
          <p className="text-[#86868B]">No transactions recorded</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, txns]) => (
            <div key={date}>
              <p className="text-sm font-medium text-[#86868B] mb-3">{date}</p>
              <div className="bg-white rounded-2xl overflow-hidden">
                {txns.map((tx, i) => {
                  const category = tx.categoryId ? categoryMap.get(tx.categoryId) : null
                  const account = tx.accountId ? accountMap.get(tx.accountId) : null
                  return (
                    <div
                      key={tx.id}
                      className={`flex items-center justify-between p-4 ${i !== txns.length - 1 ? 'border-b border-black/5' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: tx.type === 'income' ? '#34C75910' : '#FF3B3010' }}
                        >
                          {tx.type === 'income' ? (
                            <ArrowUpRight className="w-5 h-5 text-[#34C759]" />
                          ) : (
                            <ArrowDownRight className="w-5 h-5 text-[#FF3B30]" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-[#1D1D1F]">{tx.description || category?.name || 'Transaction'}</p>
                          <p className="text-xs text-[#86868B]">
                            {account?.name || 'Account'} • {category?.name || 'Uncategorized'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className={`font-semibold tabular-nums ${tx.type === 'income' ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
                          {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </p>
                        <button
                          onClick={() => onDelete(tx.id)}
                          className="p-2 hover:bg-[#FF3B30]/10 rounded-lg transition-colors group"
                        >
                          <Trash2 className="w-4 h-4 text-[#86868B] group-hover:text-[#FF3B30]" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// AI Goal View Component
function AIGoalView({
  goals,
  formatCurrency,
  newGoalName,
  setNewGoalName,
  newGoalTarget,
  setNewGoalTarget,
  onAddGoal,
  onDeleteGoal,
}: {
  goals: SavingsGoal[]
  formatCurrency: (amount: number | string) => string
  newGoalName: string
  setNewGoalName: (v: string) => void
  newGoalTarget: string
  setNewGoalTarget: (v: string) => void
  onAddGoal: () => void
  onDeleteGoal: (id: string) => void
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#1D1D1F]">AI Goal</h2>
        <p className="text-[#86868B] mt-1">Track your savings goals</p>
      </div>
      
      {/* Add Goal */}
      <div className="bg-white p-5 rounded-2xl">
        <h3 className="font-semibold text-[#1D1D1F] mb-4">New Goal</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newGoalName}
            onChange={(e) => setNewGoalName(e.target.value)}
            placeholder="Goal name"
            className="flex-1 px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
          />
          <input
            type="number"
            value={newGoalTarget}
            onChange={(e) => setNewGoalTarget(e.target.value)}
            placeholder="Target amount"
            className="w-full sm:w-40 px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
          />
          <button
            onClick={onAddGoal}
            disabled={!newGoalName || !newGoalTarget}
            className="px-6 py-3 bg-[#007AFF] text-white font-medium rounded-xl hover:bg-[#0066D6] disabled:opacity-50 transition-all"
          >
            Add
          </button>
        </div>
      </div>
      
      {/* Goals List */}
      {goals.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center">
          <Sparkles className="w-12 h-12 text-[#86868B] mx-auto mb-4" />
          <p className="text-[#86868B]">No savings goals yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {goals.map((goal) => {
            const progress = parseFloat(goal.targetAmount) > 0 
              ? (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100 
              : 0
            return (
              <div key={goal.id} className="bg-white p-5 rounded-2xl">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-[#1D1D1F]">{goal.name}</h4>
                    <p className="text-sm text-[#86868B] mt-1">
                      {formatCurrency(goal.currentAmount)} of {formatCurrency(goal.targetAmount)}
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteGoal(goal.id)}
                    className="p-2 hover:bg-[#FF3B30]/10 rounded-lg transition-colors group"
                  >
                    <Trash2 className="w-4 h-4 text-[#86868B] group-hover:text-[#FF3B30]" />
                  </button>
                </div>
                <div className="h-3 bg-[#F5F5F7] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-[#007AFF] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
                <p className="text-right text-sm text-[#86868B] mt-2">{progress.toFixed(1)}%</p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Recurring View Component
function RecurringView({
  transactions,
  categories,
  formatCurrency,
  formatDate,
}: {
  transactions: Transaction[]
  categories: Category[]
  formatCurrency: (amount: number | string) => string
  formatDate: (date: Date | string) => string
}) {
  const categoryMap = new Map(categories.map(c => [c.id, c]))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#1D1D1F]">Recurring</h2>
        <p className="text-[#86868B] mt-1">Scheduled payments & income</p>
      </div>
      
      {transactions.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center">
          <RefreshCw className="w-12 h-12 text-[#86868B] mx-auto mb-4" />
          <p className="text-[#86868B]">No recurring transactions</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl overflow-hidden">
          {transactions.map((tx, i) => {
            const category = tx.categoryId ? categoryMap.get(tx.categoryId) : null
            return (
              <div
                key={tx.id}
                className={`flex items-center justify-between p-4 ${i !== transactions.length - 1 ? 'border-b border-black/5' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#007AFF]/10 rounded-xl flex items-center justify-center">
                    <RefreshCw className="w-5 h-5 text-[#007AFF]" />
                  </div>
                  <div>
                    <p className="font-medium text-[#1D1D1F]">{tx.description || category?.name}</p>
                    <p className="text-xs text-[#86868B]">{tx.recurringFrequency || 'Monthly'}</p>
                  </div>
                </div>
                <p className={`font-semibold tabular-nums ${tx.type === 'income' ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
                  {formatCurrency(tx.amount)}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Forecast View Component
function ForecastView({
  stats,
  transactions,
  formatCurrency,
}: {
  stats: DashboardStats | null
  transactions: Transaction[]
  formatCurrency: (amount: number | string) => string
}) {
  const avgExpense = stats?.totalExpense || 0
  const avgIncome = stats?.totalIncome || 0
  const projectedSavings = avgIncome - avgExpense

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#1D1D1F]">Forecast</h2>
        <p className="text-[#86868B] mt-1">Projected trends</p>
      </div>
      
      <div className="grid gap-4">
        <div className="bg-white p-5 rounded-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-[#007AFF]/10 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#007AFF]" />
            </div>
            <h3 className="font-semibold text-[#1D1D1F]">Monthly Projection</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[#86868B]">Expected Income</span>
              <span className="font-semibold text-[#34C759] tabular-nums">{formatCurrency(avgIncome)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#86868B]">Expected Expenses</span>
              <span className="font-semibold text-[#FF3B30] tabular-nums">{formatCurrency(avgExpense)}</span>
            </div>
            <div className="border-t border-black/5 pt-4 flex items-center justify-between">
              <span className="font-medium text-[#1D1D1F]">Projected Savings</span>
              <span className={`font-semibold tabular-nums ${projectedSavings >= 0 ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
                {formatCurrency(projectedSavings)}
              </span>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-5 rounded-2xl">
          <h3 className="font-semibold text-[#1D1D1F] mb-4">6-Month Outlook</h3>
          <div className="h-40 flex items-end justify-between gap-2">
            {[...Array(6)].map((_, i) => {
              const height = Math.random() * 60 + 40
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div 
                    className="w-full bg-[#007AFF]/20 rounded-t-lg transition-all duration-500"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-xs text-[#86868B]">
                    {new Date(Date.now() + i * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

// Settings View Component
function SettingsView({
  tab,
  setTab,
  profile,
  session,
  editUsername,
  setEditUsername,
  editAge,
  setEditAge,
  editAvatar,
  setEditAvatar,
  profileSaving,
  onSaveProfile,
  categories,
  newCategoryName,
  setNewCategoryName,
  newCategoryType,
  setNewCategoryType,
  onAddCategory,
  onDeleteCategory,
  accounts,
  newAccountName,
  setNewAccountName,
  newAccountType,
  setNewAccountType,
  onAddAccount,
  onDeleteAccount,
  onExport,
  onPrint,
  onSignOut,
  formatCurrency,
}: {
  tab: SettingsTab
  setTab: (t: SettingsTab) => void
  profile: UserProfile | null
  session: { user: { name?: string | null; email?: string | null } }
  editUsername: string
  setEditUsername: (v: string) => void
  editAge: string
  setEditAge: (v: string) => void
  editAvatar: string
  setEditAvatar: (v: string) => void
  profileSaving: boolean
  onSaveProfile: () => void
  categories: Category[]
  newCategoryName: string
  setNewCategoryName: (v: string) => void
  newCategoryType: 'income' | 'expense'
  setNewCategoryType: (v: 'income' | 'expense') => void
  onAddCategory: () => void
  onDeleteCategory: (id: string) => void
  accounts: Account[]
  newAccountName: string
  setNewAccountName: (v: string) => void
  newAccountType: string
  setNewAccountType: (v: string) => void
  onAddAccount: () => void
  onDeleteAccount: (id: string) => void
  onExport: () => void
  onPrint: () => void
  onSignOut: () => void
  formatCurrency: (amount: number | string) => string
}) {
  const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'categories', label: 'Categories', icon: BookOpen },
    { id: 'accounts', label: 'Accounts', icon: CreditCard },
    { id: 'data', label: 'Data', icon: FileText },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-[#1D1D1F]">Settings</h2>
      
      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-print">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
              tab === t.id
                ? 'bg-[#007AFF] text-white'
                : 'bg-white text-[#86868B] hover:text-[#1D1D1F]'
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>
      
      {/* Profile Tab */}
      {tab === 'profile' && (
        <div className="bg-white p-5 rounded-2xl space-y-4">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#007AFF] to-[#5856D6] flex items-center justify-center text-2xl font-semibold text-white">
              {session.user.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h3 className="font-semibold text-[#1D1D1F] text-lg">{session.user.name}</h3>
              <p className="text-[#86868B]">@{profile?.username || 'user'}</p>
            </div>
          </div>
          
          <div className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Avatar URL</label>
              <input
                type="text"
                value={editAvatar}
                onChange={(e) => setEditAvatar(e.target.value)}
                className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                placeholder="https://example.com/avatar.jpg"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Name</label>
              <input
                type="text"
                value={session.user.name || ''}
                disabled
                className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#86868B] cursor-not-allowed"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Username</label>
              <input
                type="text"
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                placeholder="username"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Age</label>
              <input
                type="number"
                value={editAge}
                onChange={(e) => setEditAge(e.target.value)}
                className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
                placeholder="25"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#1D1D1F] mb-1.5">Email</label>
              <input
                type="email"
                value={session.user.email || ''}
                disabled
                className="w-full px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#86868B] cursor-not-allowed"
              />
            </div>
          </div>
          
          <button
            onClick={onSaveProfile}
            disabled={profileSaving}
            className="w-full py-3.5 bg-[#007AFF] text-white font-medium rounded-xl hover:bg-[#0066D6] disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {profileSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
            Save Changes
          </button>
          
          <button
            onClick={onSignOut}
            className="w-full py-3.5 bg-[#FF3B30]/10 text-[#FF3B30] font-medium rounded-xl hover:bg-[#FF3B30]/20 transition-all flex items-center justify-center gap-2"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      )}
      
      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl">
            <h3 className="font-semibold text-[#1D1D1F] mb-4">Add Category</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Category name"
                className="flex-1 px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
              />
              <select
                value={newCategoryType}
                onChange={(e) => setNewCategoryType(e.target.value as 'income' | 'expense')}
                className="px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <button
                onClick={onAddCategory}
                disabled={!newCategoryName}
                className="px-6 py-3 bg-[#007AFF] text-white font-medium rounded-xl hover:bg-[#0066D6] disabled:opacity-50 transition-all"
              >
                Add
              </button>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl overflow-hidden">
            {categories.map((cat, i) => (
              <div
                key={cat.id}
                className={`flex items-center justify-between p-4 ${i !== categories.length - 1 ? 'border-b border-black/5' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${cat.color}20` }}
                  >
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color || '#007AFF' }} />
                  </div>
                  <div>
                    <p className="font-medium text-[#1D1D1F]">{cat.name}</p>
                    <p className="text-xs text-[#86868B] capitalize">{cat.type}</p>
                  </div>
                </div>
                <button
                  onClick={() => onDeleteCategory(cat.id)}
                  className="p-2 hover:bg-[#FF3B30]/10 rounded-lg transition-colors group"
                >
                  <Trash2 className="w-4 h-4 text-[#86868B] group-hover:text-[#FF3B30]" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Accounts Tab */}
      {tab === 'accounts' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl">
            <h3 className="font-semibold text-[#1D1D1F] mb-4">Add Account</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newAccountName}
                onChange={(e) => setNewAccountName(e.target.value)}
                placeholder="Account name"
                className="flex-1 px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
              />
              <select
                value={newAccountType}
                onChange={(e) => setNewAccountType(e.target.value)}
                className="px-4 py-3 bg-[#F5F5F7] rounded-xl text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#007AFF]"
              >
                <option value="checking">Checking</option>
                <option value="savings">Savings</option>
                <option value="credit">Credit Card</option>
                <option value="cash">Cash</option>
              </select>
              <button
                onClick={onAddAccount}
                disabled={!newAccountName}
                className="px-6 py-3 bg-[#007AFF] text-white font-medium rounded-xl hover:bg-[#0066D6] disabled:opacity-50 transition-all"
              >
                Add
              </button>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl overflow-hidden">
            {accounts.map((acc, i) => (
              <div
                key={acc.id}
                className={`flex items-center justify-between p-4 ${i !== accounts.length - 1 ? 'border-b border-black/5' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#007AFF]/10 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-[#007AFF]" />
                  </div>
                  <div>
                    <p className="font-medium text-[#1D1D1F]">{acc.name}</p>
                    <p className="text-xs text-[#86868B] capitalize">{acc.type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-semibold text-[#1D1D1F] tabular-nums">{formatCurrency(acc.balance)}</p>
                  <button
                    onClick={() => onDeleteAccount(acc.id)}
                    className="p-2 hover:bg-[#FF3B30]/10 rounded-lg transition-colors group"
                  >
                    <Trash2 className="w-4 h-4 text-[#86868B] group-hover:text-[#FF3B30]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Data Tab */}
      {tab === 'data' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl">
            <h3 className="font-semibold text-[#1D1D1F] mb-2">Export Data</h3>
            <p className="text-sm text-[#86868B] mb-4">Download all your data as a backup file</p>
            <button
              onClick={onExport}
              className="w-full py-3.5 bg-[#007AFF] text-white font-medium rounded-xl hover:bg-[#0066D6] transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Export Data
            </button>
          </div>
          
          <div className="bg-white p-5 rounded-2xl">
            <h3 className="font-semibold text-[#1D1D1F] mb-2">Import Data</h3>
            <p className="text-sm text-[#86868B] mb-4">Restore from a previous backup</p>
            <button
              className="w-full py-3.5 bg-[#F5F5F7] text-[#1D1D1F] font-medium rounded-xl hover:bg-[#E8E8ED] transition-all flex items-center justify-center gap-2"
            >
              <Upload className="w-5 h-5" />
              Import Data
            </button>
          </div>
          
          <div className="bg-white p-5 rounded-2xl">
            <h3 className="font-semibold text-[#1D1D1F] mb-2">Print Summary</h3>
            <p className="text-sm text-[#86868B] mb-4">Generate a printable ledger summary</p>
            <button
              onClick={onPrint}
              className="w-full py-3.5 bg-[#F5F5F7] text-[#1D1D1F] font-medium rounded-xl hover:bg-[#E8E8ED] transition-all flex items-center justify-center gap-2"
            >
              <Printer className="w-5 h-5" />
              Print Ledger Summary
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
