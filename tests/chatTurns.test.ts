import { describe, expect, it } from 'vitest'
import {
  appendAssistantToken,
  appendUserTurn,
  beginAssistantTurn,
  dropTrailingEmptyAssistant,
  finishAssistantTurn,
  lastAssistantTurn,
  removeLastAssistant,
} from '../src/ai/chatTurns'

describe('assistant message state', () => {
  it('creates one assistant message and appends tokens incrementally', () => {
    let turns = appendUserTurn([], 'Hello', 'ask')
    turns = beginAssistantTurn(turns, 'ask')
    turns = beginAssistantTurn(turns, 'ask')
    expect(turns.filter((turn) => turn.role === 'assistant')).toHaveLength(1)

    turns = appendAssistantToken(turns, 'Hello')
    turns = appendAssistantToken(turns, '! I')
    turns = appendAssistantToken(turns, ' am Bas')
    turns = appendAssistantToken(turns, 'it AI')
    expect(lastAssistantTurn(turns)?.content).toBe('Hello! I am Basit AI')
    expect(lastAssistantTurn(turns)?.streaming).toBe(true)

    turns = finishAssistantTurn(turns, { sources: [] })
    expect(lastAssistantTurn(turns)?.streaming).toBe(false)
    expect(lastAssistantTurn(turns)?.content).toBe('Hello! I am Basit AI')
  })

  it('keeps a partial assistant reply after cancellation and drops an empty placeholder', () => {
    let turns = beginAssistantTurn(appendUserTurn([], 'Hello', 'ask'), 'ask')
    turns = appendAssistantToken(turns, 'Partial')
    turns = dropTrailingEmptyAssistant(turns)
    expect(lastAssistantTurn(turns)?.content).toBe('Partial')

    turns = dropTrailingEmptyAssistant(beginAssistantTurn(appendUserTurn([], 'Hello', 'ask'), 'ask'))
    expect(turns.map((turn) => turn.role)).toEqual(['user'])
  })

  it('removes only the last assistant turn when regenerating', () => {
    let turns = finishAssistantTurn(
      appendAssistantToken(beginAssistantTurn(appendUserTurn([], 'Hello', 'ask'), 'ask'), 'Hi'),
    )
    turns = removeLastAssistant(turns)
    expect(turns.map((turn) => turn.role)).toEqual(['user'])
  })
})
