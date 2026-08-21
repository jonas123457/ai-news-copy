export async function apiFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const doFetch = globalThis['fetch'].bind(globalThis);
  const response = await doFetch(url, {
    ...options,
    cache: 'no-store',
    redirect: 'manual',
    headers: {
      'Cache-Control': 'no-cache',
      ...(options.headers || {}),
    },
  });

  if (
    response.type === 'opaqueredirect' ||
    response.status === 302 ||
    response.status === 401
  ) {
    console.warn('Session expired — redirecting to re-authenticate');
    window.location.reload();
    return new Promise(() => {});
  }

  return response;
}

export async function apiJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await apiFetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof payload.message === 'string'
      ? payload.message
      : 'Request failed';
    throw new Error(message);
  }
  return payload as T;
}

export async function downloadBriefing(id: number, week: string) {
  const response = await apiFetch(`/api/briefings/${id}/download`);
  if (!response.ok) {
    throw new Error('Download failed');
  }
  const blob = await response.blob();
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = `friday-tech-talk-${week}.pptx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(href);
}
