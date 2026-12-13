import {colors, spacing} from '../src/theme';
test('design tokens provide the assignment palette and touch spacing', () => {expect(colors.accent).toBe('#25364A'); expect(spacing.md).toBeGreaterThanOrEqual(16);});
