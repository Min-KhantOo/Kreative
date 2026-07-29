import 'next-auth'
declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      role: 'COLLECTOR' | 'ARTIST' | 'ADMIN'
      isVerified: boolean
    }
  }
  interface User {
    role: 'COLLECTOR' | 'ARTIST' | 'ADMIN'
    isVerified: boolean
  }
}
