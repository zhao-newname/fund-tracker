# 前端美化 - 快速参考

**用途**: 新会话快速恢复时的代码模式参考

---

## 色彩系统使用

### 涨跌色（中国市场习惯）
```tsx
// 红涨绿跌
const isPositive = value >= 0;
const color = isPositive ? 'text-rise dark:text-rise-light' : 'text-fall dark:text-fall-light';

// 背景色
const bgColor = isPositive ? 'bg-rise-light dark:bg-rise-dark/20' : 'bg-fall-light dark:bg-fall-dark/20';

// 正负号显示
{value >= 0 ? '+' : ''}{formatNumber(value)}
```

### 暗色模式模式
```tsx
// 背景
bg-white dark:bg-neutral-800
bg-neutral-50 dark:bg-neutral-900

// 文字
text-neutral-900 dark:text-neutral-50  // 主文字
text-neutral-500 dark:text-neutral-400  // 次要文字
text-neutral-700 dark:text-neutral-300  // 标签

// 边框
border-neutral-200 dark:border-neutral-700
border-neutral-300 dark:border-neutral-600

// 图标背景
bg-primary-50 dark:bg-primary-900/20
bg-neutral-100 dark:bg-neutral-700
```

---

## 图标使用

### 导入
```tsx
import {
  Search, Plus, Check, Loader2, X,
  RefreshCw, Trash2, ArrowLeft,
  TrendingUp, TrendingDown, Wallet, Target,
  Sun, Moon, TestTube2
} from 'lucide-react';
```

### 尺寸规范
```tsx
// 按钮图标
<RefreshCw size={16} />

// 卡片图标
<Wallet size={20} />
<TrendingUp size={24} />

// 空状态图标
<Search size={48} />
```

### 常用模式
```tsx
// 加载动画
<Loader2 size={20} className="animate-spin" />

// 条件图标
{isPositive ? <TrendingUp size={20} /> : <TrendingDown size={20} />}

// 按钮带图标
<button className="flex items-center gap-2">
  <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
  {loading ? '刷新中...' : '刷新'}
</button>
```

---

## 动画系统

### 可用动画
```tsx
// 入场动画
animate-fade-in      // 淡入（0.3s）
animate-slide-up     // 向上滑入（0.3s）
animate-slide-down   // 向下滑入（0.3s）

// 加载动画
animate-spin         // 旋转（内置）
animate-pulse-slow   // 慢速脉冲（3s）

// 过渡
transition-colors    // 颜色过渡
transition-all       // 全部过渡
```

### 使用示例
```tsx
// 卡片入场
<div className="bg-white rounded-lg shadow-md animate-fade-in">

// 对话框
<div className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-fade-in">
  <div className="bg-white rounded-lg animate-slide-up">

// 刷新按钮
<RefreshCw className={loading ? 'animate-spin' : ''} />
```

---

## 响应式布局

### 网格布局
```tsx
// 移动优先
grid-cols-1 sm:grid-cols-2 lg:grid-cols-4

// 间距
gap-4 sm:gap-6

// 内边距
p-4 sm:p-6
```

### 断点
- `sm`: 640px（手机横屏）
- `md`: 768px（平板竖屏）
- `lg`: 1024px（平板横屏/小笔记本）
- `xl`: 1280px（桌面）

---

## 组件样式模式

### 卡片
```tsx
<div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md p-6 mb-6 animate-fade-in">
```

### 按钮
```tsx
// 主按钮
<button className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-all">

// 次要按钮
<button className="px-4 py-2 bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200 rounded-lg hover:bg-neutral-300 dark:hover:bg-neutral-600 transition-all">

// 禁用状态
disabled:bg-neutral-300 dark:disabled:bg-neutral-700 disabled:cursor-not-allowed
```

### 输入框
```tsx
<input className="w-full px-4 py-3 border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all" />
```

### 表格
```tsx
// 表头
<div className="grid grid-cols-12 gap-4 px-4 py-3 bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-700 font-medium text-sm text-neutral-700 dark:text-neutral-300">

// 表格行
<div className="grid grid-cols-12 gap-4 px-4 py-4 border-b border-neutral-100 dark:border-neutral-700 last:border-b-0 hover:bg-neutral-50 dark:hover:bg-neutral-700/50 cursor-pointer transition-colors">
```

### 对话框
```tsx
// 背景遮罩
<div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
  // 内容
  <div className="bg-white dark:bg-neutral-800 rounded-lg p-6 w-full max-w-md mx-4 shadow-xl animate-slide-up">
```

---

## 已修改的文件

### 配置文件
- `tailwind.config.js` - 设计系统配置

### 新建文件
- `src/components/Icon.tsx` - 图标组件封装

### 已优化组件
- `src/components/PortfolioSummary.tsx`
- `src/components/FundList.tsx`
- `src/components/FundSearch.tsx`
- `src/components/FundDetail.tsx`
- `src/App.tsx`

### 待优化组件
- `src/components/Calculator.tsx`
- `src/components/HoldingsDisplay.tsx`
- `src/components/ValuationStats.tsx`
- `src/components/FundCard.tsx`（低优先级）

---

## 暗色模式切换实现（下次会话）

### 1. ThemeContext (`src/contexts/ThemeContext.tsx`)
```tsx
import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

const ThemeContext = createContext<{
  theme: Theme;
  toggleTheme: () => void;
}>({ theme: 'light', toggleTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as Theme) || 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
```

### 2. ThemeToggle (`src/components/ThemeToggle.tsx`)
```tsx
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors"
      title={theme === 'light' ? '切换到暗色模式' : '切换到亮色模式'}
    >
      {theme === 'light' ? (
        <Moon size={20} className="text-neutral-700 dark:text-neutral-200" />
      ) : (
        <Sun size={20} className="text-neutral-700 dark:text-neutral-200" />
      )}
    </button>
  );
}
```

### 3. App.tsx 集成
```tsx
import { ThemeProvider } from './contexts/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
        <header className="bg-white dark:bg-neutral-800 shadow-sm border-b border-neutral-200 dark:border-neutral-700">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">基金持仓</h1>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">实时估值 · 盘中预估</p>
              </div>
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <button className="flex items-center gap-2 px-4 py-2 text-sm bg-neutral-100 dark:bg-neutral-700 hover:bg-neutral-200 dark:hover:bg-neutral-600 text-neutral-700 dark:text-neutral-200 rounded-lg transition-colors">
                  {/* 数据源测试按钮 */}
                </button>
              </div>
            </div>
          </div>
        </header>
        {/* 其他内容 */}
      </div>
    </ThemeProvider>
  );
}
```

---

## 测试命令

```bash
# 启动开发服务器
npm run dev

# 访问
http://localhost:5173/

# 临时测试暗色模式（浏览器控制台）
document.documentElement.classList.add('dark');
document.documentElement.classList.remove('dark');
```

---

**更新时间**: 2026-02-08 22:15
