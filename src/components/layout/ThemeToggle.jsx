import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../../store/uiSlice'
import Icon from '../common/Icon'

export default function ThemeToggle() {
  const dispatch = useDispatch()
  const theme = useSelector((s) => s.ui.theme)
  return (
    <button
      onClick={() => dispatch(toggleTheme())}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="cursor-pointer rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}
