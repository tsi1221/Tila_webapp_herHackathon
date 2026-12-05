import { Languages } from 'lucide-react'
import { useLanguage } from '../../providers/LanguageProvider'

export default function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage()
  return <button className="language-toggle" type="button" onClick={toggleLanguage} aria-label={language === 'en' ? 'Switch language to Amharic' : 'Switch language to English'} title={language === 'en' ? 'Switch to Amharic' : 'Switch to English'}><Languages size={16}/><span>{language === 'en' ? 'አማርኛ' : 'English'}</span></button>
}