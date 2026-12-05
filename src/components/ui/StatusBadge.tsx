import { useLanguage } from '../../providers/LanguageProvider'

type Props = { children: string }
export default function StatusBadge({ children }: Props) {
  const { t } = useLanguage()
  const tone = /closed|completed|accepted|registered/i.test(children) ? 'green'
    : /delayed|hold|overdue|rejected/i.test(children) ? 'red'
    : /review|progress|sent/i.test(children) ? 'purple' : 'amber'
  return <span className={`badge ${tone}`}>{t(children)}</span>
}
