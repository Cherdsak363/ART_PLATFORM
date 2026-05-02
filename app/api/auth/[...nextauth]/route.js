import NextAuth from 'next-auth'

import CredentialsProvider from 'next-auth/providers/credentials'

import prisma from '../../../../lib/db'

import bcrypt from 'bcryptjs'



export const authOptions = {

  providers: [

    CredentialsProvider({

      name: 'credentials',

      credentials: {

        email: { label: 'Email', type: 'email' },

        password: { label: 'Password', type: 'password' }

      },

    async authorize(credentials) {
        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        })

        if (user && bcrypt.compareSync(credentials.password, user.password)) {
          return { 
            id: user.id, 
            uid: user.uid, 
            email: user.email, 
            name: user.name,
            avatarPath: user.avatarPath
          }
        }
        return null
      }

    })

  ],

  session: {

    strategy: 'jwt'

  },

  callbacks: {

    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.uid = user.uid
        token.name = user.name
        token.email = user.email
        token.avatarPath = user.avatarPath
      }
      if (trigger === 'update' && session) {
        if (session.name !== undefined) token.name = session.name
        if (session.avatarPath !== undefined) token.avatarPath = session.avatarPath
      }
      return token
    },

    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id
        session.user.uid = token.uid
        session.user.name = token.name
        session.user.email = token.email
        session.user.avatarPath = token.avatarPath
      }
      return session
    }

  },

  pages: {

    signIn: '/signin'

  }

}



const handler = NextAuth(authOptions)



export { handler as GET, handler as POST }

