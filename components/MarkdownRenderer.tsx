import React from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="prose prose-slate prose-sm max-w-none dark:prose-invert break-words">
      <ReactMarkdown
        components={{
          code({ className, children, ...props }) {
            return (
              <code className={`${className} bg-slate-200 dark:bg-slate-700 rounded px-1 py-0.5 text-sm`} {...props}>
                {children}
              </code>
            );
          },
          pre({ children }) {
            return (
              <pre className="bg-slate-900 text-slate-50 p-3 rounded-lg overflow-x-auto my-2">
                {children}
              </pre>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
