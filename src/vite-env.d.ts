/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PUBLIC_EMAIL?: string
  readonly VITE_PUBLIC_PHONE?: string
  readonly VITE_API_BASE?: string
  readonly VITE_ADMIN_TOKEN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
