export function sseEncode(event: string, data: unknown) {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

export function extractDelta(payload: string): string {
  if (!payload || payload === '[DONE]') return ''
  try {
    const json = JSON.parse(payload) as {
      response?: string
      choices?: { delta?: { content?: string }; text?: string }[]
    }
    if (typeof json.response === 'string') return json.response
    const choice = json.choices?.[0]
    return choice?.delta?.content ?? choice?.text ?? ''
  } catch {
    return ''
  }
}

export async function* iterateSse(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const parts = buffer.split('\n')
    buffer = parts.pop() ?? ''
    for (const line of parts) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      yield trimmed.slice(5).trim()
    }
  }
}
