'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { 
  userProfile, 
  category, 
  financialAccount, 
  transaction, 
  savingsGoal 
} from '@/lib/db/schema'
import { and, desc, eq, sql } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { v4 as uuid } from 'uuid'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

// User Profile Actions
export async function getUserProfile() {
  const userId = await getUserId()
  const result = await db
    .select()
    .from(userProfile)
    .where(eq(userProfile.userId, userId))
    .limit(1)
  return result[0] || null
}

export async function checkUsernameAvailable(username: string) {
  const result = await db
    .select()
    .from(userProfile)
    .where(eq(userProfile.username, username))
    .limit(1)
  return result.length === 0
}

export async function createUserProfile(data: {
  username: string
  age?: number
  avatar?: string
}) {
  const userId = await getUserId()
  const existing = await db
    .select()
    .from(userProfile)
    .where(eq(userProfile.userId, userId))
    .limit(1)
  
  if (existing.length > 0) {
    await db
      .update(userProfile)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(userProfile.userId, userId))
  } else {
    await db.insert(userProfile).values({
      id: uuid(),
      userId,
      ...data,
    })
  }
  
  // Create default categories for new users
  const existingCategories = await db
    .select()
    .from(category)
    .where(eq(category.userId, userId))
    .limit(1)
  
  if (existingCategories.length === 0) {
    const defaultCategories = [
      { name: 'Food & Dining', icon: 'utensils', color: '#FF6B6B', type: 'expense' },
      { name: 'Transportation', icon: 'car', color: '#4ECDC4', type: 'expense' },
      { name: 'Shopping', icon: 'shopping-bag', color: '#45B7D1', type: 'expense' },
      { name: 'Entertainment', icon: 'film', color: '#96CEB4', type: 'expense' },
      { name: 'Bills & Utilities', icon: 'zap', color: '#FFEAA7', type: 'expense' },
      { name: 'Salary', icon: 'briefcase', color: '#00D9A5', type: 'income' },
      { name: 'Freelance', icon: 'laptop', color: '#00B8D4', type: 'income' },
      { name: 'Investments', icon: 'trending-up', color: '#7C4DFF', type: 'income' },
    ]
    
    for (const cat of defaultCategories) {
      await db.insert(category).values({
        id: uuid(),
        userId,
        ...cat,
      })
    }
  }
  
  // Create default account
  const existingAccounts = await db
    .select()
    .from(financialAccount)
    .where(eq(financialAccount.userId, userId))
    .limit(1)
  
  if (existingAccounts.length === 0) {
    await db.insert(financialAccount).values({
      id: uuid(),
      userId,
      name: 'Main Account',
      type: 'checking',
      balance: '0',
      currency: 'USD',
      icon: 'wallet',
    })
  }
  
  revalidatePath('/')
}

export async function updateUserProfile(data: {
  username?: string
  age?: number
  avatar?: string
}) {
  const userId = await getUserId()
  await db
    .update(userProfile)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(userProfile.userId, userId))
  revalidatePath('/')
}

// Category Actions
export async function getCategories() {
  const userId = await getUserId()
  return db
    .select()
    .from(category)
    .where(eq(category.userId, userId))
    .orderBy(category.name)
}

export async function createCategory(data: {
  name: string
  icon?: string
  color?: string
  type: 'income' | 'expense'
}) {
  const userId = await getUserId()
  await db.insert(category).values({
    id: uuid(),
    userId,
    ...data,
  })
  revalidatePath('/')
}

export async function updateCategory(id: string, data: {
  name?: string
  icon?: string
  color?: string
  type?: 'income' | 'expense'
}) {
  const userId = await getUserId()
  await db
    .update(category)
    .set(data)
    .where(and(eq(category.id, id), eq(category.userId, userId)))
  revalidatePath('/')
}

export async function deleteCategory(id: string) {
  const userId = await getUserId()
  await db.delete(category).where(and(eq(category.id, id), eq(category.userId, userId)))
  revalidatePath('/')
}

// Financial Account Actions
export async function getAccounts() {
  const userId = await getUserId()
  return db
    .select()
    .from(financialAccount)
    .where(eq(financialAccount.userId, userId))
    .orderBy(financialAccount.name)
}

export async function createAccount(data: {
  name: string
  type: string
  balance?: string
  currency?: string
  icon?: string
}) {
  const userId = await getUserId()
  await db.insert(financialAccount).values({
    id: uuid(),
    userId,
    ...data,
    balance: data.balance || '0',
    currency: data.currency || 'USD',
  })
  revalidatePath('/')
}

export async function updateAccount(id: string, data: {
  name?: string
  type?: string
  balance?: string
  currency?: string
  icon?: string
}) {
  const userId = await getUserId()
  await db
    .update(financialAccount)
    .set(data)
    .where(and(eq(financialAccount.id, id), eq(financialAccount.userId, userId)))
  revalidatePath('/')
}

export async function deleteAccount(id: string) {
  const userId = await getUserId()
  await db.delete(financialAccount).where(and(eq(financialAccount.id, id), eq(financialAccount.userId, userId)))
  revalidatePath('/')
}

// Transaction Actions
export async function getTransactions() {
  const userId = await getUserId()
  return db
    .select()
    .from(transaction)
    .where(eq(transaction.userId, userId))
    .orderBy(desc(transaction.date))
}

