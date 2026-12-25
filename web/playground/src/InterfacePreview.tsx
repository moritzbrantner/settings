// A sample game screen that shows what the committed interface settings do: motion, captions,
// text size, theme, contrast, colour vision, display name and the latency indicator. Everything
// it draws is made up; only the settings are real.
import type { SettingValue } from '@moritzbrantner/settings-browser';

const text = (value: SettingValue | undefined, fallback: string): string =>
  value?.type === 'choice' || value?.type === 'text' ? value.value : fallback;

export function InterfacePreview({ values }: { values: Record<string, SettingValue> }) {
  const reduceMotion = values['accessibility.reduce_motion']?.value === true;
  const captions = values['accessibility.captions']?.value === true;
  const latency = values['network.show_latency']?.value === true;
  return (
    <figure className="grid min-w-0 gap-1.5" data-interface-preview="">
      <div
        className="sample-screen"
        data-color-vision={text(values['appearance.color_vision'], 'off')}
        data-moving={String(!reduceMotion)}
      >
        <div className="sample-hills sample-hills-far" aria-hidden="true" />
        <div className="sample-hills sample-hills-near" aria-hidden="true" />
        <div className="sample-tags">
          <span className="sample-tag">
            <span className="sample-ally" aria-hidden="true">
              ●
            </span>{' '}
            {text(values['profile.display_name'], 'Player')} (you)
          </span>
          <span className="sample-tag">
            <span className="sample-rival" aria-hidden="true">
              ▲
            </span>{' '}
            Rival
          </span>
          {latency && <span className="sample-tag ml-auto">42 ms</span>}
        </div>
        {captions && <p className="sample-caption">[Footsteps behind you]</p>}
      </div>
      <figcaption className="text-xs text-muted-foreground">
        Sample game screen. It follows the settings on this page.
        {!reduceMotion && (
          <span className="sample-system-motion">
            {' '}
            It stands still because your system asks for reduced motion.
          </span>
        )}
      </figcaption>
    </figure>
  );
}
