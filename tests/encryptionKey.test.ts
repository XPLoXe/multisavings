import { beforeEach, describe, expect, it, vi } from 'vitest'
import CryptoJS from 'crypto-js'

const mocks = vi.hoisted(() => ({
  auth: { currentUser: { uid: 'u1' } },
  get: vi.fn(),
  set: vi.fn(),
  runTransaction: vi.fn(),
  getDocs: vi.fn(),
  addDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn()
}))

vi.mock('../firebase', () => ({ db: {}, auth: mocks.auth }))
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
  getDoc: vi.fn(),
  deleteDoc: vi.fn(),
  arrayUnion: vi.fn(),
  arrayRemove: vi.fn(),
  doc: (_db: unknown, ...path: string[]) => path.join('/'),
  Timestamp: { now: () => ({ toDate: () => new Date(0) }) },
  runTransaction: mocks.runTransaction,
  getDocs: mocks.getDocs,
  addDoc: mocks.addDoc,
  setDoc: mocks.setDoc,
  updateDoc: mocks.updateDoc
}))

const KEY = 'the-saved-key'
const encrypt = (value: string) => CryptoJS.AES.encrypt(value, KEY).toString()
const decrypt = (value: string, key: string) => CryptoJS.AES.decrypt(value, key).toString(CryptoJS.enc.Utf8)

const savedPeriod = () => ({
  id: 'p1',
  data: () => ({
    period: 'January',
    createdAt: { toDate: () => new Date(0) },
    accounts: [
      { id: 'a1', name: encrypt('Bank'), amount: encrypt('100'), percentage: null, baseValue: 100 },
      { id: 'a2', name: encrypt('Cash'), amount: encrypt('50'), percentage: null, baseValue: 50 }
    ]
  })
})

// A fresh module each time, because it remembers keys.
const load = () => {
  vi.resetModules()
  return import('../firestoreMethods.js')
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  mocks.runTransaction.mockImplementation((_db, run) => run({ get: mocks.get, set: mocks.set }))
  mocks.getDocs.mockResolvedValue({ empty: false, docs: [savedPeriod()] })
  mocks.addDoc.mockResolvedValue({ id: 'new' })
})

const expectNoWrites = () => {
  for (const write of [mocks.set, mocks.setDoc, mocks.addDoc, mocks.updateDoc]) {
    expect(write).not.toHaveBeenCalled()
  }
}

describe('encryption key', () => {
  it('uses the saved key, reads it once and never writes it', async () => {
    mocks.get.mockResolvedValue({ exists: () => true, data: () => ({ encryptionKey: KEY }) })
    const { fetchPeriods } = await load()

    const [period] = await fetchPeriods()

    expect(period!.accounts.map((a: Account) => [a.name, a.amount])).toEqual([['Bank', 100], ['Cash', 50]])
    expect(mocks.get.mock.calls).toEqual([['users/u1']])
    expectNoWrites()
  })

  it('writes nothing when the key cannot be read, then tries again', async () => {
    mocks.get.mockRejectedValueOnce(new Error('offline'))
    const { addNewPeriod, fetchPeriods } = await load()

    await expect(addNewPeriod('February')).rejects.toThrow('Failed to add period')
    expectNoWrites()

    mocks.get.mockResolvedValue({ exists: () => true, data: () => ({ encryptionKey: KEY }) })
    expect((await fetchPeriods())[0]!.accounts[0].name).toBe('Bank')
  })

  it('does not replace a user record whose key is missing', async () => {
    mocks.get.mockResolvedValue({ exists: () => true, data: () => ({}) })
    const { addNewPeriod } = await load()

    await expect(addNewPeriod('February')).rejects.toThrow('Failed to add period')
    expectNoWrites()
  })

  it('gives a new user one key and encrypts with it', async () => {
    mocks.get.mockResolvedValue({ exists: () => false })
    const { addAccountToPeriod } = await load()
    const firestore = await import('firebase/firestore')
    vi.mocked(firestore.getDoc).mockResolvedValue({ exists: () => true, data: () => ({ userId: 'u1', accounts: [] }) } as never)

    await addAccountToPeriod('p1', { id: 'a1', name: 'Bank', amount: 100, percentage: null, baseValue: 100 })

    expect(mocks.set).toHaveBeenCalledTimes(1)
    const [path, { encryptionKey }] = mocks.set.mock.calls[0]!
    expect(path).toBe('users/u1')
    expect(encryptionKey).toMatch(/^[0-9a-f]{64}$/)
    const saved = vi.mocked(firestore.arrayUnion).mock.calls[0]![0] as { name: string, amount: string }
    expect(decrypt(saved.name, encryptionKey)).toBe('Bank')
    expect(decrypt(saved.amount, encryptionKey)).toBe('100')
  })
})
