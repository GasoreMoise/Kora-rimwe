import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
// 1. IMPORTED ArrowLeft HERE
import { TrendingUp, Users, Activity, CheckCircle, Clock, ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react'
import { RevenueChart, PlanDistributionChart } from '@/components/AnalyticsCharts'

export const dynamic = 'force-dynamic'

export default async function AnalyticsDashboard({
    searchParams
}: {
    searchParams: Promise<{ range?: string, page?: string }>
}) {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    // --- PARSE URL PARAMS ---
    const resolvedParams = await searchParams
    const range = resolvedParams.range || '7'
    const page = parseInt(resolvedParams.page || '1', 10)
    const PAGE_SIZE = 50

    // --- SECURITY WALL ---
    if (!userId) notFound()

    const currentUser = await prisma.user.findUnique({ where: { id: userId } })
    if (!currentUser || currentUser.phoneNumber !== process.env.SUPER_ADMIN_USER_ID) notFound()

    // --- 1. FETCH FINANCIALS (MEMORY OPTIMIZED) ---
    const revenueAgg = await prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: 'SUCCESS' }
    })
    const totalRevenue = revenueAgg._sum.amount || 0

    let chartData: any[] = []

    if (range === 'all') {
        const allPayments = await prisma.payment.findMany({
            where: { status: 'SUCCESS' },
            select: { amount: true, createdAt: true },
            orderBy: { createdAt: 'asc' }
        })

        const monthlyData: Record<string, number> = {}
        allPayments.forEach(p => {
            const monthYear = new Date(p.createdAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'Africa/Kigali' })
            monthlyData[monthYear] = (monthlyData[monthYear] || 0) + p.amount
        })
        chartData = Object.keys(monthlyData).map(k => ({ date: k, amount: monthlyData[k] }))

    } else {
        const days = parseInt(range)
        const startDate = new Date()
        startDate.setDate(startDate.getDate() - days)

        const rangePayments = await prisma.payment.findMany({
            where: { status: 'SUCCESS', createdAt: { gte: startDate } },
            select: { amount: true, createdAt: true }
        })

        chartData = Array.from({ length: days }, (_, i) => {
            const d = new Date()
            d.setDate(d.getDate() - (days - 1 - i))
            return {
                date: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'Africa/Kigali' }),
                amount: 0
            }
        })

        rangePayments.forEach(p => {
            const dayName = new Date(p.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'Africa/Kigali' })
            const dayObj = chartData.find(d => d.date === dayName)
            if (dayObj) dayObj.amount += p.amount
        })
    }

    // --- 2. FETCH SUBSCRIPTION & USER DATA ---
    const usersCount = await prisma.user.count()

    const activeSubs = await prisma.subscription.groupBy({
        by: ['planType'],
        _count: { id: true },
        where: { expiresAt: { gt: new Date() } }
    })

    const planData = activeSubs.map(s => ({
        name: s.planType.replace('_', ' '),
        value: s._count.id
    }))

    const pendingCount = await prisma.payment.count({ where: { status: 'REVIEW' } })

    // --- 3. FETCH ACADEMIC DATA ---
    const testResultsInfo = await prisma.testResult.aggregate({
        _avg: { score: true }
    })
    const averageGlobalScore = testResultsInfo._avg.score ? Math.round(testResultsInfo._avg.score) : 0

    // --- 4. PAGINATED LIVE FEED ---
    const totalTransactions = await prisma.payment.count()
    const totalPages = Math.ceil(totalTransactions / PAGE_SIZE)
    const skip = (page - 1) * PAGE_SIZE

    const recentActivity = await prisma.payment.findMany({
        take: PAGE_SIZE,
        skip: skip,
        orderBy: { createdAt: 'desc' },
        include: { user: true }
    })

    return (
        <div className="min-h-screen bg-gray-50 font-sans pb-20">

            {/* Header */}
            <header className="bg-[#4B3FBE] text-white py-8 border-b border-[#3a309e]">
                <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
                    {/* 2. ADDED BACK BUTTON HERE */}
                    <div className="flex items-center gap-4">
                        <Link
                            href="/dashboard"
                            className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors border border-white/10 group"
                            title="Back to Dashboard"
                        >
                            <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold tracking-wide">Kora1 Metrics Core</h1>
                            <p className="text-indigo-200 text-sm mt-1">Super Admin Overview</p>
                        </div>
                    </div>
                    {/* ------------------------- */}
                    <div className="bg-white/10 px-4 py-2 rounded-lg backdrop-blur-md font-mono text-sm border border-white/20">
                        LIVE
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">

                {/* TOP ROW: KPIs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4"><TrendingUp size={20} /></div>
                        <p className="text-sm text-gray-500 font-medium">Gross Revenue</p>
                        <h3 className="text-2xl font-black text-gray-900 mt-1">{totalRevenue.toLocaleString()} <span className="text-sm font-normal text-gray-400">RWF</span></h3>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4"><Users size={20} /></div>
                        <p className="text-sm text-gray-500 font-medium">Total Users</p>
                        <h3 className="text-2xl font-black text-gray-900 mt-1">{usersCount}</h3>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center mb-4"><Clock size={20} /></div>
                        <p className="text-sm text-gray-500 font-medium">Pending Approvals</p>
                        <h3 className="text-2xl font-black text-gray-900 mt-1">{pendingCount}</h3>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4"><Activity size={20} /></div>
                        <p className="text-sm text-gray-500 font-medium">Global Avg Score</p>
                        <h3 className="text-2xl font-black text-gray-900 mt-1">{averageGlobalScore} <span className="text-sm font-normal text-gray-400">/ 20</span></h3>
                    </div>
                </div>

                {/* MIDDLE ROW: Charts */}
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm md:col-span-2">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                            <h3 className="font-bold text-gray-900">Revenue Trends</h3>

                            {/* CHART TIME TOGGLES */}
                            <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg w-fit">
                                {['7', '15', '30', 'all'].map(r => (
                                    <Link
                                        key={r}
                                        href={`?range=${r}&page=${page}`}
                                        scroll={false}
                                        className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${range === r ? 'bg-white text-[#4B3FBE] shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                            }`}
                                    >
                                        {r === 'all' ? 'All Time' : `${r} Days`}
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <RevenueChart data={chartData} />
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                        <h3 className="font-bold text-gray-900 mb-6">Active Plans</h3>
                        {planData.length > 0 ? (
                            <PlanDistributionChart data={planData} />
                        ) : (
                            <div className="h-[300px] flex items-center justify-center text-gray-400 text-sm">No active plans yet</div>
                        )}
                    </div>
                </div>

                {/* BOTTOM ROW: Paginated Feed */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="font-bold text-gray-900">Transaction History</h3>
                        <span className="bg-indigo-50 text-indigo-700 font-bold text-xs px-3 py-1 rounded-full">
                            {totalTransactions} Total
                        </span>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {recentActivity.map(payment => (
                            <div key={payment.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                <div>
                                    <p className="font-bold text-gray-900">{payment.user.phoneNumber}</p>
                                    <div className="flex gap-2 items-center mt-1">
                                        <p className="text-xs text-gray-500">
                                            {new Date(payment.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Kigali' })}
                                        </p>
                                        <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{payment.type.replace('_', ' ')}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-black text-gray-900">{payment.amount.toLocaleString()} RWF</p>
                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${payment.status === 'SUCCESS' ? 'bg-green-100 text-green-700' :
                                            payment.status === 'REVIEW' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                                        }`}>
                                        {payment.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* PAGINATION CONTROLS */}
                    {totalPages > 1 && (
                        <div className="bg-gray-50 p-4 flex items-center justify-between border-t border-gray-200">
                            <span className="text-xs text-gray-500 font-medium">
                                Showing {skip + 1} to {Math.min(skip + PAGE_SIZE, totalTransactions)} of {totalTransactions}
                            </span>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`?range=${range}&page=${Math.max(1, page - 1)}`}
                                    scroll={false}
                                    className={`p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 transition-colors ${page === 1 ? 'pointer-events-none opacity-50' : ''}`}
                                >
                                    <ChevronLeft size={16} className="text-gray-600" />
                                </Link>
                                <span className="text-sm font-bold text-gray-700 px-2">
                                    Page {page} of {totalPages}
                                </span>
                                <Link
                                    href={`?range=${range}&page=${Math.min(totalPages, page + 1)}`}
                                    scroll={false}
                                    className={`p-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 transition-colors ${page === totalPages ? 'pointer-events-none opacity-50' : ''}`}
                                >
                                    <ChevronRight size={16} className="text-gray-600" />
                                </Link>
                            </div>
                        </div>
                    )}
                </div>

            </main>
        </div>
    )
}