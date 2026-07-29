import NextAuth, { type NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import { prisma } from '@/lib/db'

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null
        const user = await prisma.user.findUnique({ where: { email: credentials.email } })
        if (!user || !user.password) return null
        if (user.isBlocked) throw new Error('Your account has been suspended. Please contact support.')
        const valid = await compare(credentials.password, user.password)
        if (!valid) return null
        return {
          id:         user.id,
          name:       user.name,
          email:      user.email,
          image:      user.avatarUrl,
          role:       user.role,
          isVerified: user.isVerified,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id         = user.id
        token.role       = (user as any).role
        token.isVerified = (user as any).isVerified
        token.image      = (user as any).image
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id         = token.id as string
        session.user.role       = token.role as any
        session.user.isVerified = token.isVerified as boolean
        session.user.image      = token.image as string | null
      }
      return session
    },
  },
}

export default NextAuth(authOptions)
