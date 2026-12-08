import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Skeleton,
  Textarea,
  Toast,
} from '../components/ui'

function toFormState(tenant) {
  return {
    name: tenant?.name || '',
    industry: tenant?.industry || '',
    description: tenant?.description || '',
    website: tenant?.website || '',
    timezone: tenant?.timezone || 'UTC',
    supported_languages: Array.isArray(tenant?.supported_languages)
      ? tenant.supported_languages.join(', ')
      : 'English',
    support_hours: tenant?.support_hours || '',
    escalation_process: tenant?.escalation_process || '',
  }
}

function validateProfile(form) {
  const errors = {}
  if (!form.name.trim()) {
    errors.name = 'Business name is required.'
  }
  if (form.website.trim() && !/^https?:\/\/.+/i.test(form.website.trim())) {
    errors.website = 'Website must start with http:// or https://'
  }
  if (!form.timezone.trim()) {
    errors.timezone = 'Timezone is required.'
  }
  return errors
}

function parseLanguages(raw) {
  const items = raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  return items.length > 0 ? items : ['English']
}

export function BusinessSetupPage({
  selectedTenantId,
  tenantStatus,
  tenantError,
  onRetryTenants,
  onTenantSaved,
  onTenantCreated,
}) {
  const [loadStatus, setLoadStatus] = useState('loading') // 'loading' | 'success' | 'error'
  const [loadError, setLoadError] = useState(null)
  const [form, setForm] = useState(() => toFormState(null))
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)
  const [reloadCount, setReloadCount] = useState(0)

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newForm, setNewForm] = useState(() => toFormState({ timezone: 'UTC', supported_languages: ['English'] }))
  const [newErrors, setNewErrors] = useState({})
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (!selectedTenantId) return undefined

    const controller = new AbortController()
    let active = true

    async function fetchCurrent() {
      try {
        const data = await apiClient.getCurrentTenant(selectedTenantId, controller.signal)
        if (!active) return
        setForm(toFormState(data))
        setFieldErrors({})
        setLoadError(null)
        setLoadStatus('success')
      } catch (err) {
        if (!active || err.name === 'AbortError') return
        setLoadError({
          code: err.code || 'TENANT_LOAD_FAILED',
          message: err.message || 'Unable to load business profile.',
        })
        setLoadStatus('error')
      }
    }

    fetchCurrent()
    return () => {
      active = false
      controller.abort()
    }
  }, [selectedTenantId, reloadCount])

  const handleFieldChange = (field) => (event) => {
    const value = event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setToast(null)
    const errors = validateProfile(form)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setSaving(true)
    try {
      const updated = await apiClient.updateCurrentTenant(selectedTenantId, {
        name: form.name.trim(),
        industry: form.industry.trim(),
        description: form.description.trim(),
        website: form.website.trim(),
        timezone: form.timezone.trim(),
        supported_languages: parseLanguages(form.supported_languages),
        support_hours: form.support_hours.trim(),
        escalation_process: form.escalation_process.trim(),
      })
      setForm(toFormState(updated))
      onTenantSaved?.(updated)
      setToast({ tone: 'success', message: `Saved profile for ${updated.name}.` })
    } catch (err) {
      setToast({
        tone: 'danger',
        message: err.message || 'Could not save business profile.',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleCreate = async (event) => {
    event.preventDefault()
    setToast(null)
    const errors = validateProfile(newForm)
    if (Object.keys(errors).length > 0) {
      setNewErrors(errors)
      return
    }

    setCreating(true)
    try {
      const created = await apiClient.createTenant({
        name: newForm.name.trim(),
        industry: newForm.industry.trim(),
        description: newForm.description.trim(),
        website: newForm.website.trim(),
        timezone: newForm.timezone.trim(),
        supported_languages: parseLanguages(newForm.supported_languages),
        support_hours: newForm.support_hours.trim(),
        escalation_process: newForm.escalation_process.trim(),
      })
      onTenantCreated?.(created)
      setNewForm(toFormState({ timezone: 'UTC', supported_languages: ['English'] }))
      setNewErrors({})
      setShowCreateForm(false)
      setToast({
        tone: 'success',
        message: `Created "${created.name}" and switched active workspace to it.`,
      })
    } catch (err) {
      setToast({
        tone: 'danger',
        message: err.message || 'Could not create demo business.',
      })
    } finally {
      setCreating(false)
    }
  }

  return (
    <div>
      <section className="page-header-glow border-b border-border px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-4xl flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge tone="primary">Phase 2 · Business Onboarding</Badge>
            <h2 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-text">
              Business Profile
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-text-muted">
              Configure the active business profile. Switching the selector in the top bar loads
              and saves only that business&apos;s data.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowCreateForm((prev) => !prev)}
          >
            {showCreateForm ? 'Close New Business' : '+ New Demo Business'}
          </Button>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        {toast && (
          <Toast tone={toast.tone} message={toast.message} onDismiss={() => setToast(null)} />
        )}

        {showCreateForm && (
          <Card
            title="Create New Demo Business"
            subtitle="Adds a local demo tenant to SQLite so you can test multi-business isolation."
          >
            <form onSubmit={handleCreate} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Business Name"
                  required
                  value={newForm.name}
                  error={newErrors.name}
                  placeholder="e.g. Summit Outdoor Gear"
                  onChange={(e) => {
                    setNewForm((prev) => ({ ...prev, name: e.target.value }))
                    setNewErrors((prev) => ({ ...prev, name: undefined }))
                  }}
                />
                <Input
                  label="Industry"
                  value={newForm.industry}
                  placeholder="e.g. Outdoor Equipment"
                  onChange={(e) => setNewForm((prev) => ({ ...prev, industry: e.target.value }))}
                />
                <Input
                  label="Website"
                  value={newForm.website}
                  error={newErrors.website}
                  placeholder="https://example.com"
                  onChange={(e) => {
                    setNewForm((prev) => ({ ...prev, website: e.target.value }))
                    setNewErrors((prev) => ({ ...prev, website: undefined }))
                  }}
                />
                <Input
                  label="Timezone"
                  required
                  value={newForm.timezone}
                  error={newErrors.timezone}
                  placeholder="America/New_York"
                  onChange={(e) => {
                    setNewForm((prev) => ({ ...prev, timezone: e.target.value }))
                    setNewErrors((prev) => ({ ...prev, timezone: undefined }))
                  }}
                />
              </div>
              <Textarea
                label="Business Description"
                rows={3}
                value={newForm.description}
                placeholder="What products or services does this business offer?"
                onChange={(e) => setNewForm((prev) => ({ ...prev, description: e.target.value }))}
              />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" loading={creating}>
                  Create Demo Business
                </Button>
              </div>
            </form>
          </Card>
        )}

        {tenantStatus === 'error' && (
          <ErrorState
            title="Could Not Load Demo Businesses"
            code={tenantError?.code}
            message={tenantError?.message}
            onRetry={onRetryTenants}
          />
        )}

        {tenantStatus === 'success' && !selectedTenantId && (
          <EmptyState
            title="No Demo Businesses Found"
            description="Create a local demo business to start configuring its profile and AI agent."
            action={
              <Button onClick={() => setShowCreateForm(true)}>+ New Demo Business</Button>
            }
          />
        )}

        {selectedTenantId && loadStatus === 'loading' && (
          <Card title="Loading Business Profile">
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </Card>
        )}

        {selectedTenantId && loadStatus === 'error' && (
          <ErrorState
            title="Failed to Load Selected Business"
            code={loadError?.code}
            message={loadError?.message}
            onRetry={() => {
              setLoadStatus('loading')
              setReloadCount((count) => count + 1)
            }}
          />
        )}

        {selectedTenantId && loadStatus === 'success' && (
          <Card
            title={`Editing: ${form.name || 'Business'}`}
            subtitle={`Tenant ID #${selectedTenantId} · Sent via X-Demo-Tenant`}
          >
            <form onSubmit={handleSave} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Business Name"
                  required
                  value={form.name}
                  error={fieldErrors.name}
                  onChange={handleFieldChange('name')}
                />
                <Input
                  label="Industry"
                  value={form.industry}
                  onChange={handleFieldChange('industry')}
                />
                <Input
                  label="Website"
                  value={form.website}
                  error={fieldErrors.website}
                  placeholder="https://abcelectronics.example"
                  onChange={handleFieldChange('website')}
                />
                <Input
                  label="Timezone"
                  required
                  value={form.timezone}
                  error={fieldErrors.timezone}
                  onChange={handleFieldChange('timezone')}
                />
                <Input
                  label="Supported Languages"
                  value={form.supported_languages}
                  hint="Comma-separated (e.g. English, Spanish)"
                  onChange={handleFieldChange('supported_languages')}
                />
                <Input
                  label="Support Hours"
                  value={form.support_hours}
                  placeholder="Mon-Fri 9:00 AM - 6:00 PM EST"
                  onChange={handleFieldChange('support_hours')}
                />
              </div>

              <Textarea
                label="Business Description"
                rows={3}
                value={form.description}
                onChange={handleFieldChange('description')}
              />

              <Textarea
                label="Escalation Process"
                rows={3}
                value={form.escalation_process}
                hint="When and how issues should escalate to a human specialist."
                onChange={handleFieldChange('escalation_process')}
              />

              <div className="flex justify-end">
                <Button type="submit" loading={saving}>
                  Save Business Profile
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </div>
  )
}
