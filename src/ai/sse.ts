export type SseEvent = {
  event: string
  data: string
}

function fieldValue(line: string, field: string) {
  const prefix = `${field}:`
  if (!line.startsWith(prefix)) return null
  const value = line.slice(prefix.length)
  return value.startsWith(' ') ? value.slice(1) : value
}

export function parseSseBlock(block: string): SseEvent | null {
  const lines = block.split('\n')
  let event = 'message'
  const data: string[] = []

  for (const rawLine of lines) {
    const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine
    if (!line || line.startsWith(':')) continue
    const eventValue = fieldValue(line, 'event')
    if (eventValue !== null) {
      event = eventValue.trim() || 'message'
      continue
    }
    const dataValue = fieldValue(line, 'data')
    if (dataValue !== null) data.push(dataValue)
  }

  if (!data.length) return null
  return { event, data: data.join('\n') }
}

export function createSseParser() {
  const decoder = new TextDecoder()
  let buffer = ''

  function normalize(flush: boolean) {
    let pendingCr = ''
    if (!flush && buffer.endsWith('\r')) {
      pendingCr = '\r'
      buffer = buffer.slice(0, -1)
    }
    buffer = buffer.replace(/\r\n/g, '\n').replace(/\r/g, '\n') + pendingCr
  }

  function takeEvents(flush: boolean): SseEvent[] {
    normalize(flush)
    const events: SseEvent[] = []
    while (true) {
      const boundary = buffer.indexOf('\n\n')
      if (boundary === -1) break
      const block = buffer.slice(0, boundary)
      buffer = buffer.slice(boundary + 2)
      const parsed = parseSseBlock(block)
      if (parsed) events.push(parsed)
    }
    if (flush && buffer.trim()) {
      const parsed = parseSseBlock(buffer)
      buffer = ''
      if (parsed) events.push(parsed)
    } else if (flush) {
      buffer = ''
    }
    return events
  }

  return {
    push(chunk: Uint8Array | undefined, done = false) {
      if (chunk) buffer += decoder.decode(chunk, { stream: !done })
      if (done) buffer += decoder.decode()
      return takeEvents(done)
    },
  }
}

export async function readSseStream(
  stream: ReadableStream<Uint8Array>,
  onEvent: (event: SseEvent) => void,
  signal?: AbortSignal,
) {
  const reader = stream.getReader()
  const parser = createSseParser()

  try {
    while (true) {
      if (signal?.aborted) {
        await reader.cancel()
        throw new DOMException('The operation was aborted.', 'AbortError')
      }
      const { done, value } = await reader.read()
      const events = parser.push(value, done)
      for (const event of events) onEvent(event)
      if (done) break
    }
  } finally {
    try {
      reader.releaseLock()
    } catch {
      // The lock is already released after cancel().
    }
  }
}
