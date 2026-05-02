'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  LayoutDashboard, 
  Briefcase, 
  Palette, 
  MessageCircle, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ChevronRight,
  Plus,
  ArrowUpRight,
  Search,
  Filter,
  MoreVertical,
  DollarSign,
  User,
  Star,
  Bell,
  Settings,
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { cn } from '../../lib/utils'
import Avatar from '../../components/Avatar'
import { ThemeToggle } from '../../components/ThemeToggle'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] }
  }
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [profile, setProfile] = useState(null)
  const [jobs, setJobs] = useState([])
  const [arts, setArts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [dashboardStats, setDashboardStats] = useState({
    activeJobs: 0,
    totalEarnings: 0,
    completedTasks: 0,
    unreadMessages: 0
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin')
    }
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      const fetchDashboardData = async () => {
        try {
          setLoading(true)
          const [profileRes, jobsRes, artsRes, txRes, convRes] = await Promise.all([
            fetch('/api/profile'),
            fetch('/api/jobs'),
            fetch('/api/arts'),
            fetch('/api/transactions'),
            fetch('/api/conversations')
          ])

          const profileData = await profileRes.json()
          const jobsData = await jobsRes.json()
          const artsData = await artsRes.json()
          const txData = await txRes.json()
          const convData = await convRes.json()

          setProfile(profileData.user)
          
          const myJobs = jobsData.filter(j => j.clientId === session.user.id || j.artistId === session.user.id)
          setJobs(myJobs)

          const myArts = artsData.filter(a => a.artistId === session.user.id)
          setArts(myArts)

          setTransactions(txData)

          const unread = convData.reduce((sum, c) => sum + (c.unreadCount || 0), 0)
          const earnings = txData
            .filter(t => t.sellerId === session.user.id && t.status === 'COMPLETED')
            .reduce((sum, t) => sum + t.amount, 0)
          
          setDashboardStats({
            activeJobs: myJobs.filter(j => j.status !== 'COMPLETED' && j.status !== 'CANCELED').length,
            totalEarnings: earnings,
            completedTasks: myJobs.filter(j => j.status === 'COMPLETED').length,
            unreadMessages: unread
          })

        } catch (error) {
          console.error('Failed to fetch dashboard data:', error)
        } finally {
          setLoading(false)
        }
      }

      fetchDashboardData()
    }
  }, [status, session])

  if (loading || status === 'loading') return (
    <div className="flex items-center justify-center min-h-screen bg-background text-foreground transition-colors duration-500">
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin"
      />
    </div>
  )

  const statsList = [
    { label: 'Active Jobs', value: dashboardStats.activeJobs, icon: Briefcase, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Total Earnings', value: `${dashboardStats.totalEarnings.toLocaleString()} ฿`, icon: DollarSign, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Completed', value: dashboardStats.completedTasks, icon: CheckCircle2, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Unread Messages', value: dashboardStats.unreadMessages, icon: MessageCircle, color: 'text-primary', bg: 'bg-primary/10' },
  ]

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-500 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-bg-secondary border-r border-border transition-all duration-500 ease-in-out lg:static lg:block",
        !isSidebarOpen && "-translate-x-full lg:translate-x-0 lg:w-20"
      )}>
        <div className="flex flex-col h-full p-4">
          <div className="flex items-center justify-between mb-8 px-2">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn("flex items-center gap-3", !isSidebarOpen && "lg:hidden")}
            >
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <Palette size={20} />
              </div>
              <span className="font-bold text-xl tracking-tight">Artly</span>
            </motion.div>
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors hidden lg:block"
            >
              <Menu size={20} />
            </button>
          </div>

          <nav className="flex-1 space-y-2">
            {[
              { icon: LayoutDashboard, label: 'Dashboard', active: true },
              { icon: Briefcase, label: 'My Jobs', path: '/jobs' },
              { icon: Palette, label: 'Marketplace', path: '/arts' },
              { icon: MessageCircle, label: 'Messages', path: '/messages' },
              { icon: TrendingUp, label: 'History', path: '/history' },
              { icon: User, label: 'Profile', path: `/profile/${session?.user?.id}` },
              { icon: Settings, label: 'Settings', path: '/settings' },
            ].map((item, idx) => (
              <button
                key={idx}
                onClick={() => item.path && router.push(item.path)}
                className={cn(
                  "flex items-center gap-4 w-full p-3 rounded-xl transition-all duration-300 group",
                  item.active 
                    ? "bg-primary text-white shadow-lg shadow-primary/20" 
                    : "hover:bg-primary/10 text-muted-foreground hover:text-primary"
                )}
              >
                <item.icon size={22} className={cn("shrink-0", item.active ? "" : "group-hover:scale-110 transition-transform")} />
                <span className={cn("font-medium whitespace-nowrap overflow-hidden transition-all duration-300", !isSidebarOpen && "lg:w-0 lg:opacity-0")}>
                  {item.label}
                </span>
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-4 border-t border-border space-y-2">
            <button 
              onClick={() => router.push('/api/auth/signout')}
              className="flex items-center gap-4 w-full p-3 rounded-xl hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-all duration-300"
            >
              <LogOut size={22} />
              <span className={cn("font-medium transition-all duration-300", !isSidebarOpen && "lg:hidden")}>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Navbar */}
        <header className="h-20 shrink-0 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 lg:px-8 z-40 transition-colors duration-500">
          <div className="flex items-center flex-1 max-w-xl">
            <div className="relative w-full group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Search projects, artists..."
                className="w-full h-11 pl-12 pr-4 bg-bg-secondary border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-foreground placeholder:text-muted-foreground"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-4 ml-4">
            <ThemeToggle />
            <button className="relative p-2.5 bg-bg-secondary rounded-xl hover:bg-primary/10 transition-colors group">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-background animate-pulse" />
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-border transition-colors">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold truncate max-w-[120px]">{session?.user?.name || 'Artist'}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Pro Artist</p>
              </div>
              <Avatar user={session?.user} size={40} className="rounded-xl border border-border" />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar bg-background transition-colors duration-500">
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-7xl mx-auto space-y-8"
          >
            {/* Welcome Banner */}
            <motion.div variants={itemVariants} className="relative overflow-hidden p-8 rounded-[2rem] bg-gradient-to-r from-primary to-primary/60 text-white shadow-2xl shadow-primary/20">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h1 className="text-3xl md:text-4xl font-extrabold mb-2">Welcome back, {session?.user?.name?.split(' ')[0] || 'Artist'}! 🎨</h1>
                  <p className="text-white/80 max-w-md">Your portfolio is getting 20% more traction this week. Keep up the amazing work!</p>
                  <div className="mt-6 flex gap-3">
                    <button onClick={() => router.push('/history')} className="px-6 py-2.5 bg-white text-primary font-bold rounded-xl hover:scale-105 transition-transform">View Stats</button>
                    <button onClick={() => router.push('/sell')} className="px-6 py-2.5 bg-white/20 backdrop-blur-md text-white font-bold rounded-xl hover:bg-white/30 transition-colors">Post Art</button>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="w-32 h-32 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center animate-soft-glow">
                    <TrendingUp size={48} className="text-white" />
                  </div>
                </div>
              </div>
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16 blur-2xl" />
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {statsList.map((stat, idx) => (
                <motion.div 
                  key={idx} 
                  variants={itemVariants}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="p-6 bg-bg-card border border-border rounded-3xl shadow-xl shadow-black/5 flex flex-col gap-4 group transition-all duration-300"
                >
                  <div className="flex items-center justify-between">
                    <div className={cn("p-3 rounded-2xl", stat.bg)}>
                      <stat.icon className={stat.color} size={24} />
                    </div>
                    <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg">+12%</span>
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-foreground">{stat.value}</h3>
                    <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Main Section: Recent Jobs & Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <motion.div variants={itemVariants} className="lg:col-span-2 bg-bg-card border border-border rounded-[2rem] p-8 shadow-xl shadow-black/5 transition-colors">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold flex items-center gap-2 text-foreground">
                    <Briefcase size={20} className="text-primary" />
                    Recent Projects
                  </h2>
                  <button onClick={() => router.push('/jobs')} className="text-sm font-bold text-primary hover:underline">View All</button>
                </div>
                <div className="space-y-4">
                  {jobs.length > 0 ? jobs.slice(0, 3).map((job) => (
                    <div 
                      key={job.id} 
                      onClick={() => router.push(`/jobs/${job.id}`)}
                      className="p-4 rounded-2xl hover:bg-bg-secondary border border-transparent hover:border-border transition-all duration-300 flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold group-hover:scale-110 transition-transform">
                          {job.title?.[0] || 'J'}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-foreground group-hover:text-primary transition-colors truncate">{job.title}</h4>
                          <p className="text-sm text-muted-foreground truncate">{job.client?.name || 'Client'}</p>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-6 shrink-0">
                        <div className="hidden sm:block">
                          <p className="text-sm font-bold text-foreground">{job.budgetMax?.toLocaleString() || 0} ฿</p>
                          <p className="text-xs text-muted-foreground">{new Date(job.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                          "bg-primary/10 text-primary"
                        )}>
                          {job.status}
                        </div>
                        <ChevronRight size={18} className="text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-12 text-muted-foreground italic">No active projects found.</div>
                  )}
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="bg-bg-card border border-border rounded-[2rem] p-8 shadow-xl shadow-black/5 h-fit transition-colors">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold flex items-center gap-2 text-foreground">
                    <Clock size={20} className="text-primary" />
                    Activity Timeline
                  </h2>
                </div>
                <div className="space-y-6 relative">
                  <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-border/50" />
                  {[
                    { title: 'Job Completed', time: '2h ago', color: 'bg-primary' },
                    { title: 'New Message', time: '4h ago', color: 'bg-primary' },
                    { title: 'Job Applied', time: 'Yesterday', color: 'bg-primary' },
                    { title: 'Portfolio Updated', time: '2 days ago', color: 'bg-primary' },
                  ].map((event, idx) => (
                    <div key={idx} className="flex gap-4 relative">
                      <div className={cn("w-6 h-6 rounded-full border-4 border-background transition-colors shrink-0 z-10", event.color)} />
                      <div className="flex flex-col gap-0.5">
                        <p className="text-sm font-bold text-foreground">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{event.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={() => router.push('/history')} className="w-full mt-8 py-3 rounded-xl bg-bg-secondary hover:bg-primary hover:text-white transition-all duration-300 font-bold text-sm text-foreground hover:text-white">
                  View Full History
                </button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </main>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 99px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--primary);
        }
      `}</style>
    </div>
  )
}
