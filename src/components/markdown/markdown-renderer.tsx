import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { Sparkles } from "lucide-react";
import { CodeBlock } from "./code-block";

export const markdownSanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [
      ...(defaultSchema.attributes?.code ?? []),
      ["className", /^language-/, /^hljs$/],
    ],
    span: [
      ...(defaultSchema.attributes?.span ?? []),
      ["className", /^hljs-/],
    ],
  },
};

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="max-w-[72ch] space-y-4 text-base leading-[1.7] text-foreground">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          [rehypeHighlight, { detect: true, ignoreMissing: true }],
          [rehypeSanitize, markdownSanitizeSchema],
        ]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-7 mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-9 mb-3 flex items-center gap-2 border-b border-border/80 pb-2 text-xl font-semibold tracking-tight text-foreground">
              <span className="inline-block h-5 w-1 rounded-full bg-primary" />
              <span>{children}</span>
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 mb-2 text-lg font-semibold text-foreground">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="my-3 text-foreground/90">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="my-3 list-disc space-y-2 pl-6 marker:text-primary">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-3 list-decimal space-y-2 pl-6 marker:font-medium marker:text-primary">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="pl-1 text-foreground/90">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-5 flex gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3.5 text-sm leading-relaxed text-foreground">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
              <div className="min-w-0 space-y-1 [&>p]:my-0">{children}</div>
            </blockquote>
          ),
          a: ({ href, children }) => {
            const safeHref = href ?? "#";
            const isExternal = safeHref.startsWith("http");
            return (
              <a
                href={safeHref}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="font-medium text-primary underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-primary"
              >
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <div className="my-6 w-full overflow-x-auto rounded-xl border border-border bg-card shadow-2xs">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-border bg-muted/70">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-4 py-2.5 font-semibold text-foreground">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-t border-border/70 px-4 py-2.5 text-muted-foreground">
              {children}
            </td>
          ),
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src ?? ""}
              alt={alt ?? "Ilustrasi materi"}
              className="my-5 max-w-full rounded-xl border border-border shadow-xs"
            />
          ),
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(
              className &&
                (className.includes("language-") || className.includes("hljs"))
            );
            if (isBlock) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="rounded-md border border-primary/15 bg-primary/8 px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-primary dark:bg-primary/15"
                {...props}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
