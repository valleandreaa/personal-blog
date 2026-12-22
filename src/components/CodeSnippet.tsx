import { useEffect, useState } from "react";

type CodeSnippetProps = {
  code: string;
  language?: string;
  caption?: string;
  lineNumbers?: boolean;
};

export default function CodeSnippet({
  code,
  language = "text",
  caption,
  lineNumbers = true,
}: CodeSnippetProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyCode() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
  }

  const lines = code.replace(/\n$/, "").split("\n");

  return (
    <figure className="code-snippet">
      <div className="code-toolbar">
        <span>{language}</span>
        <button type="button" onClick={copyCode} aria-live="polite">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>
          {lines.map((line, index) => (
            <span className="code-line" key={index}>
              {lineNumbers && <span className="line-number">{index + 1}</span>}
              <span>{line || " "}</span>
            </span>
          ))}
        </code>
      </pre>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

