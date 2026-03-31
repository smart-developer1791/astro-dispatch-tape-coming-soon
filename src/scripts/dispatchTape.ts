type CountdownKey = 'days' | 'hours' | 'minutes' | 'seconds';

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

const roots = document.querySelectorAll<HTMLElement>('[data-dispatch-root]');

const pad = (value: number, digits: number): string => String(value).padStart(digits, '0');

const buildParts = (diff: number): CountdownParts => {
  const totalSeconds = Math.max(0, Math.floor(diff / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: pad(days, 3),
    hours: pad(hours, 2),
    minutes: pad(minutes, 2),
    seconds: pad(seconds, 2)
  };
};

roots.forEach((root) => {
  if (root.dataset.bound === 'true') return;
  root.dataset.bound = 'true';

  const target = Date.parse(root.dataset.target || '');
  const origin = Date.parse(root.dataset.origin || '');
  const duration = Number(root.dataset.duration || target - origin || 1000);
  const loopParam = root.dataset.loopParam || 'loop';
  const speedParam = root.dataset.speedParam || 'speed';

  if (!Number.isFinite(target) || !Number.isFinite(origin)) return;

  const params = new URLSearchParams(window.location.search);
  const loopEnabled = params.get(loopParam) === '1';
  const parsedSpeed = Number(params.get(speedParam) || '1');
  const speed = Number.isFinite(parsedSpeed) && parsedSpeed > 0 ? parsedSpeed : 1;
  const realStart = Date.now();
  const virtualStart = realStart;

  const unitNodes = {
    days: root.querySelector<HTMLElement>('[data-unit-value="days"]'),
    hours: root.querySelector<HTMLElement>('[data-unit-value="hours"]'),
    minutes: root.querySelector<HTMLElement>('[data-unit-value="minutes"]'),
    seconds: root.querySelector<HTMLElement>('[data-unit-value="seconds"]')
  };

  const statusLabelNode = root.querySelector<HTMLElement>('[data-status-label]');
  const statusCopyNode = root.querySelector<HTMLElement>('[data-status-copy]');
  const localLaunchNode = root.querySelector<HTMLElement>('[data-local-launch]');
  const plainPreviewNode = root.querySelector<HTMLElement>('[data-plain-preview]');
  const copyButton = root.querySelector<HTMLButtonElement>('[data-copy-button]');
  const copyStatusNode = root.querySelector<HTMLElement>('[data-copy-status]');

  const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const localFormatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: userTimeZone
  });

  const getNow = (): number => {
    if (!loopEnabled) return Date.now();
    return virtualStart + (Date.now() - realStart) * speed;
  };

  const resolveTarget = (now: number): number => {
    if (!loopEnabled || now <= target) return target;
    const elapsed = now - target;
    const jumps = Math.floor(elapsed / duration) + 1;
    return target + jumps * duration;
  };

  const resolveStatus = (diff: number): { label: string; copy: string } => {
    if (diff <= 0) {
      return {
        label: 'Released',
        copy: 'Dispatch has reached release. Plain summary remains available.'
      };
    }

    if (diff <= 1000 * 60 * 60 * 24) {
      return {
        label: 'Final handoff',
        copy: 'Dispatch window is inside the final 24-hour handoff period.'
      };
    }

    return {
      label: 'Scheduled',
      copy: 'Dispatch window is waiting for release.'
    };
  };

  const paintUnits = (parts: CountdownParts): void => {
    (Object.keys(unitNodes) as CountdownKey[]).forEach((key) => {
      const node = unitNodes[key];
      if (node) node.textContent = parts[key];
    });
  };

  let copyResetId = 0;
  let lastSummary = '';

  const tick = (): void => {
    const now = getNow();
    const effectiveTarget = resolveTarget(now);
    const diff = effectiveTarget - now;
    const status = resolveStatus(diff);
    const localLaunch = localFormatter.format(new Date(effectiveTarget));

    paintUnits(buildParts(!loopEnabled && diff <= 0 ? 0 : diff));

    if (statusLabelNode) statusLabelNode.textContent = status.label;
    if (statusCopyNode) statusCopyNode.textContent = status.copy;
    if (localLaunchNode) localLaunchNode.textContent = `${localLaunch} (${userTimeZone})`;

    lastSummary = [
      'Dispatchline release dispatch',
      `Status: ${status.label}`,
      `Launch (UTC): ${new Date(effectiveTarget).toISOString()}`,
      `Launch (${userTimeZone}): ${localLaunch}`,
      `Text export: ${window.location.origin}/launch.txt`,
      'Use this summary for chat, ticket, issue, or email handoff.'
    ].join('\n');

    if (plainPreviewNode) plainPreviewNode.textContent = lastSummary;
  };

  const handleCopy = async (): Promise<void> => {
    if (!copyStatusNode || !copyButton) return;

    try {
      await navigator.clipboard.writeText(lastSummary);
      copyStatusNode.textContent = 'Plain-text release summary copied.';
      copyButton.textContent = 'Copied';
    } catch {
      copyStatusNode.textContent = 'Clipboard access failed. Copy is available in supported browsers.';
      copyButton.textContent = 'Copy failed';
    }

    window.clearTimeout(copyResetId);
    copyResetId = window.setTimeout(() => {
      if (copyStatusNode) copyStatusNode.textContent = 'Ready to copy a plain-text release summary.';
      if (copyButton) copyButton.textContent = 'Copy plain summary';
    }, 1800);
  };

  copyButton?.addEventListener('click', () => {
    void handleCopy();
  });

  tick();

  const intervalId = window.setInterval(() => {
    tick();

    if (!loopEnabled && Date.now() >= target) {
      window.clearInterval(intervalId);
    }
  }, 1000);
});
