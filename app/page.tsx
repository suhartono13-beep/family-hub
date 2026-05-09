'use client'
export const runtime = 'edge' // 关键！添加这一行
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    // 检查用户是否已登录
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login') // 没登录就踢回登录页
      } else {
        setUserEmail(user.email || '家庭成员')
      }
    }
    checkUser()
  }, [router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-md mx-auto space-y-6">
        <header className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">你好, {userEmail}</h1>
          <button onClick={handleLogout} className="text-sm text-red-500">退出</button>
        </header>

        <section className="grid grid-cols-1 gap-4">
          {/* 功能卡片占位 */}
          {/* 修改 src/app/page.tsx 中的卡片部分 */}
          <div 
            onClick={() => router.push('/blood-pressure')} 
            className="cursor-pointer bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:bg-gray-50"
          >
            <div>
              <h3 className="font-bold text-lg">🩺 血压记录</h3>
              <p className="text-sm text-gray-500">点击进入记录今日数据</p>
            </div>
            <span className="text-2xl">➡️</span>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg">💰 家庭账单</h3>
              <p className="text-sm text-gray-500">查看本月开支明细</p>
            </div>
            <span className="text-2xl">➡️</span>
          </div>
        </section>
      </div>
    </main>
  )
}