export async function getRecentTransactions(limit: number = 10) {
  const userId = await getUserId()
  return db
    .select()
    .from(transaction)
    .where(eq(transaction.userId, userId))
    .orderBy(desc(transaction.date))
    .limit(limit)
}

export async function getRecurringTransactions() {
  const userId = await getUserId()
  return db
    .select()
    .from(transaction)
    .where(and(eq(transaction.userId, userId), eq(transaction.isRecurring, true)))
    .orderBy(desc(transaction.date))
}

export async function createTransaction(data: {
  type: 'income' | 'expense'
  amount: string
  categoryId?: string
  accountId?: string
  description?: string
  notes?: string
  date: Date
  isRecurring?: boolean
  recurringFrequency?: string
}) {
  const userId = await getUserId()
  
  await db.insert(transaction).values({
    id: uuid(),
    userId,
    ...data,
    date: data.date,
  })
  
  // Update account balance if accountId is provided
  if (data.accountId) {
    const modifier = data.type === 'income' ? 1 : -1
    await db
      .update(financialAccount)
      .set({
        balance: sql`${financialAccount.balance} + ${parseFloat(data.amount) * modifier}`,
      })
      .where(and(eq(financialAccount.id, data.accountId), eq(financialAccount.userId, userId)))
  }
  
  revalidatePath('/')
}

export async function deleteTransaction(id: string) {
  const userId = await getUserId()
  
  // Get transaction first to reverse balance
  const txn = await db
    .select()
    .from(transaction)
    .where(and(eq(transaction.id, id), eq(transaction.userId, userId)))
    .limit(1)
  
  if (txn[0] && txn[0].accountId) {
    const modifier = txn[0].type === 'income' ? -1 : 1
    await db
      .update(financialAccount)
      .set({
        balance: sql`${financialAccount.balance} + ${parseFloat(txn[0].amount) * modifier}`,
      })
      .where(and(eq(financialAccount.id, txn[0].accountId), eq(financialAccount.userId, userId)))
  }
  
  await db.delete(transaction).where(and(eq(transaction.id, id), eq(transaction.userId, userId)))
  revalidatePath('/')
}

// Savings Goal Actions
export async function getSavingsGoals() {
  const userId = await getUserId()
  return db
    .select()
    .from(savingsGoal)
    .where(eq(savingsGoal.userId, userId))
    .orderBy(savingsGoal.name)
}

export async function createSavingsGoal(data: {
  name: string
  targetAmount: string
  currentAmount?: string
  deadline?: Date
  icon?: string
}) {
  const userId = await getUserId()
  await db.insert(savingsGoal).values({
    id: uuid(),
    userId,
    ...data,
    currentAmount: data.currentAmount || '0',
  })
  revalidatePath('/')
}

export async function updateSavingsGoal(id: string, data: {
  name?: string
  targetAmount?: string
  currentAmount?: string
  deadline?: Date
  icon?: string
}) {
  const userId = await getUserId()
  await db
    .update(savingsGoal)
    .set(data)
    .where(and(eq(savingsGoal.id, id), eq(savingsGoal.userId, userId)))
  revalidatePath('/')
}

export async function deleteSavingsGoal(id: string) {
  const userId = await getUserId()
  await db.delete(savingsGoal).where(and(eq(savingsGoal.id, id), eq(savingsGoal.userId, userId)))
  revalidatePath('/')
}

// Dashboard Stats
export async function getDashboardStats() {
  const userId = await getUserId()
  
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  
  const allTransactions = await db
    .select()
    .from(transaction)
    .where(eq(transaction.userId, userId))
  
  const monthlyTransactions = allTransactions.filter(
    t => new Date(t.date) >= startOfMonth
  )
  
  const totalIncome = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0)
  
  const totalExpense = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0)
  
  const accounts = await db
    .select()
    .from(financialAccount)
    .where(eq(financialAccount.userId, userId))
  
  const totalBalance = accounts.reduce((sum, a) => sum + parseFloat(a.balance), 0)
  
  // Category breakdown
  const categories = await db
    .select()
    .from(category)
    .where(eq(category.userId, userId))
  
  const categoryMap = new Map(categories.map(c => [c.id, c]))
  
  const expensesByCategory = monthlyTransactions
    .filter(t => t.type === 'expense' && t.categoryId)
    .reduce((acc, t) => {
      const cat = categoryMap.get(t.categoryId!)
      if (cat) {
        const existing = acc.find(e => e.name === cat.name)
        if (existing) {
          existing.amount += parseFloat(t.amount)
        } else {
          acc.push({ name: cat.name, amount: parseFloat(t.amount), color: cat.color || '#007AFF' })
        }
      }
      return acc
    }, [] as { name: string; amount: number; color: string }[])
  
  return {
    totalBalance,
    totalIncome,
    totalExpense,
    netSavings: totalIncome - totalExpense,
    expensesByCategory,
    transactionCount: monthlyTransactions.length,
  }
}

// Export Data
export async function exportAllData() {
  const userId = await getUserId()
  
  const [profile, cats, accs, txns, goals] = await Promise.all([
    getUserProfile(),
    getCategories(),
    getAccounts(),
    getTransactions(),
    getSavingsGoals(),
  ])
  
  return {
    exportedAt: new Date().toISOString(),
    profile,
    categories: cats,
    accounts: accs,
    transactions: txns,
    savingsGoals: goals,
  }
}
