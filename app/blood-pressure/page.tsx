'use client'
export const runtime = 'edge' // 关键！添加这一行
import { useState, useEffect } from 'react' // 增加了 useEffect
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function BloodPressurePage() {
  const [systolic, setSystolic] = useState('')
  const [diastolic, setDiastolic] = useState('')
  const [pulse, setPulse] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState<any[]>([]) // 新增：用来存历史记录
  const router = useRouter()

  // --- 新增功能：从数据库获取数据 ---
  const fetchHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('blood_pressure')
      .select('*')
      .order('created_at', { ascending: false }) // 按时间倒序
      .limit(10)

    if (!error) setHistory(data || [])
  }

  // 新增：页面一打开就执行获取数据
  useEffect(() => {
    fetchHistory()
  }, [])
  // ------------------------------

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      alert('请先登录')
      router.push('/login')
      return
    }

    const { error } = await supabase.from('blood_pressure').insert([
      {
        systolic: parseInt(systolic),
        diastolic: parseInt(diastolic),
        pulse: pulse ? parseInt(pulse) : null,
        user_id: user.id
      }
    ])

    if (error) {
      alert('保存失败: ' + error.message)
    } else {
      alert('保存成功！')
      // 清空输入框
      setSystolic('')
      setDiastolic('')
      setPulse('')
      // 成功后重新刷新一次列表
      fetchHistory() 
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 pb-20">
      <div className="max-w-md mx-auto">
        <button onClick={() => router.back()} className="mb-6 text-blue-500 flex items-center">
          <span className="mr-1">←</span> 返回首页
        </button>
        
        <div className="bg-white p-8 rounded-2xl shadow-sm border mb-10">
          <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">记录今日血压</h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">收缩压 (高压) mmHg</label>
              <input
                type="number"
                placeholder="例如: 120"
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">舒张压 (低压) mmHg</label>
              <input
                type="number"
                placeholder="例如: 80"
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">心率 (可选) bpm</label>
              <input
                type="number"
                placeholder="例如: 75"
                className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
                value={pulse}
                onChange={(e) => setPulse(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition active:scale-95"
            >
              {loading ? '正在保存...' : '确认提交'}
            </button>
          </form>
        </div>

        {/* --- 新增显示区域：历史列表 --- */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-800 flex items-center">
            <span className="mr-2">📋</span> 最近记录
          </h2>
          
          {history.length > 0 ? (
            history.map((item) => (
              <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                <div>
                  <div className="text-xl font-mono font-bold text-blue-600">
                    {item.systolic} / {item.diastolic}
                    <span className="text-xs text-gray-400 ml-2 font-normal">mmHg</span>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(item.created_at).toLocaleString('zh-CN', {
                      month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
                    })}
                  </div>
                </div>
                
                {item.pulse && (
                  <div className="bg-red-50 p-2 rounded-lg text-center min-w-[60px]">
                    <div className="text-[10px] text-red-400 uppercase font-bold">Pulse</div>
                    <div className="font-bold text-red-600">{item.pulse}</div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-400">暂无数据，快去录入第一条吧！</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}