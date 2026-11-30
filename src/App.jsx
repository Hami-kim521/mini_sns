import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Header from './components/Header.jsx'
import TabBar from './components/TabBar.jsx'
import Home from './pages/Home.jsx'
import PostList from './pages/PostList.jsx'
import PostDetail from './pages/PostDetail.jsx'
import PostWrite from './pages/PostWrite.jsx'
import Auth from './pages/Auth.jsx'
import MyPage from './pages/MyPage.jsx'
import Credits from './pages/Credits.jsx'

export default function App() {
  const { pathname } = useLocation()
  // 최신 브라우저의 scrollTo 는 값을 반환할 수 있어, 반드시 중괄호로 감쌉니다.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app">
      <Header />
      <main className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/posts" element={<PostList />} />
          <Route path="/posts/:id" element={<PostDetail key={pathname} />} />
          <Route path="/write" element={<PostWrite />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/my" element={<MyPage />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <TabBar />
    </div>
  )
}
