import { Composition } from 'remotion';
import { compositionId, FORMAT_IDS, VIDEO_FORMATS } from '../../registry/formats';
import { SHOWCASE_CATALOG } from '../showcase/catalog';

export function VideoStyleKitRoot() {
  return (
    <>
      {SHOWCASE_CATALOG.flatMap((item) =>
        FORMAT_IDS.map((format) => {
          const id = compositionId(item.id, format);
          const { width, height } = VIDEO_FORMATS[format];
          return (
            <Composition
              key={id}
              id={id}
              component={item.component}
              defaultProps={item.defaultProps}
              durationInFrames={item.durationInFrames}
              fps={item.fps}
              width={width}
              height={height}
            />
          );
        }),
      )}
    </>
  );
}
