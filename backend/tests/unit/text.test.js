/**
 * Unit tests for src/utils/text.js (query building helpers).
 */
import { describe, it, expect } from 'vitest'
import { escapeRegex, sameText, containsText, isObjectId } from '../../src/utils/text.js'

describe('escapeRegex', () => {
  it('escapes every regex special character', () => {
    expect(escapeRegex('C++ (v1.0)?')).toBe('C\\+\\+ \\(v1\\.0\\)\\?')
    expect(escapeRegex(42)).toBe('42')
  })
})

describe('sameText / containsText', () => {
  it('matches the whole text, ignoring letter case', () => {
    expect(sameText('paris').test('Paris')).toBe(true)
    expect(sameText('paris').test('Paris 15')).toBe(false)
    expect(sameText('a.b').test('axb')).toBe(false)
  })

  it('matches a part of the text, ignoring letter case', () => {
    expect(containsText('PIPE').test('Automate CI/CD pipelines')).toBe(true)
    expect(containsText('(').test('no parenthesis')).toBe(false)
  })
})

describe('isObjectId', () => {
  it('accepts 24 hexadecimal characters only', () => {
    expect(isObjectId('6650f1a2b3c4d5e6f7a8b9c0')).toBe(true)
    expect(isObjectId('6650F1A2B3C4D5E6F7A8B9C0')).toBe(true)
    expect(isObjectId('42')).toBe(false)
    expect(isObjectId('zzzzzzzzzzzzzzzzzzzzzzzz')).toBe(false)
    expect(isObjectId(42)).toBe(false)
  })
})
