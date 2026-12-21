import { describe, expect, it } from 'vitest'
import { createSseParser, parseSseBlock, readSseStream } from '../src/ai/sse'

function encode(text: string) {
  return new TextEncoder().encode(text)
}

function collect(chunks: Uint8Array[], close = true) {
  const parser = createSseParser()
  const events = chunks.flatMap((chunk) => parser.push(chunk, false))
  if (close) events.push(...parser.push(undefined, true))
  return events
}

describe('SSE parser', () => {
  it('parses a complete SSE response', () => {
    const events = collect([
      encode('event: meta\ndata: {"conversationId":"abc"}\n\nevent: token\ndata: {"text":"Hello"}\n\nevent: done\ndata: {"latencyMs":12}\n\n'),
    ])
    expect(events.map((event) => event.event)).toEqual(['meta', 'token', 'done'])
    expect(JSON.parse(events[1].data)).toEqual({ text: 'Hello' })
  })

  it('rebuilds tokens split across network chunks', () => {
    const payload = 'event: token\ndata: {"text":"Hello"}\n\nevent: token\ndata: {"text":"! I"}\n\n'
    const bytes = encode(payload)
    const events = collect([bytes.slice(0, 11), bytes.slice(11, 27), bytes.slice(27)])
    expect(events.map((event) => JSON.parse(event.data).text)).toEqual(['Hello', '! I'])
  })

  it('parses multiple events in one chunk', () => {
    const events = collect([
      encode('event: token\ndata: {"text":" am Bas"}\n\nevent: token\ndata: {"text":"it AI"}\n\n'),
    ])
    expect(events).toHaveLength(2)
    expect(events.map((event) => JSON.parse(event.data).text).join('')).toBe(' am Basit AI')
  })

  it('parses JSON payloads and multiple data lines', () => {
    const parsed = parseSseBlock('event: token\ndata: {"text":\ndata: "Hello"}')
    expect(parsed?.event).toBe('token')
    expect(JSON.parse(parsed?.data ?? '')).toEqual({ text: 'Hello' })
  })

  it('preserves UTF-8 characters split across chunks', () => {
    const payload = 'event: token\ndata: {"text":"اردو"}\n\n'
    const bytes = encode(payload)
    const splitAt = bytes.indexOf(0xd8)
    const events = collect([bytes.slice(0, splitAt + 1), bytes.slice(splitAt + 1)])
    expect(JSON.parse(events[0].data)).toEqual({ text: 'اردو' })
  })

  it('flushes a final event that is missing the trailing blank line', () => {
    const events = collect([encode('event: done\ndata: {"latencyMs":9}')])
    expect(events).toEqual([{ event: 'done', data: '{"latencyMs":9}' }])
  })

  it('normalizes CRLF event boundaries', () => {
    const events = collect([encode('event: token\r\ndata: {"text":"Hi"}\r\n\r\n')])
    expect(events).toEqual([{ event: 'token', data: '{"text":"Hi"}' }])
  })

  it('reads a stream to completion and reports cancellation', async () => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encode('event: token\ndata: {"text":"Hello"}\n\n'))
        controller.enqueue(encode('event: error\ndata: {"message":"Inference failed."}\n\n'))
        controller.close()
      },
    })
    const events: string[] = []
    await readSseStream(stream, (event) => events.push(event.event))
    expect(events).toEqual(['token', 'error'])

    const abort = new AbortController()
    const hanging = new ReadableStream<Uint8Array>({
      start() {
        abort.abort()
      },
    })
    await expect(readSseStream(hanging, () => undefined, abort.signal)).rejects.toMatchObject({ name: 'AbortError' })
  })
})
