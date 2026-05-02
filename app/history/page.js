'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { 
  Clock, 
  Briefcase, 
  Palette, 
  User, 
  ChevronRight, 
  ArrowUpRight, 
  ArrowDownLeft,
  Search,
  Filter,
  Inbox
} from 'lucide-react';

export default function HistoryPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, HIRE (จ้างงาน), WORK (รับงาน)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth');
    } else if (status === 'authenticated') {
      fetchTransactions();
    }
  }, [status]);

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/transactions');
      const data = await res.json();
      const uniqueTransactions = Array.from(new Map(data.map(tx => [tx.id, tx])).values());
    setTransactions(uniqueTransactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="history-page-container">
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-current border-t-transparent text-blue-500 rounded-full" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] pt-24 pb-20 px-4 md:px-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(circle_at_50%_0%,rgba(56,189,248,0.08),transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[url('/images/grid.svg')] opacity-[0.02] bg-[length:40px_40px] pointer-events-none" />

      <main className="max-w-5xl mx-auto relative z-10">
        <header className="mb-12">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1.5 h-8 bg-blue-500 rounded-full shadow-[0_0_15px_#3b82f6]" />
                <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-tighter italic">
                  Mission <span className="text-slate-500">Logs</span>
                </h1>
              </div>
              <p className="text-slate-400 font-medium tracking-wide max-w-md">
                ประวัติภารกิจและการซื้อขายทั้งหมดในระบบของคุณ
              </p>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-3">
              {/* Filter Tabs */}
              <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10 mb-2 md:mb-0">
                <button 
                  onClick={() => setFilter('ALL')}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    filter === 'ALL' ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-500 hover:text-white"
                  )}
                >
                  ทั้งหมด
                </button>
                <button 
                  onClick={() => setFilter('HIRE')}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    filter === 'HIRE' ? "bg-red-500/20 text-red-400 border border-red-500/30" : "text-slate-500 hover:text-white"
                  )}
                >
                  จ้างงาน
                </button>
                <button 
                  onClick={() => setFilter('WORK')}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    filter === 'WORK' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "text-slate-500 hover:text-white"
                  )}
                >
                  รับงาน
                </button>
              </div>

              <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ยอดรวมทั้งหมด</span>
                  <span className="text-lg font-black text-white">
                    ฿{transactions.reduce((sum, tx) => sum + tx.amount, 0).toLocaleString()}
                  </span>
                </div>
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Clock size={20} className="text-blue-400" />
                </div>
              </div>
            </div>
          </motion.div>
        </header>

        {transactions.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-32 bg-slate-900/20 rounded-[2.5rem] border border-white/5 border-dashed"
          >
            <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-6">
              <Inbox size={40} className="text-slate-600" />
            </div>
            <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-sm italic">
              ยังไม่มีประวัติการทำรายการในขณะนี้
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {transactions
              .filter(tx => {
                const isBuyer = tx.buyer?.email === session?.user?.email;
                if (filter === 'HIRE') return isBuyer;
                if (filter === 'WORK') return !isBuyer;
                return true;
              })
              .map((tx, index) => {
              const isBuyer = tx.buyer?.email === session?.user?.email;
              const otherParty = isBuyer ? tx.seller : tx.buyer;

              return (
                <motion.div 
                  key={tx.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="group relative bg-slate-900/40 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden hover:border-blue-500/30 transition-all duration-500 p-1"
                >
                  <div className="p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                      {/* Icon with Dynamic Glow */}
                      <div className={cn(
                        "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border transition-transform duration-500 group-hover:scale-110",
                        isBuyer 
                          ? "bg-red-500/10 border-red-500/20 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.1)]" 
                          : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-[0_0_20px_rgba(34,197,94,0.1)]"
                      )}>
                        {tx.type === 'JOB' ? <Briefcase size={28} /> : <Palette size={28} />}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <h3 className="text-xl font-black text-white uppercase tracking-tight truncate max-w-[200px] md:max-w-md">
                            {tx.job?.title || tx.art?.title || 'รายการภารกิจ'}
                          </h3>
                          <div className={cn(
                            "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                            isBuyer 
                              ? "bg-red-500/20 text-red-400 border-red-500/30" 
                              : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                          )}>
                            {isBuyer ? 'จ้างงาน' : 'รับงาน'}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-slate-400 font-medium text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                              <User size={10} className="text-slate-500" />
                            </div>
                            <span className="text-white/80">{isBuyer ? 'ว่าจ้าง:' : 'รับงานจาก:'} {otherParty?.name || otherParty?.email?.split('@')[0]}</span>
                          </div>
                          <span className="hidden md:block w-1 h-1 rounded-full bg-slate-700" />
                          <div className="flex items-center gap-2">
                            <Clock size={14} className="text-slate-500" />
                            <span className="text-slate-500 uppercase tracking-tighter text-[11px]">
                              {format(new Date(tx.createdAt), 'd MMM yyyy • HH:mm', { locale: th })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-10 md:gap-16 pl-20 md:pl-0">
                      <div className="flex flex-col items-end">
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                          {isBuyer ? <ArrowUpRight size={10} className="text-red-400" /> : <ArrowDownLeft size={10} className="text-emerald-400" />}
                          {isBuyer ? 'ชำระเงิน' : 'รายได้'}
                        </div>
                        <div className={cn(
                          "text-2xl font-black tracking-tighter",
                          isBuyer ? "text-white" : "text-emerald-400"
                        )}>
                          {isBuyer ? '-' : '+'}฿{tx.amount.toLocaleString()}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <div className={cn(
                          "px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border",
                          tx.status === 'COMPLETED' 
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                            : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        )}>
                          {tx.status === 'COMPLETED' ? 'สำเร็จ' : tx.status}
                        </div>
                        <button className="text-slate-600 hover:text-blue-400 transition-colors">
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Subtle Gradient Hover Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  )
}

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
