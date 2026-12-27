import { describe, expect, it } from 'vitest';
import { naechsteFarbwelt } from '../src/farbwelt.js';

describe('Farbwelt-Wechsler am Fuchskopf', () => {
    it('wechselt sauber zwischen Pastell-Tag und Sternennacht', () => {
        expect(naechsteFarbwelt('pastel')).toBe('night');
        expect(naechsteFarbwelt('night')).toBe('pastel');
    });
});
