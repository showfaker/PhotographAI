'use client'

import { ClerkProvider, UserButton } from '@clerk/nextjs'
import SyncUser from './SyncUser'
import Navbar from './Navbar'

export default function ClientProvider({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <SyncUser />
      <Navbar />
      {children}
    </ClerkProvider>
  )
}
