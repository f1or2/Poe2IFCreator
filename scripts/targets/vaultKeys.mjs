import { removeClassPrefixes } from '../textUtils.mjs'

const SELECTORS = ['.explicitMod', '.implicitMod', '.requirements', '.property'].join(', ')

const BAN_KEYWORDS = ['dnt-unused']

export const vaultKeysTarget = {
  url: '/us/Vault_Keys',
  categoryId: 'Vault Keys',
  folder: 'vaultKeys',
  useMergeVariations: false,
  formatDescriptionFn: (text) => {
    if (!text) return ''
    text = removeClassPrefixes(text, ['Vault Key'])
    text = text.replace(/[ \t]{2,}/g, ' ')
    text = text.replace(/\n\s*\n+/g, '\n')
    return text.trim()
  },

  selectors: SELECTORS,

  getDimensions: () => {
    return { width: 1, height: 1 }
  },

  filterItem: (name = '', description = '') => {
    const lowerName = name.trim().toLowerCase()
    const lowerDesc = (description || '').toLowerCase()
    if (BAN_KEYWORDS.some((kw) => lowerName.includes(kw) || lowerDesc.includes(kw))) return false

    return true
  },

  getGroup: () => {
    return 'Vault Keys'
  }
}