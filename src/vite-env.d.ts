/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** BFF 根地址，如 http://localhost:5174；不设则用相对路径 /api（依赖 Vite 代理） */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
