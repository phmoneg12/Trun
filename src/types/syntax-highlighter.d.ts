declare module 'react-syntax-highlighter' {
  import { ComponentType } from 'react';
  export const Prism: ComponentType<{
    language: string;
    style: object;
    children: string;
    PreTag?: string;
    className?: string;
  }>;
}

declare module 'react-syntax-highlighter/dist/esm/styles/prism' {
  export const vscDarkPlus: object;
}
