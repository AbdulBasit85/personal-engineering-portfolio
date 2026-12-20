import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSanitize from 'rehype-sanitize'

export function MarkdownView({ content }: { content: string }) {
  return (
    <div className="markdown-body space-y-3 text-sm leading-7 text-ivory">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          a: ({ href, children }) => (
            <a href={href} className="text-accent underline" target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
              {children}
            </a>
          ),
          code: ({ className, children }) => {
            const inline = !className
            if (inline) return <code className="rounded bg-white/10 px-1.5 py-0.5 text-[0.85em]">{children}</code>
            return (
              <pre className="overflow-x-auto rounded-2xl bg-black/40 p-4 text-xs leading-6">
                <code className={className}>{children}</code>
              </pre>
            )
          },
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-xs">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="border border-line px-3 py-2 font-medium">{children}</th>,
          td: ({ children }) => <td className="border border-line px-3 py-2 text-muted">{children}</td>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
