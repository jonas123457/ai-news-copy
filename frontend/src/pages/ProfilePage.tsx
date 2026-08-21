import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FadeIn } from '@/components/fx/FadeIn';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiJson } from '@/lib/api';
import { TeamProfile } from '@/lib/types';

const fields = [
  ['strategicTopics', 'Strategic topics'],
  ['businessContext', 'Business context'],
  ['exclusions', 'Exclusion criteria'],
  ['preferredSources', 'Preferred sources'],
] as const;

type ListField = typeof fields[number][0];

export function ProfilePage() {
  const [profile, setProfile] = useState<TeamProfile | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiJson<TeamProfile>('/api/team-profile')
      .then(setProfile)
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Could not load team profile'));
  }, []);

  function updateList(field: ListField, value: string) {
    setProfile((current) => current ? { ...current, [field]: value.split('\n').map((item) => item.trim()).filter(Boolean) } : current);
  }

  async function save() {
    if (!profile) return;
    setBusy(true);
    try {
      const saved = await apiJson<TeamProfile>('/api/team-profile', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
      setProfile(saved);
      toast.success('Team intelligence profile saved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save profile');
    } finally {
      setBusy(false);
    }
  }

  if (!profile) return <div className="text-muted-foreground">Loading profile…</div>;

  return (
    <FadeIn>
      <div className="mx-auto max-w-5xl">
        <SectionHeader
          eyebrow="Configuration"
          title="Team intelligence profile"
          description="Every article is evaluated against this context. Use one line per topic, capability, source, or exclusion."
        />
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <label className="text-[13px] font-medium text-muted-foreground" htmlFor="profile-name">Profile name</label>
            <Input id="profile-name" className="mt-2" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
          </div>
          {fields.map(([field, label]) => (
            <section key={field} className="rounded-2xl border border-border bg-card/70 p-5">
              <label className="text-[15px] font-semibold" htmlFor={field}>{label}</label>
              <textarea
                id={field}
                className="mt-3 min-h-44 w-full resize-y rounded-xl border border-border bg-background/70 p-3 text-[14px] leading-relaxed text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                value={profile[field].join('\n')}
                onChange={(event) => updateList(field, event.target.value)}
              />
            </section>
          ))}
        </div>
        <div className="mt-8 flex items-center justify-between rounded-2xl border border-border bg-card/60 p-5">
          <p className="max-w-xl text-[14px] text-muted-foreground">The ranking uses 25% enterprise applicability, 25% business impact, 20% strategic relevance, 15% governance impact, and 15% innovation.</p>
          <Button onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</Button>
        </div>
      </div>
    </FadeIn>
  );
}
