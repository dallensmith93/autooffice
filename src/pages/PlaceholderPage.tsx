import { Card, LinkButton, PageHeader } from '../shared/ui'

type Props = {
  title: string
  description?: string
}

export function PlaceholderPage({ title, description }: Props) {
  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        eyebrow="AutoOffice"
        actions={
          <LinkButton to="/" variant="secondary">
            Home
          </LinkButton>
        }
      />
      <Card>
        <p className="text-[var(--color-ink-700)]">
          This page isn’t built yet. Use the menu to open check-in, doctor suggestions, or the
          office overview.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <LinkButton to="/intake" variant="ghost">
            Check-in
          </LinkButton>
          <LinkButton to="/admin" variant="ghost">
            Office overview
          </LinkButton>
        </div>
      </Card>
    </div>
  )
}
