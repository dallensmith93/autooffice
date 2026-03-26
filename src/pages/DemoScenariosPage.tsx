import { useNavigate } from 'react-router-dom'
import { DEMO_SCENARIOS } from '../demo-scenarios'
import { useAppState } from '../app/AppStateContext'
import { useFrank } from '../frank'
import { Button, Card, PageHeader } from '../shared/ui'

export function DemoScenariosPage() {
  const { setDraft, setResult, pushReactive } = useAppState()
  const { postFrank } = useFrank()
  const navigate = useNavigate()

  return (
    <div>
      <PageHeader
        eyebrow="Quick start"
        title="Sample visits"
        description="Load a ready-made check-in to walk through the office flow with patients or leadership."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {DEMO_SCENARIOS.map((s) => (
          <Card key={s.id}>
            <h3 className="text-lg font-semibold text-[var(--color-ink-900)]">
              {s.title}
            </h3>
            <p className="mt-2 text-sm text-[var(--color-ink-600)]">{s.summary}</p>
            <Button
              className="mt-4"
              type="button"
              onClick={() => {
                setResult(null)
                setDraft(s.draft)
                pushReactive(`Sample visit loaded: ${s.title}. Review check-in when you’re ready.`)
                postFrank(
                  `I loaded the **${s.title}** sample story for you. Review it on the next screen, then continue — I’ll help you read **care type** and **doctor suggestions** from there.`,
                )
                navigate('/intake/review')
              }}
            >
              Load and review
            </Button>
          </Card>
        ))}
      </div>
    </div>
  )
}
