import { silhouetteFor } from '../silhouette';
import { availableCatalog } from '../../data/travelData';

describe('silhouetteFor', () => {
  it('never gives an empty or invalid view box: the native SVG view crashes on one', () => {
    for (const { id } of availableCatalog) {
      const shape = silhouetteFor(id);
      if (!shape) continue;
      const [x, y, w, h] = shape.viewBox.split(' ').map(Number);
      expect([id, [x, y, w, h].every(Number.isFinite), w > 0, h > 0]).toEqual([id, true, true, true]);
    }
  });
  it('has no outline for a country that is a single point on the map', () => {
    expect(silhouetteFor('VA')).toBeNull();
  });
  it('joins the pieces of a country that comes as several features', () => {
    expect(silhouetteFor('AU')!.width).toBeGreaterThan(50);
  });
});
