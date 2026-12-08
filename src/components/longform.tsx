export function Longform({ html, className = "" }: { html: string; className?: string }) {
  return <div className={`longform ${className}`.trim()} dangerouslySetInnerHTML={{ __html: html }} />;
}
